import type { Metadata } from "next";
import Link from "next/link";
import DemoChat from "./DemoChat";

export const metadata: Metadata = {
  title: "Probá el agente",
  description:
    "Chateá con el agente de reservas de Roomly: consulta disponibilidad, arma la reserva y genera el link de pago. Hotel ficticio y pagos de prueba.",
};

export default function DemoPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 lg:flex-row">
        <section className="space-y-5 lg:w-80 lg:shrink-0">
          <div>
            <p className="text-sm font-semibold text-blue-400">Roomly · demo</p>
            <h1 className="mt-1 text-2xl font-bold">Probá el agente de reservas</h1>
          </div>
          <p className="text-sm leading-relaxed text-zinc-300">
            Es el mismo agente que atiende por WhatsApp: entiende lo que escribís,
            consulta disponibilidad y precios, arma la reserva y te manda el link
            de pago. También podés consultar, modificar o cancelar una reserva con
            su código.
          </p>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>
              🏨 <strong className="text-zinc-200">Hotel ficticio.</strong> Lo que reserves acá no
              toca al hotel real y se borra a las 24 horas.
            </li>
            <li>
              💳 <strong className="text-zinc-200">Pagos de prueba.</strong> Mercado Pago está en modo
              prueba: no se cobra nada. Para simular un pago, usá una{" "}
              <a
                href="https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/additional-content/your-integrations/test/cards"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                tarjeta de prueba
              </a>
              .
            </li>
            <li>
              🤖 <strong className="text-zinc-200">IA:</strong> Google Gemini con herramientas que
              consultan la base de datos del hotel.
            </li>
          </ul>
          <p className="text-xs text-zinc-500">
            Proyecto de tesis. No escribas datos personales reales: la conversación
            se guarda 24 horas para que el agente recuerde el contexto. Más en la{" "}
            <Link href="/privacidad" className="underline hover:text-zinc-300">
              política de privacidad
            </Link>
            .
          </p>
          <p className="text-xs text-zinc-500">
            ¿Sos del hotel?{" "}
            <Link href="/dashboard" className="underline hover:text-zinc-300">
              Ingresá al panel
            </Link>
            .
          </p>
        </section>

        <DemoChat />
      </div>
    </main>
  );
}
