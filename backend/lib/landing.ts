/**
 * Textos de la landing pública (/ en español, /en en inglés).
 *
 * Las cifras salen de la evaluación de la tesis (docs/evaluacion) y de las
 * trazas del agente en producción al 03/12/2026. Si cambian, se cambian acá.
 */

export type Idioma = "es" | "en";

/**
 * Video de presentación en YouTube (id del video, la parte después de "v=").
 * Vacío: la sección del video no se muestra.
 */
export const VIDEO_YOUTUBE_ID = "";

export const REPO_URL = "https://github.com/tomasferro-dev/roomly-n8n";

export type TextosChat = {
  hotel: string;
  subtitulo: string;
  escribiendo: string;
  reiniciar: string;
  invitacion: string;
  sugerencias: string[];
  placeholder: string;
  enviar: string;
  etiquetaMensaje: string;
  errorGenerico: string;
  errorConexion: string;
};

export type TextosLanding = {
  lang: string;
  meta: { titulo: string; descripcion: string };
  cambiarIdioma: { label: string; href: string };
  aviso: string;
  hero: { titulo: string; bajada: string; probar: string; codigo: string };
  chat: TextosChat;
  notaChat: string;
  pasos: { titulo: string; items: { titulo: string; texto: string }[] };
  detras: { titulo: string; items: { titulo: string; texto: string }[] };
  resultados: {
    titulo: string;
    items: { cifra: string; titulo: string; texto: string }[];
    nota: string;
  };
  video: { titulo: string; texto: string };
  stack: { titulo: string };
  pie: { autores: string; codigo: string; privacidad: string; panel: string };
};

export const STACK = [
  "Next.js 16",
  "TypeScript",
  "Prisma",
  "PostgreSQL (Neon)",
  "Google Gemini",
  "WhatsApp Cloud API",
  "Mercado Pago",
  "Vercel",
];

const AUTORES = "Tomás Ferro y David López Mathez";

