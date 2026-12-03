/**
 * Camila — Lumière Medspa Demo Chat Worker (CushLabs)
 *
 * A bilingual (EN default / es-MX) web chat assistant for the FICTITIOUS
 * "Lumière Medspa" demo, with REAL in-chat booking via Claude tool-use.
 *
 * Based on workers/demo-chat.js (structure/plumbing) but adds a Claude
 * tool-execution loop that calls the existing cushlabs-booking Worker.
 *
 * Knowledge and behavior live in two modules, not in this file:
 *   workers/lib/lumiere-knowledge.js  hard facts (prices, hours, policies)
 *   workers/lib/camila-prompt.js      behavior rules + the rendered facts
 *   workers/lib/camila-privacy.js     the aviso de privacidad
 * Behavior is covered by scripts/camila-golden-set.mjs (live model) and
 * tests/camila-demo.test.ts (data, routes, tool plumbing).
 *
 * Endpoints:
 *   GET  /            → serves the self-contained chat UI
 *   GET  /privacidad  → aviso de privacidad (es-MX)
 *   GET  /privacy     → privacy notice (English)
 *   POST /chat        → { messages, lang, test? } → { response, trace? }
 *   OPTIONS *         → CORS preflight
 *
 * `test: true` swaps the two booking tools for fakes and returns the tool
 * trace, so the golden set can walk the booking path without creating a real
 * calendar event. It needs no secret: it only ever makes the caller's own
 * conversation do less, and the rate limit applies exactly as normal.
 *
 * Required secret (set via `wrangler secret put`):
 *   ANTHROPIC_API_KEY
 *
 * Vars (set in wrangler-camila-demo.toml or the Cloudflare dashboard):
 *   BOOKING_API_URL   base URL of the cushlabs-booking Worker
 *   ALLOWED_ORIGINS   comma-separated allow list (supports *.suffix and
 *                     http://localhost:* wildcard port)
 *   SENTRY_DSN        (optional) publishable Sentry DSN for error capture
 *
 * Model: claude-sonnet-5-5, adaptive thinking at effort "low" (the
 * recommended chat setting), server-side refusal fallback enabled.
 */

/* ─── Rate limiting ─── */

// Distributed, edge-enforced. The previous in-memory Map limiter did not work:
// it lived in a single V8 isolate, so it never bounded traffic across
// Cloudflare's isolates and left ANTHROPIC_API_KEY effectively unprotected.
// See workers/lib/rate-limit.js.
import { enforceRateLimit, rateLimitMessage } from "./lib/rate-limit.js";
import { buildSystemBlocks, PRIVACY_PATHS } from "./lib/camila-prompt.js";
import { privacyHTML } from "./lib/camila-privacy.js";

/* ─── CORS ─── */

