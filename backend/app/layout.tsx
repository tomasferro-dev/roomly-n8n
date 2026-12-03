import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { URL_SITIO } from "@/lib/sitio";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITULO = "Roomly · Reservas hoteleras con agente de IA por WhatsApp";
const DESCRIPCION =
  "Un asistente de WhatsApp que consulta disponibilidad, arma la reserva, cobra la seña por Mercado Pago y la confirma sola. Con panel de gestión para el hotel.";

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: { default: TITULO, template: "%s · Roomly" },
  description: DESCRIPCION,
  applicationName: "Roomly",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Roomly",
    title: TITULO,
    description: DESCRIPCION,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