export const TEXTOS: Record<Idioma, TextosLanding> = {
  es: {
    lang: "es-AR",
    meta: {
      titulo: "Roomly · Reservas hoteleras con agente de IA por WhatsApp",
      descripcion:
        "Un agente de IA que atiende las reservas de un hotel por WhatsApp: consulta disponibilidad, arma la reserva y cobra la seña por Mercado Pago. Probalo en la página.",
    },
    cambiarIdioma: { label: "English", href: "/en" },
    aviso: "Proyecto de tesis · Hotel ficticio · Pagos de prueba",
    hero: {
      titulo: "Un agente de IA que atiende las reservas de un hotel por WhatsApp",
      bajada:
        "Entiende lo que escribe el huésped, consulta disponibilidad y precios, arma la reserva y cobra la seña por Mercado Pago. Sin formularios y sin nadie atendiendo el teléfono.",
      probar: "Probalo acá",
      codigo: "Ver el código",
    },
    chat: {
      hotel: "Hotel Demo",
      subtitulo: "Asistente de reservas",
      escribiendo: "escribiendo…",
      reiniciar: "Empezar de nuevo",
      invitacion: "Escribí como lo harías por WhatsApp, o probá con:",
      sugerencias: [
        "Hola, ¿tienen lugar para 2 personas el próximo fin de semana?",
        "¿Cuánto sale una suite por 3 noches?",
        "Quiero reservar para 4 personas del 20 al 23 de este mes",
      ],
      placeholder: "Escribí tu mensaje…",
      enviar: "Enviar",
      etiquetaMensaje: "Mensaje",
      errorGenerico: "No pude responder. Probá de nuevo en un momento.",
      errorConexion: "Se cortó la conexión. Probá de nuevo.",
    },
    notaChat:
      "Es el mismo agente que atiende por WhatsApp, sobre un hotel ficticio: lo que reserves se borra a las 24 horas. Para simular un pago usá una tarjeta de prueba de Mercado Pago. No escribas datos personales reales.",
    pasos: {
      titulo: "Cómo funciona",
      items: [
        {
          titulo: "El huésped escribe como le sale",
          texto: "«¿Tienen lugar para 2 el finde?» No hay menús ni formularios: el agente entiende fechas relativas, cantidades y cambios de idea.",
        },
        {
          titulo: "El agente consulta la base",
          texto: "Busca habitaciones libres para esas fechas y responde con opciones y precios reales, no inventados.",
        },
        {
          titulo: "Propone y espera el sí",
          texto: "Muestra un resumen con el total y la seña. Recién cuando el huésped confirma, crea la reserva y manda el link de pago.",
        },
        {
          titulo: "El pago confirma la reserva",
          texto: "Cuando Mercado Pago acredita el pago, la reserva se confirma sola y el hotel la ve en su panel. Si nadie paga en 24 horas, se libera.",
        },
      ],
    },
    detras: {
      titulo: "Lo que hay detrás",
      items: [
        {
          titulo: "Agente propio con tool calling",
          texto: "Gemini decide qué herramienta usar, pero las reglas del hotel las aplica el código: capacidad, mínimo de noches, nada de fechas pasadas y solo el titular puede modificar o cancelar su reserva.",
        },
        {
          titulo: "Pagos que no se pierden",
          texto: "El webhook de Mercado Pago se valida con firma HMAC y, por las dudas, el sistema reconcilia contra la API antes de cancelar: ningún pago cobrado queda sin confirmar.",
        },
        {
          titulo: "Serverless, sin servidores propios",
          texto: "Una sola app Next.js en Vercel con Postgres en Neon. Los vencimientos se barren por fecha, los webhooks repetidos se descartan con un índice único y la memoria del bot vive en la base.",
        },
        {
          titulo: "Privacidad desde el diseño",
          texto: "Los teléfonos se seudonimizan en las trazas, las conversaciones tienen plazo de conservación y la política de privacidad describe lo que el sistema hace de verdad.",
        },
        {
          titulo: "Panel para el hotel",
          texto: "Reservas con filtros y métricas, la conversación de cada reserva, ingreso y salida de huéspedes, y gestión de habitaciones y tarifas.",
        },
      ],
    },
    resultados: {
      titulo: "Resultados medidos",
      items: [
        {
          cifra: "4,3 s",
          titulo: "Respuesta del agente",
          texto: "Mediana sobre 102 conversaciones en producción, con consultas a la base incluidas.",
        },
        {
          cifra: "78,8",
          titulo: "Usabilidad del panel (SUS)",
          texto: "4 participantes; todas las tareas se completaron sin ayuda. El umbral fijado era 68.",
        },
        {
          cifra: "79,3 %",
          titulo: "Comprensión de mensajes",
          texto: "23 de 29 mensajes reales escritos por personas ajenas al proyecto. No alcanzó el 90 % que fijamos antes de medir, y lo informamos igual.",
        },
      ],
      nota: "Corpus de 150 mensajes de 15 participantes, etiquetado por dos personas por separado (kappa de Cohen 0,92).",
    },
    video: {
      titulo: "La presentación",
      texto: "El problema, cómo está hecho, cómo lo probamos y una demo por WhatsApp y el panel.",
    },
    stack: { titulo: "Stack" },
    pie: {
      autores: `Proyecto de tesis de ${AUTORES}.`,
      codigo: "Código en GitHub",
      privacidad: "Política de privacidad",
      panel: "¿Sos del hotel? Ingresá al panel",
    },
  },

  en: {
    lang: "en",
    meta: {
      titulo: "Roomly · An AI agent that books hotel rooms over WhatsApp",
      descripcion:
        "An AI agent that handles hotel bookings over WhatsApp: it checks availability, builds the booking and collects the deposit through Mercado Pago. Try it on the page.",
    },
    cambiarIdioma: { label: "Español", href: "/" },
    aviso: "Thesis project · Fictional hotel · Test payments",
    hero: {
      titulo: "An AI agent that books hotel rooms over WhatsApp",
      bajada:
        "It understands what guests write, checks availability and prices, builds the booking and collects the deposit through Mercado Pago. No forms, and no one stuck answering the phone.",
      probar: "Try it here",
      codigo: "View the code",
    },
    chat: {
      hotel: "Demo Hotel",
      subtitulo: "Booking assistant (replies in Spanish)",
      escribiendo: "typing…",
      reiniciar: "Start over",
      invitacion: "The agent was built for Argentine guests, so it speaks Spanish. Try one of these:",
      sugerencias: [
        "Hola, ¿tienen lugar para 2 personas el próximo fin de semana?",
        "¿Cuánto sale una suite por 3 noches?",
        "Quiero reservar para 4 personas del 20 al 23 de este mes",
      ],
      placeholder: "Type your message…",
      enviar: "Send",
      etiquetaMensaje: "Message",
      errorGenerico: "I couldn't reply. Please try again in a moment.",
      errorConexion: "The connection dropped. Please try again.",
    },
    notaChat:
      "It's the same agent that answers on WhatsApp, running on a fictional hotel: anything you book is deleted after 24 hours. To simulate a payment, use a Mercado Pago test card. Please don't enter real personal data.",
    pasos: {
      titulo: "How it works",
      items: [
        {
          titulo: "Guests write the way they talk",
          texto: "“Any rooms for 2 this weekend?” No menus or forms: the agent understands relative dates, party sizes and changes of mind.",
        },
        {
          titulo: "The agent checks the database",
          texto: "It looks up free rooms for those dates and answers with real options and prices, never made-up ones.",
        },
        {
          titulo: "It proposes, then waits for a yes",
          texto: "It shows a summary with the total and the deposit. Only after the guest confirms does it create the booking and send the payment link.",
        },
        {
          titulo: "Payment confirms the booking",
          texto: "When Mercado Pago clears the payment, the booking is confirmed automatically and shows up in the hotel's dashboard. If nobody pays within 24 hours, the room is released.",
        },
      ],
    },
    detras: {
      titulo: "Under the hood",
      items: [
        {
          titulo: "Custom tool-calling agent",
          texto: "Gemini picks which tool to call, but the hotel's rules live in code: capacity, minimum stay, no past dates, and only the guest who booked can change or cancel it.",
        },
        {
          titulo: "Payments that don't get lost",
          texto: "The Mercado Pago webhook is verified with an HMAC signature, and the system reconciles against the API before cancelling anything: no paid booking is left unconfirmed.",
        },
        {
          titulo: "Serverless, no servers to babysit",
          texto: "A single Next.js app on Vercel with Postgres on Neon. Expired bookings are swept by date, duplicate webhooks are dropped with a unique index, and the bot's memory lives in the database.",
        },
        {
          titulo: "Privacy by design",
          texto: "Phone numbers are pseudonymized in traces, conversations have a retention period, and the privacy policy describes what the system actually does.",
        },
        {
          titulo: "Dashboard for the hotel",
          texto: "Bookings with filters and metrics, the conversation behind each booking, check-in and check-out, and room and rate management.",
        },
      ],
    },
    resultados: {
      titulo: "Measured results",
      items: [
        {
          cifra: "4.3 s",
          titulo: "Agent response time",
          texto: "Median over 102 production conversations, database lookups included.",
        },
        {
          cifra: "78.8",
          titulo: "Dashboard usability (SUS)",
          texto: "4 participants; every task was completed without help. The target was 68.",
        },
        {
          cifra: "79.3%",
          titulo: "Message understanding",
          texto: "23 of 29 real messages written by people outside the project. It fell short of the 90% target we set before measuring, and we report it anyway.",
        },
      ],
      nota: "Corpus of 150 messages from 15 participants, labelled independently by two people (Cohen's kappa 0.92).",
    },
    video: {
      titulo: "The presentation",
      texto: "The problem, how it's built, how we tested it, and a demo over WhatsApp and the dashboard (in Spanish).",
    },
    stack: { titulo: "Stack" },
    pie: {
      autores: "Thesis project by Tomás Ferro and David López Mathez.",
      codigo: "Code on GitHub",
      privacidad: "Privacy policy (Spanish)",
      panel: "Hotel staff? Sign in to the dashboard",
    },
  },
};