function getAllowedOrigins(env) {
  const raw =
    env.ALLOWED_ORIGINS ||
    "https://www.cushlabs.ai,https://cushlabs.ai,*.vercel.app,http://localhost:*";
  return raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

function isOriginAllowed(origin, allowed) {
  if (!origin) return false;
  for (const pattern of allowed) {
    if (pattern === origin) return true;
    // Suffix wildcard: "*.vercel.app" → any https subdomain of vercel.app
    if (pattern.startsWith("*.")) {
      const suffix = pattern.slice(1); // ".vercel.app"
      if (origin.startsWith("https://") && origin.endsWith(suffix)) return true;
    }
    // localhost wildcard port: "http://localhost:*" → any port
    if (pattern.endsWith(":*")) {
      const prefix = pattern.slice(0, -1); // "http://localhost:"
      if (origin.startsWith(prefix)) return true;
    }
  }
  return false;
}

function getCORSHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = getAllowedOrigins(env);
  const ok = isOriginAllowed(origin, allowed);
  return {
    "Access-Control-Allow-Origin": ok ? origin : allowed[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
  };
}

/* ─── Date helper (America/Mexico_City) ─── */

function todayInMexicoCity() {
  // en-CA renders YYYY-MM-DD, matching the booking API's date format.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/* ─── Tool definitions ─── */

export const TOOLS = [
  {
    name: "get_available_slots",
    description:
      "Get open times for the real 30-minute CushLabs video call that this demo books (not a medspa appointment). Returns times as 'HH:MM' strings, America/Mexico_City. Sundays are closed and same-day times need notice, so some dates return none. Only call this after telling the visitor that booking here schedules a call with CushLabs, not a medspa appointment.",
    input_schema: {
      type: "object",
      properties: {
        date: {
          type: "string",
          description: "The date to check, in YYYY-MM-DD format.",
        },
      },
      required: ["date"],
    },
  },
  {
    name: "create_booking",
    description:
      "Book the real 30-minute CushLabs video call about getting an assistant like Camila. Creates a real calendar event and sends a confirmation email with the video link. Only call this after the visitor was told it is a CushLabs call (not a medspa appointment), chose one of the times returned by get_available_slots, saw the privacy notice link, and gave their name and email.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "The visitor's full name." },
        email: { type: "string", description: "The visitor's email address." },
        date: { type: "string", description: "Chosen date, YYYY-MM-DD." },
        time: { type: "string", description: "Chosen time, HH:MM." },
        notes: {
          type: "string",
          description: "What the visitor is interested in, in a few words.",
        },
      },
      required: ["name", "email", "date", "time"],
    },
  },
  {
    name: "capture_lead",
    description:
      "Note a visitor's details when they are interested but not ready to book, ask for a person, or complain. In this demo NOTHING is saved or sent: the result returns the alert text a real clinic owner would receive on WhatsApp, for you to show the visitor. Only call this after the visitor agreed, saw the privacy notice link, and gave a name and a phone number or email.",
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "The visitor's name." },
        contact: {
          type: "string",
          description: "A phone number or email address the visitor gave.",
        },
        interest: {
          type: "string",
          description:
            "What they want, in a few words (a service, a question, or the complaint).",
        },
        kind: {
          type: "string",
          enum: ["lead", "handoff", "complaint"],
          description:
            "lead = interested, not ready to book; handoff = asked for a person; complaint = unhappy.",
        },
      },
      required: ["name", "contact", "interest", "kind"],
    },
  },
];

/* ─── Tool execution ─── */

