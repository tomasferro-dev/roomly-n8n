import { redirect } from "next/navigation";

/**
 * La raíz lleva a la demo pública del agente (/demo): es lo que tiene que ver
 * quien entra a roomly.com.ar sin cuenta. El panel del hotel sigue en
 * /dashboard, que rebota al login si no hay sesión.
 *
 * Antes acá vivía la página de bienvenida que trae Next.js al crear el
 * proyecto, que nunca se reemplazó y quedó publicada en producción.
 */
export default function Home() {
  redirect("/demo");
}
