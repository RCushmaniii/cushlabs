/**
 * Privacy notice for the Camila demo, served by the worker at /privacidad
 * (es-MX, the operative document under the LFPDPPP) and /privacy (English).
 *
 * The responsable is CushLabs, NOT the fictional Lumière Medspa: every byte the
 * demo collects reaches CushLabs systems, and a notice naming a fictional
 * controller would name nobody.
 *
 * This is a claims document about running code (legal-pages skill §1). Each
 * processor and retention period below is derived from the code, and has to be
 * re-checked when that code changes:
 *   - Anthropic ............ workers/camila-demo.js anthropicRequest()
 *   - Cloudflare KV, 2 h ... workers/lib/rate-limit.js TTL_SECONDS = 7200
 *   - Cloudflare logs ...... wrangler-camila-demo.toml [observability]
 *                            (Workers Logs keep up to 7 days on paid plans,
 *                            3 days on free)
 *   - Sentry ............... workers/camila-demo.js reportToSentry(); sends the
 *                            error and the language only, no IP, no chat text
 *   - Google Calendar/Meet . workers/booking-worker.js (event insert)
 *   - Cloudflare D1 ........ workers/lib/booking-confirm.js `bookings` table;
 *                            no expiry in code, so "until you ask us to delete"
 *   - Brevo ................ workers/lib/booking-confirm.js (api.brevo.com)
 *   - Meta (WhatsApp) ...... workers/lib/booking-confirm.js sendDailySummary()
 *                            sends the booker's name to the operator
 *   - capture_lead ......... workers/camila-demo.js — saves and sends nothing
 *
 * Not legal advice. The controller street address is pending (see
 * docs/SESSION_LOG.md); the LFPDPPP asks for one.
 */

export const PRIVACY_EFFECTIVE = {
  en: "December 2, 2026",
  es: "2 de diciembre de 2026",
};

