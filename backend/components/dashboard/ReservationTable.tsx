"use client";

import { Fragment, useMemo, useState, useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import EditableGuestCell from "@/components/dashboard/EditableGuestCell";
import ChatDrawer from "@/components/dashboard/ChatDrawer";
import { checkoutReservation, cambiarEstadoReserva } from "@/app/dashboard/actions";
import { formatFecha, formatFechaHora } from "@/lib/fechas";

type Reservation = {
  id: string;
  code: string;
  status: string;
  channel: string;
  checkIn: Date;
  checkOut: Date;
  numGuests: number;
  guestName: string | null;
  createdAt: Date;
  room: { number: string };
  guest: {
    id: string;
    name: string;
    phone: string;
    email?: string | null;
    dni?: string | null;
  };
  ratePlan?: { name: string; pricePerNight: number } | null;
};

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  CONFIRMED: { label: "Confirmada", variant: "default" },
  CHECKED_IN: { label: "Hospedado", variant: "secondary" },
  CHECKED_OUT: { label: "Finalizada", variant: "outline" },
  CANCELLED: { label: "Cancelada", variant: "destructive" },
  PENDING: { label: "Pendiente", variant: "outline" },
  PENDING_PAYMENT: { label: "Esperando pago", variant: "outline" },
  NO_SHOW: { label: "No presentó", variant: "destructive" },
};

function nightsBetween(a: Date, b: Date) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function formatPrice(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}

/** Returns true if a reservation's checkout date has already passed and it's still open */
function isCheckoutOverdue(r: { checkOut: Date; status: string }): boolean {
  const now = new Date();
  const todayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  return (
    ["CONFIRMED", "CHECKED_IN"].includes(r.status) &&
    new Date(r.checkOut) < todayUTC
  );
}

/** True si el día de ingreso todavía no llegó (fechas @db.Date, en UTC). */
function isBeforeCheckIn(checkIn: Date): boolean {
  const now = new Date();
  const hoy = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return hoy < new Date(checkIn).toISOString().slice(0, 10);
}

const COLSPAN = 6;

// ─── Pestañas, búsqueda y filtro ─────────────────────────────────────────────

type Pestana = "proximas" | "en_curso" | "pasadas" | "canceladas" | "todas";

const PESTANAS: { id: Pestana; label: string }[] = [
  { id: "proximas", label: "Próximas" },
  { id: "en_curso", label: "En curso" },
  { id: "pasadas", label: "Pasadas" },
  { id: "canceladas", label: "Canceladas" },
  { id: "todas", label: "Todas" },
];

const dia = (d: Date) => new Date(d).toISOString().slice(0, 10);

/**
 * En qué pestaña cae cada reserva, según el estado y el día del hotel (`hoy`,
 * YYYY-MM-DD, calculado en el servidor con la zona del hotel).
 */
function pestanaDe(r: { status: string; checkIn: Date; checkOut: Date }, hoy: string): Exclude<Pestana, "todas"> {
  if (r.status === "CANCELLED") return "canceladas";
  if (r.status === "CHECKED_OUT" || r.status === "NO_SHOW") return "pasadas";
  if (r.status === "CHECKED_IN") return "en_curso";
  if (dia(r.checkOut) < hoy) return "pasadas";
  if (dia(r.checkIn) <= hoy) return "en_curso";
  return "proximas";
}

