/**
 * Demo pública del agente: el chat web de /demo.
 *
 * Cualquiera puede probar el bot sin WhatsApp. Para no mezclar nada con el
 * hotel real (cuyas reservas y conversaciones son evidencia de la tesis), la
 * demo trabaja sobre un hotel propio, "Hotel Demo", que se crea solo la primera
 * vez. El panel y el bot de WhatsApp usan el hotel más antiguo, así que este no
 * aparece ahí.
 *
 * Cada visitante es un "teléfono" ficticio: "000" + 10 dígitos al azar, guardado
 * en una cookie. Ningún número real empieza con 0, así que no puede chocar con
 * un huésped de WhatsApp, y tiene dígitos para que funcione el control de
 * titularidad de las reservas.
 *
 * Lo que se crea en la demo se borra a las 24 h (limpiarDemo, desde el cron).
 */

import { prisma } from "@/lib/prisma";

export const DEMO_SLUG = "hotel-demo";
export const PREFIJO_TELEFONO_DEMO = "000";

/** Límites para que la demo no se coma la cuota gratuita de Gemini. */
export const LIMITES_DEMO = {
  /** Largo máximo de un mensaje del visitante. */
  caracteres: 500,
  /** Mensajes por visitante en 24 h. */
  porVisitante: 40,
  /** Turnos de toda la demo por minuto (cada turno hace varias llamadas al modelo). */
  porMinuto: 6,
  /** Turnos de toda la demo por día. */
  porDia: 300,
};

export function esTelefonoDemo(phone: string): boolean {
  return /^000\d{10}$/.test(phone);
}

export function nuevoTelefonoDemo(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return PREFIJO_TELEFONO_DEMO + Array.from(bytes, (x) => String(x % 10)).join("");
}

/**
 * Devuelve el id del hotel demo y lo crea si no existe: mismas habitaciones y
 * tarifas que el seed, sin teléfono ni email (la demo no tiene contacto real).
 */
export async function asegurarHotelDemo(): Promise<string> {
  const existente = await prisma.hotel.findUnique({ where: { slug: DEMO_SLUG }, select: { id: true } });
  if (existente) return existente.id;

  try {
    const hotel = await prisma.$transaction(async (tx) => {
      const h = await tx.hotel.create({
        data: {
          name: "Hotel Demo",
          slug: DEMO_SLUG,
          address: "Mendoza, Argentina (hotel ficticio)",
          timezone: "America/Argentina/Buenos_Aires",
        },
      });
      const standard = await tx.roomType.create({
        data: {
          hotelId: h.id,
          name: "Standard",
          description: "Habitación estándar para 2 personas",
          maxGuests: 2,
          amenities: ["WiFi", "AC", "TV", "Baño privado"],
        },
      });
      const suite = await tx.roomType.create({
        data: {
          hotelId: h.id,
          name: "Suite",
          description: "Suite premium con vista al jardín",
          maxGuests: 4,
          amenities: ["WiFi", "AC", "TV", "Baño privado", "Bañera", "Mini-bar"],
        },
      });
      const habitaciones = [
        { number: "101", floor: 1, typeId: standard.id },
        { number: "102", floor: 1, typeId: standard.id },
        { number: "103", floor: 1, typeId: standard.id },
        { number: "201", floor: 2, typeId: standard.id },
        { number: "202", floor: 2, typeId: standard.id },
        { number: "301", floor: 3, typeId: suite.id },
        { number: "302", floor: 3, typeId: suite.id },
      ];
      await tx.room.createMany({ data: habitaciones.map((r) => ({ hotelId: h.id, ...r })) });
      await tx.ratePlan.createMany({
        data: [
          {
            hotelId: h.id,
            typeId: standard.id,
            name: "Tarifa base Standard",
            pricePerNight: 25000,
            validFrom: new Date("2025-01-01"),
            validTo: new Date("2030-12-31"),
            minNights: 1,
          },
          {
            hotelId: h.id,
            typeId: suite.id,
            name: "Tarifa base Suite",
            pricePerNight: 45000,
            validFrom: new Date("2025-01-01"),
            validTo: new Date("2030-12-31"),
            minNights: 2,
          },
        ],
      });
      return h;
    });
    return hotel.id;
  } catch (err) {
    // Dos visitas a la vez: la otra ganó el slug único. Se usa la suya.
    const otro = await prisma.hotel.findUnique({ where: { slug: DEMO_SLUG }, select: { id: true } });
    if (otro) return otro.id;
    throw err;
  }
}

