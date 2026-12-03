import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/sitio";

/** Sólo las páginas públicas. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${URL_SITIO}/demo`, changeFrequency: "monthly", priority: 1 },
    { url: `${URL_SITIO}/login`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${URL_SITIO}/privacidad`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
