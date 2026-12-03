import type { ReactNode } from "react";

/**
 * Muestra el texto como lo ve el huésped en WhatsApp: *negrita* y links.
 * Los links de Mercado Pago van como botón, para distinguirlos del texto.
 * Arma nodos de React en vez de HTML, así el contenido nunca se interpreta
 * como marcado.
 */
const TOKEN_RE = /(https?:\/\/[^\s]+)|\*([^*\n]+)\*/g;

function esLinkDePago(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "mpago.la" || host.endsWith("mercadopago.com.ar") || host.endsWith("mercadopago.com");
  } catch {
    return false;
  }
}

export default function MensajeFormateado({ texto, isBot }: { texto: string; isBot: boolean }) {
  const partes: ReactNode[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(TOKEN_RE)) {
    const i = m.index ?? 0;
    if (i > ultimo) partes.push(texto.slice(ultimo, i));
    if (m[1]) {
      // Un punto o paréntesis pegado al final no es parte del link.
      const url = m[1].replace(/[.,;:)]+$/, "");
      const resto = m[1].slice(url.length);
      partes.push(
        esLinkDePago(url) ? (
          <a
            key={i}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`my-1 inline-block rounded-lg px-3 py-1.5 text-xs font-semibold no-underline ${
              isBot ? "bg-white text-blue-700 hover:bg-blue-50" : "bg-blue-600 text-white hover:bg-blue-500"
            }`}
          >
            Abrir link de pago ↗
          </a>
        ) : (
          <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="underline break-all">
            {url}
          </a>
        )
      );
      if (resto) partes.push(resto);
    } else {
      partes.push(<strong key={i}>{m[2]}</strong>);
    }
    ultimo = i + m[0].length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return <p className="whitespace-pre-wrap break-words">{partes}</p>;
}

