/**
 * /api/demo/chat — el chat web de la demo pública (/demo).
 *
 *   GET   → la conversación del visitante (para recargar la página sin perderla)
 *   POST  → { message } manda un mensaje y devuelve la respuesta del agente
 *           { reset: true } empieza una conversación nueva
 *
 * Es el mismo agente que atiende WhatsApp, con el mismo prompt y herramientas,
 * pero sobre el hotel demo y con canal WEB (ver lib/demo.ts). A diferencia del
 * webhook de WhatsApp, responde en la misma request: el navegador espera.
 */

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { runAgent } from "@/lib/agent/run";
import { saveRun } from "@/lib/agent/trace";
import { loadBotConfig } from "@/lib/agent/config";
import { logInteraction } from "@/services/conversation.service";
import {
  asegurarHotelDemo,
  esTelefonoDemo,
  limiteDeDemo,
  LIMITES_DEMO,
  nuevoTelefonoDemo,
} from "@/lib/demo";
import type { AgentContext } from "@/lib/agent/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const COOKIE = "roomly_demo";
const DISCULPA = "Disculpá, tuve un problema técnico. Probá escribirme de nuevo en un momento.";

async function telefonoDelVisitante(crear: boolean): Promise<string | null> {
  const jar = await cookies();
  const actual = jar.get(COOKIE)?.value;
  if (actual && esTelefonoDemo(actual)) return actual;
  if (!crear) return null;
  return fijarTelefono(nuevoTelefonoDemo());
}

async function fijarTelefono(phone: string): Promise<string> {
  const jar = await cookies();
  jar.set(COOKIE, phone, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
    path: "/",
  });
  return phone;
}

/** Sólo se acepta desde la propia página: otro sitio no puede gastar la cuota. */
function mismoOrigen(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export async function GET() {
  const phone = await telefonoDelVisitante(false);
  if (!phone) return NextResponse.json({ messages: [] });
  const messages = await prisma.message.findMany({
    where: { phone },
    orderBy: { createdAt: "asc" },
    select: { id: true, direction: true, content: true, createdAt: true },
    take: 100,
  });
  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  if (!mismoOrigen(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { message?: unknown; reset?: unknown } | null;

  if (body?.reset === true) {
    await fijarTelefono(nuevoTelefonoDemo());
    return NextResponse.json({ ok: true });
  }

  const texto = typeof body?.message === "string" ? body.message.trim() : "";
  if (!texto) return NextResponse.json({ error: "Escribí un mensaje." }, { status: 400 });
  if (texto.length > LIMITES_DEMO.caracteres) {
    return NextResponse.json(
      { error: `El mensaje es muy largo (máximo ${LIMITES_DEMO.caracteres} caracteres).` },
      { status: 400 }
    );
  }

  const phone = (await telefonoDelVisitante(true))!;
  const hotelId = await asegurarHotelDemo();

  const limite = await limiteDeDemo(hotelId, phone);
  if (limite) return NextResponse.json({ error: limite }, { status: 429 });

  const config = await loadBotConfig(hotelId);
  const ctx: AgentContext = { hotelId, phone, channel: "WEB", timezone: config.timezone };

  const resultado = await runAgent(texto, ctx);
  await saveRun(ctx, texto, resultado);

  const respuesta = resultado.text ?? DISCULPA;
  // Igual que en WhatsApp: el turno se guarda después de responder, porque es
  // lo que lee la memoria del agente en el próximo mensaje.
  await logInteraction({ phone, userMessage: texto, botMessage: respuesta, channel: "WEB", hotelId });

  return NextResponse.json({ reply: respuesta });
}
