/**
 * Cron de mantenimiento.
 *
 * Reemplaza al worker de BullMQ que arrancaba en `instrumentation.ts`. Ese
 * worker vivía en el proceso del server: en Vercel las funciones se congelan
 * entre invocaciones, así que no habría procesado nada.
 *
 * Lo llama Vercel Cron una vez al día (ver vercel.json): el plan Hobby no
 * admite crons más frecuentes. Para no dejar habitaciones bloqueadas medio día
 * de más, el grueso del trabajo lo hace el barrido oportunista de lib/sweep.ts,
 * que se dispara con el tráfico real. Este cron es la red que cubre los días
 * sin tráfico.
 *
 * Barre por fecha en vez de depender de jobs programados, que se pierden si el
 * proceso que los tenía encolados se reinicia.
 */

import { NextRequest, NextResponse } from "next/server";
import { expirePendingPayments } from "@/services/payment.service";
import { cerrarEstadiasVencidas } from "@/services/reservation.service";
import { limpiarDemo } from "@/lib/demo";
import { limpiarEventosViejos } from "@/lib/dedup";
import { limpiarMarcasDeBarrido } from "@/lib/sweep";
import { purgarDatosVencidos, seudonimizarTrazasViejas } from "@/lib/retencion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Vercel Cron manda `Authorization: Bearer $CRON_SECRET` en cada llamada.
 * Sin esta verificación, cualquiera puede disparar cancelaciones de reservas
 * desde afuera.
 */
function autorizado(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("[cron] CRON_SECRET no está configurada.");
    return false;
  }
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!autorizado(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const inicio = Date.now();
  try {
    const { confirmadas, vencidas, huerfanas } = await expirePendingPayments();
    const estadiasFinalizadas = await cerrarEstadiasVencidas();
    const reservasDemoBorradas = await limpiarDemo();
    const eventos = await limpiarEventosViejos();
    const marcas  = await limpiarMarcasDeBarrido();
    const purgados = await purgarDatosVencidos();
    const seudonimizadas = await seudonimizarTrazasViejas();

    const resumen = {
      ok: true,
      reservasConfirmadasPorReconciliacion: confirmadas,
      reservasVencidas: vencidas,
      reservasHuerfanas: huerfanas,
      estadiasFinalizadas,
      reservasDemoBorradas,
      eventosPurgados: eventos,
      marcasPurgadas: marcas,
      mensajesPurgados: purgados.mensajes,
      trazasPurgadas: purgados.trazas,
      trazasSeudonimizadas: seudonimizadas,
      durationMs: Date.now() - inicio,
    };
    console.log("[cron] barrido completo:", resumen);
    return NextResponse.json(resumen);
  } catch (err) {
    console.error("[cron] falló el barrido:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