// Call the cushlabs-booking Worker. MUST prefer the Service Binding (env.BOOKING):
// a Worker cannot fetch another same-account Worker via its public workers.dev
// URL — Cloudflare returns error 1042. The binding routes worker-to-worker
// directly. Falls back to a plain fetch only for local dev without the binding.
function bookingFetch(env, pathAndQuery, init) {
  if (env.BOOKING && typeof env.BOOKING.fetch === "function") {
    return env.BOOKING.fetch(`https://booking${pathAndQuery}`, init);
  }
  return fetch(`${env.BOOKING_API_URL}${pathAndQuery}`, init);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Fixed fake schedule for test mode. */
const TEST_SLOTS = ["10:00", "11:30", "16:00", "17:30"];

async function execGetAvailableSlots(env, input, lang, test) {
  const date = String(input.date || "").trim();
  if (!DATE_RE.test(date)) {
    return { error: "date must be YYYY-MM-DD" };
  }
  if (test) return { slots: TEST_SLOTS, test: true };
  const res = await bookingFetch(
    env,
    `/slots/${encodeURIComponent(date)}?lang=${lang}`,
  );
  if (!res.ok) {
    throw new Error(`slots ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return { slots: Array.isArray(data.slots) ? data.slots : [] };
}

async function execCreateBooking(env, input, lang, test) {
  const name = String(input.name || "").trim();
  const email = String(input.email || "").trim();
  const date = String(input.date || "").trim();
  const time = String(input.time || "").trim();
  // Validate before anything reaches the real calendar. The model gets a
  // plain error back and asks the visitor again.
  if (
    !name ||
    !EMAIL_RE.test(email) ||
    !DATE_RE.test(date) ||
    !TIME_RE.test(time)
  ) {
    return {
      error:
        "Missing or invalid details. Ask the visitor for their full name, a valid email, and one of the offered times.",
    };
  }
  if (test) return { booked: true, test: true, eventId: "test-event" };
  const res = await bookingFetch(env, `/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      date,
      time,
      lang,
      notes: String(input.notes || "").slice(0, 300),
      // Camila is the Lumière Medspa demo persona. The booking is a real
      // CushLabs AI strategy consultation, so the title keeps that framing —
      // this tag only records that the prospect came in through the demo.
      source: "Lumière Demo",
    }),
  });
  if (!res.ok) {
    throw new Error(`book ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return { booked: true, eventId: data.eventId };
}

/**
 * Demo lead capture. Deliberately saves and sends NOTHING: the leads are for a
 * fictional clinic, so there is no one to send them to, and storing a
 * visitor's contact details with no purpose would be processing the privacy
 * notice could not justify. It returns the WhatsApp alert a real owner would
 * get, so the visitor sees exactly what the product does.
 *
 * Wiring this to a real alert is the "WhatsApp demo swap" decision recorded in
 * docs/SESSION_LOG.md — not a code change to make casually: it would buzz a
 * real phone from a public page.
 */
export function execCaptureLead(input, lang) {
  const clip = (s, n) =>
    String(s || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, n);
  const name = clip(input.name, 80);
  const contact = clip(input.contact, 80);
  const interest = clip(input.interest, 160);
  const kind = ["lead", "handoff", "complaint"].includes(input.kind)
    ? input.kind
    : "lead";
  if (!name || !contact || !interest) {
    return {
      error:
        "Ask for the visitor's name, a phone number or email, and what they need.",
    };
  }
  const es = lang === "es";
  const head = {
    lead: es
      ? "Nuevo prospecto desde el chat de Lumière"
      : "New lead from the Lumière chat",
    handoff: es
      ? "Una persona pide hablar con alguien del equipo"
      : "Someone asked to talk to a person",
    complaint: es
      ? "Queja recibida en el chat de Lumière"
      : "Complaint received in the Lumière chat",
  }[kind];
  const alert = es
    ? `${head}: ${name}, ${contact}. Interés: ${interest}.`
    : `${head}: ${name}, ${contact}. Interested in: ${interest}.`;
  return {
    saved: false,
    sent: false,
    demo: true,
    owner_whatsapp_alert_preview: alert,
    note: "Demo: nothing was saved or sent. Tell the visitor that, and show the preview as the WhatsApp alert a real clinic owner would receive.",
  };
}

async function runTool(env, name, input, lang, test) {
  if (name === "get_available_slots")
    return execGetAvailableSlots(env, input, lang, test);
  if (name === "create_booking")
    return execCreateBooking(env, input, lang, test);
  if (name === "capture_lead") return execCaptureLead(input, lang);
  return { error: `unknown tool: ${name}` };
}

/* ─── Anthropic API call with tool-execution loop ─── */

// Claude Sonnet 5.5. Thinking cannot be disabled on this model ({type:
// "disabled"} is a 400), so it runs adaptive thinking at effort "low": the
// model skips thinking on most simple chat turns. Thinking tokens count toward
// max_tokens, so max_tokens is sized above the ~80-word reply target.
const MODEL = "claude-sonnet-5-5";
const EFFORT = "low";
const MAX_OUTPUT_TOKENS = 2048;
const MAX_TOOL_ITERATIONS = 4;

// Input caps. The rate limiter bounds how MANY requests arrive; these bound
// how BIG each one is. Without them one request could fill the context window
// with pasted text and cost ~100x a normal turn (cushlabs#417).
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_CHARS = 6000;
const MAX_HISTORY_MESSAGES = 12;

function extractText(data) {
  return (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
}

async function anthropicRequest(system, messages, env) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      // Server-side fallback: a "cyber" or "frontier_llm" decline is re-run on
      // the fallback model inside the same call instead of failing the turn.
      "anthropic-beta": "server-side-fallback-2026-07-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_OUTPUT_TOKENS,
      output_config: { effort: EFFORT },
      fallbacks: "default",
      // system[0] (behavior + facts) carries cache_control, so tools and the
      // static prompt are cached; system[1] (date + promotions) is not.
      system,
      tools: TOOLS,
      messages,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${body}`);
  }
  return res.json();
}

/**
 * @returns {Promise<{ text: string, trace: Array<{tool: string, input: object, result: object}> }>}
 */
