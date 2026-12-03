import { ImageResponse } from "next/og";

/**
 * Imagen de vista previa (LinkedIn, WhatsApp, X). Provisoria: sólo texto con
 * los colores del panel, hasta que haya identidad visual definida.
 */
export const alt = "Roomly · Reservas hoteleras con agente de IA por WhatsApp";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#09090b",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700, color: "#60a5fa" }}>Roomly</div>
        <div style={{ fontSize: 48, marginTop: 24, lineHeight: 1.2 }}>
          Reservas hoteleras con un agente de IA por WhatsApp
        </div>
        <div style={{ fontSize: 30, marginTop: 40, color: "#a1a1aa" }}>
          Disponibilidad · Reserva · Cobro por Mercado Pago · Panel del hotel
        </div>
      </div>
    ),
    size
  );
}
