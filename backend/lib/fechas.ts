/**
 * Formato de fechas del panel, en un solo lugar.
 *
 * Hay dos tipos de fecha y no se formatean igual:
 *   - Días de calendario (check-in, check-out, vigencia de tarifas): Prisma los
 *     guarda como @db.Date y los devuelve a medianoche UTC. Se formatean en UTC;
 *     en la zona del hotel (UTC-3) se verían un día antes.
 *   - Instantes (creación de la reserva, mensajes del chat): se muestran en la
 *     zona del hotel, no en la del servidor (Vercel corre en UTC) ni en la del
 *     navegador.
 *
 * Formato único: dd/mm/aaaa, y dd/mm/aaaa hh:mm para los instantes.
 * Sin dependencias de servidor: lo usan también los componentes de cliente.
 */

/** Zona por defecto: la de la tabla Hotel. */
export const ZONA_HOTEL = "America/Argentina/Buenos_Aires";

/** Día de calendario (@db.Date o "YYYY-MM-DD") → "03/12/2026". */
export function formatFecha(d: Date | string): string {
  const fecha = typeof d === "string" && d.length === 10 ? new Date(`${d}T00:00:00Z`) : new Date(d);
  return fecha.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Instante → "03/12/2026 16:49", en la zona del hotel. */
export function formatFechaHora(d: Date | string, zona: string = ZONA_HOTEL): string {
  return new Date(d).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: zona,
  });
}

/** Fecha larga para encabezados: "miércoles, 3 de diciembre de 2026". */
export function formatFechaLarga(d: Date = new Date(), zona: string = ZONA_HOTEL): string {
  return d.toLocaleDateString("es-AR", { dateStyle: "full", timeZone: zona });
}

/** Hoy en la zona del hotel, como "YYYY-MM-DD". */
export function hoyISO(zona: string = ZONA_HOTEL, ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zona,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

/** "YYYY-MM-DD" → Date a medianoche UTC, comparable con los @db.Date. */
export function diaUTC(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

/** Suma días a un "YYYY-MM-DD". */
export function sumarDias(iso: string, dias: number): string {
  const d = diaUTC(iso);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}