export async function callClaude(
  messages,
  lang,
  env,
  { origin, test = false } = {},
) {
  const system = buildSystemBlocks(lang, todayInMexicoCity(), origin);
  const trace = [];

  // Seed the working conversation from the client's plain-text history.
  const convo = messages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content ?? ""),
  }));

  for (let i = 0; i < MAX_TOOL_ITERATIONS; i++) {
    const data = await anthropicRequest(system, convo, env);

    // A decline is HTTP 200 with stop_reason "refusal" (after any fallback
    // also declined). Never show the user an empty bubble.
    if (data.stop_reason === "refusal") {
      console.warn(
        "camila-demo: refusal",
        data.stop_details?.category ?? "uncategorized",
      );
      return {
        text:
          lang === "es"
            ? "Disculpa, no puedo ayudarte con eso. ¿Te ayudo con nuestros tratamientos, precios o con una cita?"
            : "Sorry, I can't help with that. Can I help with our treatments, prices or booking?",
        trace,
      };
    }

    if (data.stop_reason !== "tool_use") {
      const text = extractText(data);
      if (text) return { text, trace };
      break; // empty reply (e.g. max_tokens spent on thinking) → safety valve
    }

    // Preserve the assistant's turn verbatim, thinking blocks included: the
    // conversation must stay append-only within the tool loop.
    convo.push({ role: "assistant", content: data.content });

    const toolResults = [];
    for (const block of data.content) {
      if (block.type !== "tool_use") continue;
      try {
        const result = await runTool(
          env,
          block.name,
          block.input || {},
          lang,
          test,
        );
        trace.push({ tool: block.name, input: block.input || {}, result });
        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: JSON.stringify(result),
        });
      } catch (err) {
        console.error(
          `[ALERT] camila-demo tool "${block.name}" failed:`,
          err.message,
        );
        trace.push({
          tool: block.name,
          input: block.input || {},
          result: { error: "unreachable" },
        });
        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: JSON.stringify({
            error:
              "The scheduler could not be reached just now. Ask the user to try again in a moment.",
          }),
          is_error: true,
        });
      }
    }

    convo.push({ role: "user", content: toolResults });
  }

  // Safety valve: too many tool rounds without a final answer.
  return {
    text:
      lang === "es"
        ? "Disculpa, tuve un problema al completar eso. ¿Podrías intentarlo de nuevo en un momento?"
        : "Sorry, I ran into a problem finishing that. Could you try again in a moment?",
    trace,
  };
}
/* ─── Chat UI HTML ─── */

