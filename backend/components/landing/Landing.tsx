import Link from "next/link";
import DemoChat from "@/components/landing/DemoChat";
import { REPO_URL, STACK, VIDEO_YOUTUBE_ID, type TextosLanding } from "@/lib/landing";

/**
 * Landing pública: el chat para probar el agente arriba y, abajo, lo necesario
 * para entender el proyecto en un minuto. La usan / (español) y /en (inglés)
 * con los textos de lib/landing.ts.
 */
export default function Landing({ t }: { t: TextosLanding }) {
  return (
    // El <html> es siempre es-AR (layout raíz); acá se marca el idioma real de
    // la página para lectores de pantalla y buscadores.
    <div lang={t.lang} className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="text-xl font-bold text-blue-400">Roomly</span>
          <nav className="flex items-center gap-4 text-sm text-zinc-400">
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              GitHub
            </a>
            <Link href={t.cambiarIdioma.href} className="hover:text-white" hrefLang={t.lang === "en" ? "es" : "en"}>
              {t.cambiarIdioma.label}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* ── Hero con el chat ─────────────────────────────────────────── */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_minmax(0,460px)] lg:py-16">
          <div className="flex flex-col justify-center space-y-6">
            <p className="w-fit rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-400">{t.aviso}</p>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{t.hero.titulo}</h1>
            <p className="max-w-xl text-lg leading-relaxed text-zinc-300">{t.hero.bajada}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#probar"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {t.hero.probar}
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
              >
                {t.hero.codigo}
              </a>
            </div>
          </div>

          <div id="probar" className="scroll-mt-6 space-y-3">
            <DemoChat t={t.chat} />
            <p className="text-xs leading-relaxed text-zinc-500">{t.notaChat}</p>
          </div>
        </section>

        {/* ── Cómo funciona ────────────────────────────────────────────── */}
        <Seccion titulo={t.pasos.titulo}>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.pasos.items.map((p, i) => (
              <li key={p.titulo} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                <span className="text-sm font-mono text-blue-400">0{i + 1}</span>
                <h3 className="mt-2 font-semibold">{p.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{p.texto}</p>
              </li>
            ))}
          </ol>
        </Seccion>

        {/* ── Video ────────────────────────────────────────────────────── */}
        {VIDEO_YOUTUBE_ID && (
          <Seccion titulo={t.video.titulo} bajada={t.video.texto}>
            <div className="aspect-video overflow-hidden rounded-xl border border-zinc-800 bg-black">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${VIDEO_YOUTUBE_ID}`}
                title={t.video.titulo}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </Seccion>
        )}

        {/* ── Lo que hay detrás ────────────────────────────────────────── */}
        <Seccion titulo={t.detras.titulo}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.detras.items.map((d) => (
              <article key={d.titulo} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                <h3 className="font-semibold">{d.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{d.texto}</p>
              </article>
            ))}
          </div>
        </Seccion>

        {/* ── Resultados ───────────────────────────────────────────────── */}
        <Seccion titulo={t.resultados.titulo}>
          <div className="grid gap-4 md:grid-cols-3">
            {t.resultados.items.map((r) => (
              <article key={r.titulo} className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                <p className="text-4xl font-bold text-blue-400">{r.cifra}</p>
                <h3 className="mt-2 font-semibold">{r.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{r.texto}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-500">{t.resultados.nota}</p>
        </Seccion>

        {/* ── Stack ────────────────────────────────────────────────────── */}
        <Seccion titulo={t.stack.titulo}>
          <ul className="flex flex-wrap gap-2">
            {STACK.map((s) => (
              <li key={s} className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-sm text-zinc-300">
                {s}
              </li>
            ))}
          </ul>
        </Seccion>
      </main>

      <footer className="border-t border-zinc-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.pie.autores}</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-300">
              {t.pie.codigo}
            </a>
            <Link href="/privacidad" className="hover:text-zinc-300">
              {t.pie.privacidad}
            </Link>
            <Link href="/dashboard" className="hover:text-zinc-300">
              {t.pie.panel}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Seccion({ titulo, bajada, children }: { titulo: string; bajada?: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="text-2xl font-bold">{titulo}</h2>
      {bajada && <p className="mt-2 text-zinc-400">{bajada}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
