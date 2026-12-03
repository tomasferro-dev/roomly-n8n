"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import MensajeFormateado from "@/components/MensajeFormateado";

type Mensaje = { id: string; direction: "INBOUND" | "OUTBOUND"; content: string };

const SUGERENCIAS = [
  "Hola, ¿tienen lugar para 2 personas el próximo fin de semana?",
  "¿Cuánto sale una suite por 3 noches?",
  "Quiero reservar para 4 personas del 20 al 23 de este mes",
];

let contador = 0;
const idLocal = () => `local-${++contador}`;

export default function DemoChat() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listaRef = useRef<HTMLDivElement>(null);

  // Recupera la conversación si el visitante recarga la página.
  useEffect(() => {
    fetch("/api/demo/chat", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((d: { messages: Mensaje[] }) => setMensajes(d.messages ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    // Se mueve la lista, no la página: scrollIntoView dejaba la respuesta
    // larga a medias y en el celular movía toda la pantalla. Sin animación:
    // el desplazamiento suave quedaba cortado cuando llegaba otro cambio.
    const lista = listaRef.current;
    if (lista) lista.scrollTop = lista.scrollHeight;
  }, [mensajes, esperando]);

  async function enviar(contenido: string) {
    const limpio = contenido.trim();
    if (!limpio || esperando) return;
    setError(null);
    setTexto("");
    setMensajes((m) => [...m, { id: idLocal(), direction: "INBOUND", content: limpio }]);
    setEsperando(true);
    try {
      const res = await fetch("/api/demo/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: limpio }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "No pude responder. Probá de nuevo en un momento.");
        return;
      }
      setMensajes((m) => [...m, { id: idLocal(), direction: "OUTBOUND", content: data.reply! }]);
    } catch {
      setError("Se cortó la conexión. Probá de nuevo.");
    } finally {
      setEsperando(false);
    }
  }

  async function reiniciar() {
    if (esperando) return;
    await fetch("/api/demo/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reset: true }),
    }).catch(() => {});
    setMensajes([]);
    setError(null);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void enviar(texto);
  }

  return (
    <section
      aria-label="Chat con el agente"
      className="flex h-[75vh] min-h-[480px] flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900"
    >
      <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div>
          <p className="font-semibold">Hotel Demo</p>
          <p className="text-xs text-zinc-500">{esperando ? "escribiendo…" : "Asistente de reservas"}</p>
        </div>
        {mensajes.length > 0 && (
          <button
            type="button"
            onClick={reiniciar}
            disabled={esperando}
            className="text-xs text-zinc-400 hover:text-white disabled:opacity-50"
          >
            Empezar de nuevo
          </button>
        )}
      </header>

      <div ref={listaRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {mensajes.length === 0 && !esperando && (
          <div className="space-y-3 py-6 text-center">
            <p className="text-sm text-zinc-400">Escribí como lo harías por WhatsApp, o probá con:</p>
            <div className="flex flex-col items-center gap-2">
              {SUGERENCIAS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void enviar(s)}
                  className="rounded-full border border-zinc-700 px-3 py-1.5 text-sm text-zinc-300 hover:border-blue-500 hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {mensajes.map((m) => {
          const isBot = m.direction === "OUTBOUND";
          return (
            <div key={m.id} className={`flex ${isBot ? "justify-start" : "justify-end"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                  isBot ? "rounded-bl-sm bg-zinc-800 text-zinc-100" : "rounded-br-sm bg-blue-600 text-white"
                }`}
              >
                <MensajeFormateado texto={m.content} isBot={!isBot} />
              </div>
            </div>
          );
        })}

        {esperando && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-zinc-800 px-3 py-2 text-sm text-zinc-400">
              <span className="animate-pulse">●●●</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="border-t border-zinc-800 px-4 py-2 text-sm text-orange-400">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex gap-2 border-t border-zinc-800 p-3">
        <label htmlFor="demo-mensaje" className="sr-only">
          Mensaje
        </label>
        <input
          id="demo-mensaje"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={500}
          autoComplete="off"
          placeholder="Escribí tu mensaje…"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={esperando || !texto.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Enviar
        </button>
      </form>
    </section>
  );
}
