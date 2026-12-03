import type { Metadata } from "next";
import Landing from "@/components/landing/Landing";
import { TEXTOS } from "@/lib/landing";

/** Landing pública en inglés, para quien llega desde fuera de Argentina. */

const t = TEXTOS.en;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descripcion,
  alternates: { canonical: "/en", languages: { "es-AR": "/", en: "/en" } },
  openGraph: { title: t.meta.titulo, description: t.meta.descripcion, url: "/en", locale: "en_US" },
};

export default function HomeEn() {
  return <Landing t={t} />;
}
