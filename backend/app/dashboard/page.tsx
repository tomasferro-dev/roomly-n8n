import { prisma } from "@/lib/prisma";
import ReservationTable from "@/components/dashboard/ReservationTable";
import { diaUTC, formatFechaLarga, hoyISO, sumarDias, ZONA_HOTEL } from "@/lib/fechas";

export const dynamic = "force-dynamic";

function formatPrecio(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}

type Tarjeta = { label: string; value: string | number; detalle?: string; color: string };

function Tarjetas({ items }: { items: Tarjeta[] }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ label, value, detalle, color }) => (
        <div key={label} className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <p className="text-zinc-400 text-sm">{label}</p>
          <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
          {detalle && <p className="text-zinc-500 text-xs mt-1">{detalle}</p>}
        </div>
      ))}
    </div>
  );
}

export default async function DashboardPage() {
  // Single-tenant: el primer hotel creado.
  const hotel = await prisma.hotel.findFirst({ orderBy: { createdAt: "asc" } });
  const zona = hotel?.timezone ?? ZONA_HOTEL;

  // "Hoy" es el día del hotel, no el de UTC: desde las 21 h de Argentina UTC ya
  // está en el día siguiente. Los @db.Date vuelven a medianoche UTC, así que
  // se comparan contra el día del hotel expresado a medianoche UTC.
  const hoy = hoyISO(zona);
  const hoyD = diaUTC(hoy);
  const mananaD = diaUTC(sumarDias(hoy, 1));
  const mes = hoy.slice(0, 7);
  // Margen de un día para cubrir la diferencia horaria; se filtra fino abajo.
  const desdeMes = diaUTC(sumarDias(`${mes}-01`, -1));

  const where = { hotelId: hotel?.id ?? "-" };

  const [
    rawReservations,
    checkinsHoy,
    hospedados,
    proximas,
    totalHabitaciones,
    ocupadasHoy,
    pagosDelMes,
    pendientes,
    creadasDelMes,
  ] = await Promise.all([
    prisma.reservation.findMany({
      where,
      include: {
        room: { select: { number: true } },
        guest: { select: { id: true, name: true, phone: true, email: true, dni: true } },
        ratePlan: { select: { name: true, pricePerNight: true } },
      },
      orderBy: { checkIn: "desc" },
      take: 500,
    }),
    prisma.reservation.count({
      where: { ...where, status: "CONFIRMED", checkIn: { gte: hoyD, lt: mananaD } },
    }),
    prisma.reservation.count({ where: { ...where, status: "CHECKED_IN" } }),
    // Antes contaba todas las CONFIRMED, también las de checkout vencido.
    prisma.reservation.count({
      where: { ...where, status: "CONFIRMED", checkIn: { gte: hoyD } },
    }),
    prisma.room.count({ where }),
    prisma.reservation.findMany({
      where: {
        ...where,
        status: { in: ["CONFIRMED", "CHECKED_IN"] },
        checkIn: { lte: hoyD },
        checkOut: { gt: hoyD },
      },
      distinct: ["roomId"],
      select: { roomId: true },
    }),
    prisma.payment.findMany({
      where: { ...where, status: "APPROVED", updatedAt: { gte: desdeMes } },
      select: { amount: true, updatedAt: true },
    }),
    prisma.payment.aggregate({
      where: { ...where, status: "PENDING" },
      _count: true,
      _sum: { amount: true },
    }),
    prisma.reservation.findMany({
      where: { ...where, createdAt: { gte: desdeMes } },
      select: { channel: true, createdAt: true },
    }),
  ]);

  // Serializar Decimal → number para pasarlo a un componente de cliente.
  const reservations = rawReservations.map((r) => ({
    ...r,
    ratePlan: r.ratePlan
      ? { name: r.ratePlan.name, pricePerNight: Number(r.ratePlan.pricePerNight) }
      : null,
  }));

  const delMes = (d: Date) => hoyISO(zona, d).slice(0, 7) === mes;
  // El pago no guarda la fecha de acreditación: se toma la última
  // actualización, que es cuando pasó a APPROVED.
  const cobradoMes = pagosDelMes
    .filter((p) => delMes(p.updatedAt))
    .reduce((s, p) => s + Number(p.amount), 0);
  const reservasMes = creadasDelMes.filter((r) => delMes(r.createdAt));
  const porWhatsApp = reservasMes.filter((r) => r.channel === "WHATSAPP").length;
  const ocupacion =
    totalHabitaciones > 0 ? Math.round((ocupadasHoy.length / totalHabitaciones) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          {hotel ? hotel.name : "Sin hotel configurado"}
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          Panel de reservas · {formatFechaLarga(new Date(), zona)}
        </p>
      </div>

      <div className="space-y-4">
        <Tarjetas
          items={[
            { label: "Check-ins hoy", value: checkinsHoy, color: "text-blue-400" },
            { label: "Huéspedes alojados", value: hospedados, color: "text-green-400" },
            { label: "Confirmadas (próximas)", value: proximas, detalle: "Con ingreso desde hoy", color: "text-yellow-400" },
            {
              label: "Ocupación hoy",
              value: `${ocupacion} %`,
              detalle: `${ocupadasHoy.length} de ${totalHabitaciones} habitaciones`,
              color: "text-zinc-200",
            },
          ]}
        />
        <Tarjetas
          items={[
            { label: "Cobrado este mes", value: formatPrecio(cobradoMes), detalle: "Pagos acreditados en Mercado Pago", color: "text-emerald-400" },
            {
              label: "Pagos pendientes",
              value: pendientes._count,
              detalle:
                pendientes._count > 0
                  ? `${formatPrecio(Number(pendientes._sum.amount ?? 0))} por cobrar`
                  : "Ninguno esperando pago",
              color: "text-orange-400",
            },
            { label: "Reservas del mes", value: reservasMes.length, color: "text-zinc-200" },
            {
              label: "Hechas por el agente",
              value: reservasMes.length > 0 ? `${Math.round((porWhatsApp / reservasMes.length) * 100)} %` : "—",
              detalle: `${porWhatsApp} por WhatsApp este mes`,
              color: "text-blue-400",
            },
          ]}
        />
      </div>

      <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800">
          <h2 className="font-semibold">Reservas</h2>
        </div>
        <ReservationTable reservations={reservations} hoy={hoy} />
      </div>

      {!hotel && (
        <div className="bg-yellow-900/30 border border-yellow-700 rounded-xl p-6 text-yellow-300 text-sm">
          No hay ningún hotel creado. Usá <code className="bg-zinc-800 px-1 rounded">POST /api/v1/hotels</code> para crear uno.
        </div>
      )}
    </div>
  );
}
