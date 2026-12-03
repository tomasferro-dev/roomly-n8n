/**
 * Base de los links absolutos (Open Graph, sitemap, robots). Sin barra final.
 *
 * No sale de NEXTAUTH_URL a propósito: robots y sitemap se generan en el build
 * y esa variable puede apuntar a otro host (por ejemplo el *.vercel.app, que
 * redirige al dominio). Se puede pisar con SITE_URL.
 */
export const URL_SITIO = (process.env.SITE_URL || "https://roomly.com.ar").replace(/\/+$/, "");