const CHAT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>Camila · Lumière Medspa</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --orange: #FF6A3D;
    --orange-dim: rgba(255,106,61,0.12);
    --bg: #ffffff;
    --surface: #f5f5f5;
    --border: #e5e7eb;
    --text: #111111;
    --muted: #6b7280;
    --bot-bg: #f3f4f6;
    --user-bg: #FF6A3D;
    --user-text: #ffffff;
    --header-bg: #FF6A3D;
  }

  html, body {
    height: 100%;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--bg);
    color: var(--text);
    overflow: hidden;
  }

  .chat-wrap {
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-height: 100vh;
  }

  /* Header */
  .chat-header {
    background: var(--header-bg);
    color: #fff;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }
  .chat-header-icon {
    width: 36px;
    height: 36px;
    background: rgba(255,255,255,0.2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .chat-header-icon svg { width: 18px; height: 18px; }
  .chat-header-name { font-weight: 700; font-size: 15px; line-height: 1.2; display: flex; align-items: center; gap: 6px; }
  .demo-tag {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    background: rgba(255,255,255,0.25);
    padding: 2px 6px;
    border-radius: 6px;
  }
  .chat-header-status { font-size: 12px; opacity: 0.9; display: flex; align-items: center; gap: 5px; }
  .status-dot { width: 7px; height: 7px; background: #4ade80; border-radius: 50%; flex-shrink: 0; }
  .lang-toggle {
    margin-left: auto;
    font-size: 11px;
    background: rgba(255,255,255,0.2);
    border: none;
    color: #fff;
    padding: 4px 8px;
    border-radius: 12px;
    cursor: pointer;
    font-weight: 600;
  }
  .lang-toggle:hover { background: rgba(255,255,255,0.3); }

  /* Messages */
  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 16px 14px 8px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    scroll-behavior: smooth;
  }
  .chat-messages::-webkit-scrollbar { width: 4px; }
  .chat-messages::-webkit-scrollbar-track { background: transparent; }
  .chat-messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  .msg-row { display: flex; align-items: flex-end; gap: 8px; animation: msgIn 0.2s ease-out; }
  .msg-row.user { flex-direction: row-reverse; }
  @keyframes msgIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .msg-avatar {
    width: 28px;
    height: 28px;
    background: var(--orange-dim);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--orange);
  }
  .msg-avatar svg { width: 14px; height: 14px; }
  .msg-row.user .msg-avatar { display: none; }

  .msg-bubble {
    max-width: 78%;
    padding: 9px 13px;
    border-radius: 16px;
    font-size: 14px;
    line-height: 1.5;
    white-space: pre-wrap;
  }
  .msg-row.bot .msg-bubble {
    background: var(--bot-bg);
    color: var(--text);
    border-bottom-left-radius: 4px;
  }
  .msg-row.user .msg-bubble {
    background: var(--user-bg);
    color: var(--user-text);
    border-bottom-right-radius: 4px;
  }

  /* Typing indicator */
  .typing-bubble {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 10px 14px;
    background: var(--bot-bg);
    border-radius: 16px;
    border-bottom-left-radius: 4px;
    width: fit-content;
  }
  .typing-dot {
    width: 7px;
    height: 7px;
    background: var(--muted);
    border-radius: 50%;
    animation: dotBounce 1.1s ease-in-out infinite;
  }
  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }
  @keyframes dotBounce {
    0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
    40% { transform: translateY(-5px); opacity: 1; }
  }

  /* Quick replies */
  .quick-replies {
    padding: 0 14px 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
  }
  .qr-chip {
    background: #fff;
    border: 1.5px solid var(--border);
    color: var(--text);
    font-size: 13px;
    padding: 6px 12px;
    border-radius: 20px;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
    font-family: inherit;
  }
  .qr-chip:hover { border-color: var(--orange); color: var(--orange); }

  /* Input */
  .chat-input-row {
    padding: 10px 14px 14px;
    display: flex;
    align-items: flex-end;
    gap: 8px;
    border-top: 1px solid var(--border);
    background: var(--bg);
    flex-shrink: 0;
  }
  .chat-textarea {
    flex: 1;
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 22px;
    padding: 10px 16px;
    font-size: 14px;
    font-family: inherit;
    resize: none;
    outline: none;
    max-height: 120px;
    line-height: 1.5;
    color: var(--text);
    transition: border-color 0.15s;
  }
  .chat-textarea:focus { border-color: var(--orange); }
  .chat-textarea::placeholder { color: var(--muted); }
  .send-btn {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--orange);
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: opacity 0.15s;
  }
  .send-btn:hover:not(:disabled) { opacity: 0.85; }
  .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .send-btn svg { width: 16px; height: 16px; }

  /* Footer: demo disclosure + privacy notice, visible before any data is typed */
  .chat-footer {
    padding: 0 14px 10px;
    font-size: 11px;
    color: var(--muted);
    text-align: center;
    flex-shrink: 0;
  }
  .chat-footer a, .msg-bubble a { color: inherit; text-decoration: underline; }
  .msg-row.bot .msg-bubble a { color: #c2410c; word-break: break-all; }
  .chat-input-row { padding-bottom: 8px; }
</style>
</head>
<body>
<div class="chat-wrap">

  <!-- Header -->
  <div class="chat-header">
    <div class="chat-header-icon">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
          d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
      </svg>
    </div>
    <div>
      <div class="chat-header-name">
        <span id="hdr-name">Camila · Lumière Medspa</span>
        <span class="demo-tag">Demo</span>
      </div>
      <div class="chat-header-status">
        <div class="status-dot"></div>
        <span id="hdr-status">Online</span>
      </div>
    </div>
    <button class="lang-toggle" id="lang-toggle" title="Switch language">ES</button>
  </div>

  <!-- Messages -->
  <div class="chat-messages" id="messages"></div>

  <!-- Quick replies (shown only before first user message) -->
  <div class="quick-replies" id="quick-replies"></div>

  <!-- Input -->
  <div class="chat-input-row">
    <textarea
      id="input"
      class="chat-textarea"
      rows="1"
      maxlength="1000"
      placeholder="Type a message..."
      autocomplete="off"
      spellcheck="false"
    ></textarea>
    <button class="send-btn" id="send-btn" disabled>
      <svg fill="currentColor" viewBox="0 0 24 24">
        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
      </svg>
    </button>
  </div>
  <div class="chat-footer"><span id="footer-text">CushLabs demo · Lumière is fictional · </span><a id="privacy-link" href="/privacy" target="_blank" rel="noopener">Privacy notice</a></div>

</div>

<script>
(function() {
  const params = new URLSearchParams(location.search);
  let lang = params.get('lang') === 'es' ? 'es' : 'en';

  const strings = {
    en: {
      welcome: "Hi, I'm Camila, the AI front desk for Lumière Medspa. Lumière is a fictional clinic CushLabs built to show what an assistant like me can do.\\n\\nAsk me about treatments, prices, packages or hours.",
      placeholder: "Type a message...",
      status: "Online",
      toggleLabel: "ES",
      footer: "CushLabs demo · Lumière is fictional · ",
      privacyLabel: "Privacy notice",
      privacyHref: "/privacy",
      chips: [
        "How much is Botox?",
        "Laser hair removal prices",
        "Do you have packages?",
        "Cambiar a Español"
      ],
    },
    es: {
      welcome: "Hola, soy Camila, la recepción virtual de Lumière Medspa. Lumière es una clínica ficticia que CushLabs creó para mostrar lo que puede hacer una asistente como yo.\\n\\nPregúntame por tratamientos, precios, paquetes u horarios.",
      placeholder: "Escribe un mensaje...",
      status: "En línea",
      toggleLabel: "EN",
      footer: "Demostración de CushLabs · Lumière es ficticia · ",
      privacyLabel: "Aviso de privacidad",
      privacyHref: "/privacidad",
      chips: [
        "¿Cuánto cuesta el bótox?",
        "Precios de depilación láser",
        "¿Tienen paquetes?",
        "Switch to English"
      ],
    }
  };

  const messagesEl = document.getElementById('messages');
  const inputEl = document.getElementById('input');
  const sendBtn = document.getElementById('send-btn');
  const quickRepliesEl = document.getElementById('quick-replies');
  const hdrStatus = document.getElementById('hdr-status');
  const langToggle = document.getElementById('lang-toggle');
  const footerText = document.getElementById('footer-text');
  const privacyLink = document.getElementById('privacy-link');

  let conversation = [];

  function applyLang() {
    const s = strings[lang];
    document.documentElement.lang = lang === 'es' ? 'es-MX' : 'en';
    inputEl.placeholder = s.placeholder;
    hdrStatus.textContent = s.status;
    langToggle.textContent = s.toggleLabel;
    footerText.textContent = s.footer;
    privacyLink.textContent = s.privacyLabel;
    privacyLink.href = s.privacyHref;
    renderChips(s.chips);
  }

  // Bot replies are plain text. Turn http(s) URLs into links, building DOM
  // nodes (never innerHTML) so a reply can't inject markup.
  const URL_RE = /https?:\\/\\/[^\\s<>"']+[^\\s<>"'.,;:!?)]/g;
  function fillWithLinks(el, text) {
    let last = 0;
    for (const m of text.matchAll(URL_RE)) {
      if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
      const a = document.createElement('a');
      a.href = m[0];
      a.textContent = m[0];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      el.appendChild(a);
      last = m.index + m[0].length;
    }
    if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
  }

  function renderChips(chips) {
    quickRepliesEl.innerHTML = '';
    chips.forEach(chip => {
      const btn = document.createElement('button');
      btn.className = 'qr-chip';
      btn.textContent = chip;
      btn.addEventListener('click', () => {
        hideChips();
        sendMessage(chip);
      });
      quickRepliesEl.appendChild(btn);
    });
  }

  function hideChips() {
    quickRepliesEl.style.display = 'none';
  }

  function addMessage(role, text) {
    const row = document.createElement('div');
    row.className = 'msg-row ' + role;

    if (role === 'bot') {
      const av = document.createElement('div');
      av.className = 'msg-avatar';
      av.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>';
      row.appendChild(av);
    }

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    if (role === 'bot') fillWithLinks(bubble, text);
    else bubble.textContent = text;
    row.appendChild(bubble);

    messagesEl.appendChild(row);
    scrollToBottom();
    return bubble;
  }

  function addTyping() {
    const row = document.createElement('div');
    row.className = 'msg-row bot';
    const av = document.createElement('div');
    av.className = 'msg-avatar';
    av.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>';
    row.appendChild(av);
    const bubble = document.createElement('div');
    bubble.className = 'typing-bubble';
    bubble.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    row.appendChild(bubble);
    messagesEl.appendChild(row);
    scrollToBottom();
    return row;
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function sendMessage(text) {
    if (!text.trim()) return;

    // Language-switch chips
    if (text.includes('Cambiar a Español')) {
      switchLang('es');
      return;
    }
    if (text.includes('Switch to English')) {
      switchLang('en');
      return;
    }

    hideChips();
    addMessage('user', text);
    conversation.push({ role: 'user', content: text });

    sendBtn.disabled = true;
    inputEl.disabled = true;
    const typingEl = addTyping();

    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation, lang }),
      });

      typingEl.remove();

      if (!res.ok) {
        // Drop the failed turn so one rejected message can't break every
        // later request, and show the server's message when it sent one.
        conversation.pop();
        let serverMsg = '';
        try { serverMsg = (await res.json()).error || ''; } catch (e) {}
        addMessage('bot', serverMsg || (lang === 'es'
          ? 'Hubo un error al responder. Por favor, intenta de nuevo.'
          : 'Something went wrong. Please try again.'));
        return;
      }

      const data = await res.json();
      addMessage('bot', data.response);
      conversation.push({ role: 'assistant', content: data.response });
    } catch (err) {
      typingEl.remove();
      addMessage('bot', lang === 'es'
        ? 'Error de conexión. Por favor, intenta de nuevo.'
        : 'Connection error. Please try again.');
    } finally {
      sendBtn.disabled = false;
      inputEl.disabled = false;
      inputEl.focus();
    }
  }

  function switchLang(next) {
    lang = next;
    conversation = [];
    messagesEl.innerHTML = '';
    quickRepliesEl.style.display = '';
    applyLang();
    showWelcome();
  }

  function showWelcome() {
    const s = strings[lang];
    applyLang();
    setTimeout(() => {
      const typingEl = addTyping();
      setTimeout(() => {
        typingEl.remove();
        addMessage('bot', s.welcome.replace(/\\\\n/g, '\\n'));
      }, 800);
    }, 300);
  }

  // Input handlers
  inputEl.addEventListener('input', () => {
    sendBtn.disabled = !inputEl.value.trim();
    inputEl.style.height = 'auto';
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  });
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = inputEl.value.trim();
      if (text) {
        inputEl.value = '';
        inputEl.style.height = 'auto';
        sendBtn.disabled = true;
        sendMessage(text);
      }
    }
  });
  sendBtn.addEventListener('click', () => {
    const text = inputEl.value.trim();
    if (text) {
      inputEl.value = '';
      inputEl.style.height = 'auto';
      sendBtn.disabled = true;
      sendMessage(text);
    }
  });
  langToggle.addEventListener('click', () => {
    switchLang(lang === 'en' ? 'es' : 'en');
  });

  // Init
  applyLang();
  showWelcome();
})();
</script>
</body>
</html>`;

/* ─── Error reporting (dependency-free Sentry capture) ─── */

/**
 * Push an error to Sentry via its HTTP ingest endpoint. No-ops unless
 * env.SENTRY_DSN is set. The try/catch swallow is intentional: telemetry
 * must never break the user-facing response. Not a data pipeline — do not flag.
 */
async function reportToSentry(env, err, context) {
  const dsn = env.SENTRY_DSN;
  if (!dsn) return;
  try {
    const m = dsn.match(/^https:\/\/([^@]+)@([^/]+)\/(.+)$/);
    if (!m) return;
    const [, publicKey, host, projectId] = m;
    await fetch(
      `https://${host}/api/${projectId}/store/?sentry_key=${publicKey}&sentry_version=7`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "javascript",
          level: "error",
          logger: "cushlabs-camila-demo",
          message: `camila-demo: ${err.message}`,
          tags: { worker: "cushlabs-camila-demo" },
          extra: context,
        }),
      },
    );
  } catch {
    // Telemetry failure must not affect the response — intentionally ignored.
  }
}