const CONTENT = {
  es: {
    lang: "es-MX",
    title: "Aviso de privacidad · Demostración Camila",
    updated: `Fecha de entrada en vigor: ${PRIVACY_EFFECTIVE.es}`,
    intro:
      "Este aviso aplica únicamente a la demostración de Camila, la asistente virtual de Lumière Medspa. Lumière Medspa es un negocio ficticio: no existe, no presta servicios y no recibe tus datos.",
    sections: [
      [
        "Quién es responsable de tus datos",
        "El responsable es Robert Cushman, que opera CushLabs AI Services, con sede en Guadalajara, Jalisco, México. Contacto: privacy@cushlabs.ai.",
      ],
      [
        "Qué datos recabamos",
        "Los mensajes que escribes en el chat. Tu dirección IP, para limitar el número de mensajes por hora y evitar abusos. Si agendas la llamada: tu nombre, tu correo electrónico, la fecha y hora que eliges y lo que nos cuentas sobre tu interés. Si compartes tus datos para que te contacten, la demostración los usa solo para mostrarte un ejemplo de aviso y no los guarda ni los envía.",
      ],
      [
        "No compartas datos de salud",
        "La demostración no te pide información médica. Te pedimos no escribir datos de salud en el chat. Si lo haces, se procesan solo para generar la respuesta del momento.",
      ],
      [
        "Para qué los usamos",
        "Finalidades necesarias: responder tus preguntas en el chat, agendar la llamada de 30 minutos que solicites con CushLabs, enviarte la confirmación y los recordatorios de esa llamada, y proteger el servicio contra abusos. No usamos tus datos para finalidades secundarias como publicidad o envío de promociones.",
      ],
      [
        "Cuánto tiempo los conservamos",
        "Mensajes del chat: la demostración no los guarda después de responder; la conversación vive en tu navegador y se borra al cerrar la ventana. Anthropic puede conservarlos por un periodo limitado conforme a sus propias políticas. Dirección IP para el límite de mensajes: hasta 2 horas. Registros técnicos de errores: hasta 7 días. Datos de la llamada agendada: hasta que nos pidas eliminarlos.",
      ],
      [
        "Quién más los procesa",
        "Proveedores que actúan por cuenta de CushLabs como encargados: Anthropic, PBC (Estados Unidos), que genera las respuestas del chat; Cloudflare, Inc. (Estados Unidos), que aloja la demostración, el límite de mensajes, los registros técnicos y la base de datos de citas; Functional Software, Inc. (Sentry, Estados Unidos), que recibe reportes técnicos de error sin tu IP ni tus mensajes; y, solo si agendas la llamada, Google LLC (Estados Unidos), que crea el evento en el calendario con su enlace de videollamada, Sendinblue SAS (Brevo, Francia), que envía los correos de confirmación, y Meta Platforms, Inc. (WhatsApp), por donde CushLabs recibe un resumen diario con el nombre de quienes agendaron. Algunos de estos proveedores están fuera de México. No vendemos tus datos ni los transferimos a terceros para sus propios fines.",
      ],
      [
        "Tus derechos ARCO",
        "Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), puedes ejercer tus derechos de Acceso, Rectificación, Cancelación y Oposición (derechos ARCO), así como revocar tu consentimiento o limitar el uso de tus datos. Escribe a privacy@cushlabs.ai con tu nombre, el correo con el que agendaste (si aplica) y lo que solicitas. Te respondemos en un plazo máximo de 20 días hábiles.",
      ],
      ["Edad", "La demostración está dirigida a personas mayores de 18 años."],
      [
        "Cambios a este aviso",
        "Si cambiamos este aviso, actualizamos la fecha de entrada en vigor en esta página.",
      ],
    ],
    otherLink: { href: "/privacy", label: "Read in English" },
    back: "Volver al chat",
  },
  en: {
    lang: "en",
    title: "Privacy notice · Camila demo",
    updated: `Effective date: ${PRIVACY_EFFECTIVE.en}`,
    intro:
      "This notice covers only the Camila demo, the virtual assistant for Lumière Medspa. Lumière Medspa is a fictional business: it does not exist, provides no services and does not receive your data.",
    sections: [
      [
        "Who is responsible for your data",
        "The data controller is Robert Cushman, operating CushLabs AI Services, based in Guadalajara, Jalisco, Mexico. Contact: privacy@cushlabs.ai.",
      ],
      [
        "What we collect",
        "The messages you type in the chat. Your IP address, to cap messages per hour and prevent abuse. If you book the call: your name, email address, the date and time you choose, and what you tell us you're interested in. If you share details so someone can contact you, the demo uses them only to show you a sample alert and does not save or send them.",
      ],
      [
        "Please don't share health information",
        "The demo does not ask for medical information. Please don't type health details in the chat. If you do, they are processed only to generate that reply.",
      ],
      [
        "Why we use it",
        "Necessary purposes: answering your questions in the chat, scheduling the 30-minute call you request with CushLabs, sending you that call's confirmation and reminders, and protecting the service from abuse. We do not use your data for secondary purposes such as advertising or promotions.",
      ],
      [
        "How long we keep it",
        "Chat messages: the demo does not keep them after replying; the conversation lives in your browser and is cleared when you close the window. Anthropic may keep them for a limited period under its own policies. IP address for the message cap: up to 2 hours. Technical error logs: up to 7 days. Booked call details: until you ask us to delete them.",
      ],
      [
        "Who else processes it",
        "Providers acting on CushLabs' behalf as processors: Anthropic, PBC (United States), which generates the chat replies; Cloudflare, Inc. (United States), which hosts the demo, the message cap, technical logs and the bookings database; Functional Software, Inc. (Sentry, United States), which receives technical error reports without your IP or messages; and, only if you book the call, Google LLC (United States), which creates the calendar event and its video link, Sendinblue SAS (Brevo, France), which sends the confirmation emails, and Meta Platforms, Inc. (WhatsApp), through which CushLabs receives a daily summary with the names of people who booked. Some of these providers are outside Mexico. We do not sell your data or transfer it to third parties for their own purposes.",
      ],
      [
        "Your ARCO rights",
        "Under Mexico's Federal Law on the Protection of Personal Data Held by Private Parties (LFPDPPP), you can exercise your rights of Access, Rectification, Cancellation and Opposition (ARCO rights), and revoke your consent or limit how your data is used. Email privacy@cushlabs.ai with your name, the email you booked with (if any) and your request. We reply within 20 business days at most.",
      ],
      ["Age", "The demo is intended for people 18 and over."],
      [
        "Changes to this notice",
        "If we change this notice, we update the effective date on this page.",
      ],
    ],
    otherLink: { href: "/privacidad", label: "Leer en español" },
    back: "Back to the chat",
  },
};

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Plain text of the notice, for tests and audits. */
export function privacyText(lang) {
  const c = CONTENT[lang === "es" ? "es" : "en"];
  return [c.title, c.updated, c.intro, ...c.sections.flat(), c.back].join("\n");
}

export function privacyHTML(lang) {
  const L = lang === "es" ? "es" : "en";
  const c = CONTENT[L];
  const sections = c.sections
    .map(([h, p]) => `<h2>${esc(h)}</h2>\n<p>${esc(p)}</p>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex" />
<title>${esc(c.title)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; max-width: 680px; margin: 0 auto; padding: 24px 18px 48px; line-height: 1.6; font-size: 15px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 16px; margin: 22px 0 4px; }
  p { margin: 0; }
  .meta { color: #6b7280; font-size: 13px; margin-bottom: 16px; }
  nav { display: flex; gap: 16px; margin-bottom: 18px; font-size: 14px; }
  a { color: #c2410c; }
</style>
</head>
<body>
<nav><a href="/?lang=${L}">${esc(c.back)}</a><a href="${c.otherLink.href}">${esc(c.otherLink.label)}</a></nav>
<h1>${esc(c.title)}</h1>
<p class="meta">${esc(c.updated)}</p>
<p>${esc(c.intro)}</p>
${sections}
</body>
</html>`;
}
