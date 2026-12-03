import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/sitio";

/** El panel y la API no se indexan: piden sesión y no tienen nada público. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/"] },
    sitemap: `${URL_SITIO}/sitemap.xml`,
  };
}