/* ─── Handler ─── */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = getCORSHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Privacy notice (aviso de privacidad), linked from the chat footer and by
    // Camila before she asks for a name or contact.
    if (
      request.method === "GET" &&
      (url.pathname === PRIVACY_PATHS.es || url.pathname === PRIVACY_PATHS.en)
    ) {
      const lang = url.pathname === PRIVACY_PATHS.es ? "es" : "en";
      return new Response(privacyHTML(lang), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }

    // Serve chat UI
    if (request.method === "GET" && url.pathname === "/") {
      return new Response(CHAT_HTML, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Frame-Options": "ALLOWALL",
          "Cache-Control": "no-store",
        },
      });
    }

    // Chat API
    if (request.method === "POST" && url.pathname === "/chat") {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";

      const rate = await enforceRateLimit(env, ip);
      if (!rate.allowed) {
        return new Response(
          JSON.stringify({ error: rateLimitMessage(rate.scope) }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": "60",
              ...corsHeaders,
            },
          },
        );
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return new Response(JSON.stringify({ error: "Invalid JSON" }), {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const { messages = [], lang = "en" } = body;

      if (!Array.isArray(messages) || messages.length === 0) {
        return new Response(
          JSON.stringify({ error: "messages array required" }),
          {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          },
        );
      }

      // Limit conversation history to the last N messages, then reject any
      // message that is not plain text of a sane size (cushlabs#417).
      let trimmed = messages.slice(-MAX_HISTORY_MESSAGES);
      const invalid = trimmed.some(
        (m) =>
          !m ||
          (m.role !== "user" && m.role !== "assistant") ||
          typeof m.content !== "string" ||
          m.content.length > MAX_MESSAGE_CHARS,
      );
      // Over the total budget: drop the oldest turns rather than failing a
      // normal long conversation. Then make sure history starts with a user turn.
      let totalChars = trimmed.reduce(
        (n, m) => n + (typeof m?.content === "string" ? m.content.length : 0),
        0,
      );
      while (!invalid && totalChars > MAX_HISTORY_CHARS && trimmed.length > 1) {
        totalChars -= trimmed[0].content.length;
        trimmed = trimmed.slice(1);
      }
      while (trimmed.length > 0 && trimmed[0]?.role === "assistant") {
        trimmed = trimmed.slice(1);
      }
      if (invalid || trimmed.length === 0) {
        return new Response(
          JSON.stringify({
            error:
              lang === "es"
                ? "Tu mensaje es demasiado largo. Por favor, acórtalo un poco."
                : "That message is too long. Please shorten it a bit.",
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          },
        );
      }
      const safeLang = lang === "es" ? "es" : "en";

      const test = body.test === true;

      let result;
      try {
        result = await callClaude(trimmed, safeLang, env, {
          origin: url.origin,
          test,
        });
      } catch (err) {
        console.error("[ALERT] camila-demo request failed:", err.message);
        // No IP and no chat text: the privacy notice promises Sentry gets
        // neither (workers/lib/camila-privacy.js).
        await reportToSentry(env, err, { lang: safeLang });
        const errMsg =
          safeLang === "es"
            ? "No pude conectar con el asistente. Por favor, intenta de nuevo en un momento."
            : "I couldn't reach the assistant just now — try again in a moment.";
        return new Response(JSON.stringify({ error: errMsg }), {
          status: 502,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const payload = test
        ? { response: result.text, trace: result.trace }
        : { response: result.text };
      return new Response(JSON.stringify(payload), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
};
