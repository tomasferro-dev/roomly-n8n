import type { Metadata } from "next";
import Landing from "@/components/landing/Landing";
import { TEXTOS } from "@/lib/landing";

/**
 * Landing pública en español. El panel del hotel sigue en /dashboard.
 *
 * Antes acá vivía la página de bienvenida que trae Next.js al crear el
 * proyecto, que nunca se reemplazó y quedó publicada en producción.
 */

const t = TEXTOS.es;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descripcion,
  alternates: { canonical: "/", languages: { "es-AR": "/", en: "/en" } },
  openGraph: { title: t.meta.titulo, description: t.meta.descripcion, url: "/", locale: "es_AR" },
};

export default function Home() {
  return <Landing t={t} />;
}