/**
 * Si se pasó algún límite, devuelve el motivo para mostrarle al visitante.
 * Cuenta sobre tablas que ya existen: Message (por visitante) y AgentRun (de
 * toda la demo), así que sirve igual con varias instancias serverless.
 */
export async function limiteDeDemo(hotelId: string, phone: string): Promise<string | null> {
  const ahora = Date.now();
  const [delVisitante, ultimoMinuto, ultimoDia] = await Promise.all([
    prisma.message.count({
      where: { phone, direction: "INBOUND", createdAt: { gte: new Date(ahora - 86_400_000) } },
    }),
    prisma.agentRun.count({ where: { hotelId, createdAt: { gte: new Date(ahora - 60_000) } } }),
    prisma.agentRun.count({ where: { hotelId, createdAt: { gte: new Date(ahora - 86_400_000) } } }),
  ]);
  if (delVisitante >= LIMITES_DEMO.porVisitante)
    return "Llegaste al límite de mensajes de la demo por hoy. Gracias por probarla.";
  if (ultimoDia >= LIMITES_DEMO.porDia)
    return "La demo alcanzó su límite de uso de hoy. Probá de nuevo mañana.";
  if (ultimoMinuto >= LIMITES_DEMO.porMinuto)
    return "Hay mucha gente probando la demo en este momento. Esperá un minuto y volvé a escribir.";
  return null;
}

/**
 * Borra lo que generó la demo hace más de `horas`: reservas (con sus pagos,
 * auditoría y tareas), huéspedes sin reservas, conversaciones, propuestas y
 * trazas. Sólo toca el hotel demo y los teléfonos de la demo.
 */
export async function limpiarDemo(horas = 24): Promise<number> {
  const hotel = await prisma.hotel.findUnique({ where: { slug: DEMO_SLUG }, select: { id: true } });
  if (!hotel) return 0;
  const corte = new Date(Date.now() - horas * 3_600_000);

  const viejas = await prisma.reservation.findMany({
    where: { hotelId: hotel.id, createdAt: { lt: corte } },
    select: { id: true },
  });
  const ids = viejas.map((r) => r.id);

  await prisma.$transaction([
    prisma.payment.deleteMany({ where: { reservationId: { in: ids } } }),
    prisma.auditLog.deleteMany({ where: { reservationId: { in: ids } } }),
    prisma.housekeepingTask.deleteMany({ where: { reservationId: { in: ids } } }),
    prisma.reservation.deleteMany({ where: { id: { in: ids } } }),
    prisma.message.deleteMany({
      where: { phone: { startsWith: PREFIJO_TELEFONO_DEMO }, hotelId: hotel.id, createdAt: { lt: corte } },
    }),
    prisma.conversationSession.deleteMany({
      where: { phone: { startsWith: PREFIJO_TELEFONO_DEMO }, updatedAt: { lt: corte } },
    }),
    prisma.agentRun.deleteMany({ where: { hotelId: hotel.id, createdAt: { lt: corte } } }),
    // Al final: un huésped con mensajes o reservas recientes queda.
    prisma.guest.deleteMany({
      where: {
        hotelId: hotel.id,
        reservations: { none: {} },
        messages: { none: {} },
        conversationSessions: { none: {} },
      },
    }),
  ]);
  return ids.length;
}