function normalizar(t: string) {
  return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function ReservationTable({
  reservations,
  hoy,
}: {
  reservations: Reservation[];
  hoy: string;
}) {
  const [pestana, setPestana] = useState<Pestana>("proximas");
  const [busqueda, setBusqueda] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  const conteo = useMemo(() => {
    const c: Record<Pestana, number> = { proximas: 0, en_curso: 0, pasadas: 0, canceladas: 0, todas: reservations.length };
    for (const r of reservations) c[pestanaDe(r, hoy)]++;
    return c;
  }, [reservations, hoy]);

  const visibles = useMemo(() => {
    const q = normalizar(busqueda.trim());
    const lista = reservations.filter((r) => {
      if (pestana !== "todas" && pestanaDe(r, hoy) !== pestana) return false;
      // Filtro por fecha: la estadía se superpone con el rango elegido.
      if (desde && dia(r.checkOut) < desde) return false;
      if (hasta && dia(r.checkIn) > hasta) return false;
      if (!q) return true;
      const texto = normalizar(
        [r.code, r.guestName ?? "", r.guest.name, r.guest.phone, r.guest.email ?? "", r.room.number].join(" ")
      );
      return texto.includes(q);
    });
    // Próximas y en curso: la más cercana primero. El resto: la más reciente.
    const asc = pestana === "proximas" || pestana === "en_curso";
    return lista.sort((a, b) => {
      const d = new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime();
      return asc ? d : -d;
    });
  }, [reservations, hoy, pestana, busqueda, desde, hasta]);

  const hayFiltros = busqueda !== "" || desde !== "" || hasta !== "";

  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [chat, setChat] = useState<{ id: string; title: string } | null>(null);
  const [checkingOutId, setCheckingOutId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCheckout(id: string) {
    setCheckingOutId(id);
    startTransition(async () => {
      await checkoutReservation(id);
      setCheckingOutId(null);
    });
  }

  function handleEstado(id: string, accion: "CHECK_IN" | "NO_SHOW") {
    if (accion === "NO_SHOW" && !confirm("¿Marcar la reserva como no presentada? La habitación queda libre.")) return;
    setCheckingOutId(id);
    startTransition(async () => {
      const r = await cambiarEstadoReserva(id, accion);
      if (r.error) alert(r.error);
      setCheckingOutId(null);
    });
  }

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  if (reservations.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-500 text-sm">
        No hay reservas registradas.
      </div>
    );
  }

  return (
    <>
      <div className="px-6 py-3 border-b border-zinc-800 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Filtrar reservas" className="flex flex-wrap gap-1">
          {PESTANAS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={pestana === id}
              onClick={() => setPestana(id)}
              className={`text-sm rounded-lg px-3 py-1.5 transition-colors ${
                pestana === id ? "bg-zinc-700 text-white" : "text-zinc-400 hover:text-white hover:bg-zinc-800"
              }`}
            >
              {label} <span className="text-xs text-zinc-500">{conteo[id]}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar nombre, código o teléfono"
            aria-label="Buscar reservas"
            className="w-64 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
          />
          <label className="text-xs text-zinc-500 flex items-center gap-1">
            Desde
            <input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-sm text-white [color-scheme:dark]"
            />
          </label>
          <label className="text-xs text-zinc-500 flex items-center gap-1">
            Hasta
            <input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-sm text-white [color-scheme:dark]"
            />
          </label>
          {hayFiltros && (
            <button
              type="button"
              onClick={() => {
                setBusqueda("");
                setDesde("");
                setHasta("");
              }}
              className="text-xs text-zinc-400 hover:text-white"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="text-center py-12 text-zinc-500 text-sm">
          {hayFiltros ? "Ninguna reserva coincide con la búsqueda." : "No hay reservas en esta pestaña."}
        </div>
      ) : (
      <Table>
        <TableHeader>
          <TableRow className="border-zinc-800 hover:bg-transparent">
            <TableHead className="text-zinc-400">Código</TableHead>
            <TableHead className="text-zinc-400">Huésped</TableHead>
            <TableHead className="text-zinc-400">Hab.</TableHead>
            <TableHead className="text-zinc-400">Check-in</TableHead>
            <TableHead className="text-zinc-400">Check-out</TableHead>
            <TableHead className="text-zinc-400">Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibles.map((r) => {
            const { label, variant } = statusConfig[r.status] ?? {
              label: r.status,
              variant: "outline" as const,
            };
            const isOpen = expanded.has(r.id);
            const overdue = isCheckoutOverdue(r);
            const nights = nightsBetween(r.checkIn, r.checkOut);
            const canCheckout = ["CONFIRMED", "CHECKED_IN"].includes(r.status);
            // Ingreso y no presentación, desde el día de ingreso (el servidor
            // lo vuelve a verificar con la zona horaria del hotel).
            const canArrive = r.status === "CONFIRMED" && !isBeforeCheckIn(r.checkIn);
            const isProcessing = checkingOutId === r.id && isPending;

            return (
              <Fragment key={r.id}>
                <TableRow
                  onClick={() => toggle(r.id)}
                  className="border-zinc-800 hover:bg-zinc-800/50 cursor-pointer"
                >
                  <TableCell className="font-mono text-blue-400">
                    <span className="inline-flex items-center gap-2">
                      <span className="text-zinc-500 text-xs w-3 inline-block">
                        {isOpen ? "▾" : "▸"}
                      </span>
                      {r.code}
                    </span>
                  </TableCell>
                  <TableCell
                    className="align-top py-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <EditableGuestCell
                      reservationId={r.id}
                      guestId={r.guest.id}
                      name={r.guestName ?? r.guest.name}
                      phone={r.guest.phone}
                      email={r.guest.email}
                      dni={r.guest.dni}
                    />
                  </TableCell>
                  <TableCell>{r.room.number}</TableCell>
                  <TableCell>{formatFecha(r.checkIn)}</TableCell>
                  <TableCell>{formatFecha(r.checkOut)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant={variant}>{label}</Badge>
                      {overdue && (
                        <Badge
                          variant="outline"
                          className="text-orange-400 border-orange-500 text-[10px] whitespace-nowrap"
                        >
                          Checkout vencido
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>

                {isOpen && (
                  <TableRow
                    className="border-zinc-800 bg-zinc-950/40 hover:bg-zinc-950/40"
                  >
                    <TableCell colSpan={COLSPAN} className="py-4">
                      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
                        <div>
                          <span className="text-zinc-500">Noches: </span>
                          {nights}
                        </div>
                        <div>
                          <span className="text-zinc-500">Personas: </span>
                          {r.numGuests}
                        </div>
                        <div>
                          <span className="text-zinc-500">Canal: </span>
                          <span className="uppercase text-xs">{r.channel}</span>
                        </div>
                        {r.ratePlan && (
                          <div>
                            <span className="text-zinc-500">Tarifa: </span>
                            {r.ratePlan.name} · {formatPrice(r.ratePlan.pricePerNight)}/noche
                          </div>
                        )}
                        {r.ratePlan && (
                          <div>
                            <span className="text-zinc-500">Total estimado: </span>
                            <span className="text-white font-medium">
                              {formatPrice(r.ratePlan.pricePerNight * nights)}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="text-zinc-500">Creada el: </span>
                          {formatFechaHora(r.createdAt)}
                        </div>
                        <div className="ml-auto flex items-center gap-2">
                          {canArrive && (
                            <>
                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEstado(r.id, "CHECK_IN");
                                }}
                                className="text-sm bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded px-3 py-1.5 transition-colors"
                              >
                                Registrar ingreso
                              </button>
                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEstado(r.id, "NO_SHOW");
                                }}
                                className="text-sm bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-200 rounded px-3 py-1.5 transition-colors"
                              >
                                No se presentó
                              </button>
                            </>
                          )}
                          {canCheckout && (
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCheckout(r.id);
                              }}
                              className="text-sm bg-zinc-700 hover:bg-zinc-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded px-3 py-1.5 transition-colors"
                            >
                              {isProcessing ? "Cerrando..." : "Cerrar reserva"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setChat({
                                id: r.id,
                                title: `${r.code} · ${r.guestName ?? r.guest.name}`,
                              });
                            }}
                            className="text-sm bg-blue-600 hover:bg-blue-500 text-white rounded px-3 py-1.5 transition-colors"
                          >
                            Ver chat
                          </button>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
      )}

      <ChatDrawer
        reservationId={chat?.id ?? null}
        title={chat?.title}
        onClose={() => setChat(null)}
      />
    </>
  );
}
