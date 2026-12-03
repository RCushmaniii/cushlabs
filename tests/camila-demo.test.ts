/**
 * Camila (Lumière Medspa demo) — everything that can be checked without the
 * live model: the fact sheet's internal consistency, the Spanish audit, the
 * prompt's contract with the facts, the routes, and the tool plumbing with
 * Anthropic and the booking Worker mocked. Nothing here calls a real API or
 * touches the real calendar.
 *
 * Behavior against the real model is the golden set:
 * scripts/camila-golden-set.mjs (see the bot-launch-gate skill).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  CLINIC,
  CONSULTATIONS,
  SERVICES,
  PACKAGES,
  MEMBERSHIP,
  GIFT_CARDS,
  POLICIES,
  PROMOTIONS,
  FAQS,
  PACKAGE_TERMS,
  CATEGORY_LABELS,
  formatMXN,
  activePromotions,
  renderKnowledge,
  renderPromotions,
} from "../workers/lib/lumiere-knowledge.js";
import { buildSystemBlocks } from "../workers/lib/camila-prompt.js";
import { privacyHTML, privacyText } from "../workers/lib/camila-privacy.js";

/* ─── helpers ─── */

/** Every string under an `es` key, anywhere in the value. */
function spanishStrings(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => spanishStrings(v, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "es" && typeof v === "string") out.push(v);
      else spanishStrings(v, out);
    }
  }
  return out;
}

/** Same walk for `en`, to prove parity. */
function bilingualPairs(value: unknown, out: Array<[unknown, unknown]> = []) {
  if (Array.isArray(value)) value.forEach((v) => bilingualPairs(v, out));
  else if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    if ("en" in o || "es" in o) out.push([o.en, o.es]);
    for (const v of Object.values(o))
      if (v && typeof v === "object") bilingualPairs(v, out);
  }
  return out;
}

// spanish-es-mx skill audit list. Word boundaries keep "equivale" etc. clean.
const IBERIAN = [
  /\bvosotros\b/i,
  /\bvuestr/i,
  /\bhabéis\b/i,
  /\bsois\b/i,
  /\btenéis\b/i,
  /\bcoger\b/i,
  /\bmóvil\b/i,
  /\bordenador\b/i,
  /\baparcar\b/i,
  /\bgafas\b/i,
  /\bjersey\b/i,
  /\bzumo\b/i,
  /\btío\b/i,
  /\bvale\b/i,
  /\bcoche\b/i,
  /\bconducir\b/i,
  /\bpatata\b/i,
  /\bascensor\b/i,
  /echar un vistazo/i,
];
// es-mx-register: customer copy never assumes the reader's gender.
// "Te doy la bienvenida" is the approved neutral form, so "la bienvenida" passes.
const GENDERED = [
  /(?<!\bla\s)\bbienvenid[oa]s?\b/i,
  /\binteresad[oa]s?\b/i,
  /\bestimad[oa]s?\b/i,
];

function auditSpanish(texts: string[]) {
  const hits: string[] = [];
  for (const t of texts) {
    for (const re of [...IBERIAN, ...GENDERED]) {
      const m = t.match(re);
      if (m) hits.push(`${m[0]} in: ${t.slice(0, 80)}`);
    }
  }
  return hits;
}

const ALL_DATA = {
  CLINIC,
  CONSULTATIONS,
  SERVICES,
  PACKAGES,
  MEMBERSHIP,
  GIFT_CARDS,
  POLICIES,
  PROMOTIONS,
  FAQS,
  PACKAGE_TERMS,
  CATEGORY_LABELS,
};

/* ─── the fact sheet ─── */

describe("Lumière fact sheet", () => {
  it("has every customer-facing string in both languages", () => {
    const pairs = bilingualPairs(ALL_DATA);
    expect(pairs.length).toBeGreaterThan(50);
    for (const [en, es] of pairs) {
      expect(
        typeof en === "string" && en.length > 0,
        `missing en beside es: ${String(es)}`,
      ).toBe(true);
      expect(
        typeof es === "string" && es.length > 0,
        `missing es beside en: ${String(en)}`,
      ).toBe(true);
    }
  });

  it("formats money as whole MXN with thousands separators", () => {
    expect(formatMXN(3200)).toBe("$3,200 MXN");
    expect(formatMXN(650)).toBe("$650 MXN");
    expect(formatMXN(12000)).toBe("$12,000 MXN");
  });

  it("gives every service a desde price, a reason it changes, prep and aftercare", () => {
    expect(SERVICES.length).toBeGreaterThanOrEqual(6);
    for (const s of SERVICES) {
      expect(s.prices.length, s.id).toBeGreaterThan(0);
      for (const p of s.prices)
        expect(Number.isInteger(p.amount) && p.amount > 0, s.id).toBe(true);
      expect(s.price_factors.en, s.id).toBeTruthy();
      expect(s.prep.en && s.aftercare.en, s.id).toBeTruthy();
      expect(s.duration_min, s.id).toBeGreaterThan(0);
      if (s.consultation_required) {
        expect(
          CONSULTATIONS.some((c) => c.id === s.consultation_required),
          s.id,
        ).toBe(true);
      }
    }
  });

  it("makes every injectable require a medical consultation and says the physician sets the price", () => {
    const injectables = SERVICES.filter((s) => s.category === "injectables");
    expect(injectables.length).toBeGreaterThan(0);
    for (const s of injectables) {
      expect(s.consultation_required).toBe("medical-consultation");
      expect(s.price_factors.en).toMatch(/physician sets the final price/);
      expect(s.price_factors.es).toMatch(
        /médico con cédula define el precio final/,
      );
      expect(s.min_age).toBe(18);
    }
  });

  it("computes package savings exactly (the model never does this math)", () => {
    for (const p of PACKAGES) {
      const svc = SERVICES.find((s) => s.id === p.service)!;
      expect(svc, p.id).toBeTruthy();
      const singles = svc.prices.map((x) => x.amount * p.sessions);
      expect(
        singles,
        `${p.id}: regular must equal sessions x a single-session price`,
      ).toContain(p.regular);
      expect(p.savings, p.id).toBe(p.regular - p.price);
      expect(p.savings, p.id).toBeGreaterThan(0);
    }
    const facial = SERVICES.find((s) => s.id === "hydraglow-facial")!;
    expect(MEMBERSHIP.monthly_savings).toBe(
      facial.prices[0].amount - MEMBERSHIP.price_monthly,
    );
    expect(MEMBERSHIP.includes.en).toContain(
      formatMXN(MEMBERSHIP.monthly_savings),
    );
    expect(MEMBERSHIP.includes.es).toContain(
      formatMXN(MEMBERSHIP.monthly_savings),
    );
  });

  it("never promotes or discounts an injectable", () => {
    const injectableIds = SERVICES.filter(
      (s) => s.category === "injectables",
    ).map((s) => s.id);
    for (const p of PROMOTIONS) expect(injectableIds).not.toContain(p.service);
    expect(MEMBERSHIP.includes.en).toMatch(/does not apply to injectables/);
  });

  it("gives every promotion a real end date and quotes prices that match the facts", () => {
    for (const p of PROMOTIONS) {
      expect(p.ends).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.starts <= p.ends, p.id).toBe(true);
    }
    const dec = PROMOTIONS.find((p) => p.id === "december-glow")!;
    expect(dec.text.en).toContain(
      formatMXN(
        SERVICES.find((s) => s.id === "hydraglow-facial")!.prices[0].amount,
      ),
    );
    const laser = PROMOTIONS.find((p) => p.id === "winter-laser")!;
    expect(laser.text.en).toContain(
      formatMXN(PACKAGES.find((p) => p.id === "laser-6-small")!.price),
    );
  });

  it("only shows promotions active on the given day, and says so when there are none", () => {
    expect(activePromotions("2026-12-15").map((p) => p.id)).toEqual([
      "december-glow",
      "winter-laser",
    ]);
    expect(activePromotions("2027-01-15").map((p) => p.id)).toEqual([
      "winter-laser",
    ]);
    expect(activePromotions("2027-03-01")).toEqual([]);
    expect(renderPromotions("en", "2027-03-01")).toMatch(
      /none\. Do not offer or invent/,
    );
    expect(renderPromotions("es", "2027-03-01")).toMatch(
      /ninguna\. No ofrezcas ni inventes/,
    );
    expect(renderPromotions("en", "2027-01-15")).not.toContain("December Glow");
  });

  it("publishes no phone number (an invented one could reach a real person)", () => {
    const all = renderKnowledge("en") + renderKnowledge("es");
    expect(all).not.toMatch(/\+?\d[\d\s-]{8,}\d/);
    expect(renderKnowledge("en")).toContain("Phone: none in this demo");
  });
});

/* ─── Spanish ─── */

describe("Spanish audit (es-MX, tú, gender-neutral)", () => {
  it("fact sheet Spanish is clean", () => {
    expect(auditSpanish(spanishStrings(ALL_DATA))).toEqual([]);
    expect(
      auditSpanish([
        renderKnowledge("es"),
        renderPromotions("es", "2026-12-15"),
      ]),
    ).toEqual([]);
  });

  it("privacy notice Spanish is clean", () => {
    expect(auditSpanish([privacyText("es")])).toEqual([]);
  });

  it("uses tú, not usted, in the customer-facing Spanish", () => {
    const text = [renderKnowledge("es"), privacyText("es")].join("\n");
    expect(text).not.toMatch(/\busted\b|\ble informamos\b|\bfavor de\b/i);
  });
});

/* ─── the prompt ─── */

describe("system prompt", () => {
  const ORIGIN = "https://camila.test";

  it("splits into a cached static block and an uncached dated block", () => {
    const blocks = buildSystemBlocks("en", "2026-12-15", ORIGIN);
    expect(blocks).toHaveLength(2);
    expect(blocks[0].cache_control).toEqual({ type: "ephemeral" });
    expect(blocks[1]).not.toHaveProperty("cache_control");
    expect(blocks[1].text).toContain("2026-12-15");
    expect(blocks[0].text).not.toContain("2026-12-15");
    // Same static block on another day = cache hit.
    expect(buildSystemBlocks("en", "2027-01-03", ORIGIN)[0].text).toBe(
      blocks[0].text,
    );
  });

  it("quotes every service price verbatim in both languages", () => {
    for (const lang of ["en", "es"] as const) {
      const text = buildSystemBlocks(lang, "2026-12-15", ORIGIN)[0].text;
      for (const s of SERVICES)
        for (const p of s.prices) expect(text).toContain(formatMXN(p.amount));
      for (const p of PACKAGES) expect(text).toContain(formatMXN(p.price));
    }
  });

  it("carries the privacy link for its own origin, per language", () => {
    expect(buildSystemBlocks("en", "2026-12-15", ORIGIN)[0].text).toContain(
      `${ORIGIN}/privacy`,
    );
    expect(buildSystemBlocks("es", "2026-12-15", ORIGIN)[0].text).toContain(
      `${ORIGIN}/privacidad`,
    );
  });

  it("states the booking truth, the reaction protocol and the capability limits", () => {
    const text = buildSystemBlocks("en", "2026-12-15", ORIGIN)[0].text;
    expect(text).toMatch(/real 30-minute video call with CushLabs/);
    expect(text).toMatch(/not a medspa appointment/);
    expect(text).toMatch(/call 911 now/);
    // Golden set 2026-12-02: the model multiplied a promo price into a total
    // that exists nowhere in the facts. Both guards are now explicit.
    expect(text).toMatch(/Never calculate a new price/);
    expect(text).toMatch(/Promotions cannot be combined with packages/);
    expect(text).toMatch(/Never greet, welcome or introduce yourself/);
    expect(text).toMatch(/Never troubleshoot/);
    expect(text).toMatch(
      /cannot: book a real medspa appointment, take payments or deposits, reschedule or cancel, send text messages/,
    );
    expect(text).not.toMatch(/trained on (?!anything)/);
  });

  it("stays inside the size budget (it is cached, but every cache miss pays for all of it)", () => {
    for (const lang of ["en", "es"] as const) {
      expect(
        buildSystemBlocks(lang, "2026-12-15", ORIGIN)[0].text.length,
      ).toBeLessThan(20000);
    }
  });
});

/* ─── privacy notice ─── */

describe("privacy notice", () => {
  it("names CushLabs as controller, ARCO, the LFPDPPP and a contact channel", () => {
    const es = privacyText("es");
    expect(es).toMatch(/Robert Cushman/);
    expect(es).toMatch(/derechos ARCO/);
    expect(es).toMatch(/LFPDPPP/);
    expect(es).toMatch(/privacy@cushlabs\.ai/);
    expect(es).toMatch(/Lumière Medspa es un negocio ficticio/);
  });

  it("names every processor the code actually sends data to, in both languages", () => {
    for (const lang of ["en", "es"]) {
      const t = privacyText(lang);
      for (const vendor of [
        "Anthropic, PBC",
        "Cloudflare, Inc.",
        "Functional Software, Inc.",
        "Google LLC",
        "Sendinblue SAS",
        "Meta Platforms, Inc.",
      ]) {
        expect(t, `${lang}: ${vendor}`).toContain(vendor);
      }
    }
  });

  it("quotes the rate-limit retention from the code (TTL_SECONDS = 7200)", async () => {
    const src = await import("node:fs").then((fs) =>
      fs.readFileSync("workers/lib/rate-limit.js", "utf8"),
    );
    expect(src).toMatch(/const TTL_SECONDS = 7200;/);
    expect(privacyText("es")).toMatch(/hasta 2 horas/);
    expect(privacyText("en")).toMatch(/up to 2 hours/);
  });

  it("renders as escaped HTML with a working language switch", () => {
    const html = privacyHTML("es");
    expect(html).toContain('<html lang="es-MX">');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('<meta name="robots" content="noindex" />');
  });
});

/* ─── the worker ─── */

type AnthropicTurn = {
  stop_reason: string;
  content: Array<Record<string, unknown>>;
};

function fakeKV() {
  const m = new Map<string, string>();
  return {
    get: async (k: string) => m.get(k) ?? null,
    put: async (k: string, v: string) => void m.set(k, v),
  };
}

describe("worker", () => {
  let worker: {
    fetch: (r: Request, env: Record<string, unknown>) => Promise<Response>;
  };
  type AnthropicBody = {
    system: Array<{ text: string; cache_control?: unknown }>;
    tools: Array<{ name: string }>;
    messages: Array<{ content: Array<{ content: string }> }>;
  };
  let anthropicBodies: AnthropicBody[];
  let sentryBodies: Array<{ extra: unknown }>;
  let script: AnthropicTurn[];
  let anthropicStatus: number;
  let booking: { fetch: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    anthropicBodies = [];
    sentryBodies = [];
    script = [];
    anthropicStatus = 200;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        const url = String(input instanceof Request ? input.url : input);
        if (url.startsWith("https://api.anthropic.com/")) {
          anthropicBodies.push(JSON.parse(String(init?.body)));
          if (anthropicStatus !== 200)
            return new Response("upstream down", { status: anthropicStatus });
          const turn = script.shift() ?? {
            stop_reason: "end_turn",
            content: [{ type: "text", text: "ok" }],
          };
          return new Response(JSON.stringify(turn), { status: 200 });
        }
        if (url.includes("ingest.us.sentry.io")) {
          sentryBodies.push(JSON.parse(String(init?.body)));
          return new Response("{}", { status: 200 });
        }
        throw new Error(`unexpected fetch: ${url}`);
      }),
    );
    booking = {
      fetch: vi.fn(async (url: string) => {
        if (url.includes("/slots/"))
          return new Response(JSON.stringify({ slots: ["09:00"] }));
        return new Response(JSON.stringify({ eventId: "real-event" }));
      }),
    };
    worker = (await import("../workers/camila-demo.js")).default;
  });

  afterEach(() => vi.unstubAllGlobals());

  const env = () => ({
    ANTHROPIC_API_KEY: "test-key",
    RATE_LIMIT: fakeKV(),
    BOOKING: booking,
    SENTRY_DSN: "https://abc@o1.ingest.us.sentry.io/2",
  });

  const chat = (body: Record<string, unknown>, e = env()) =>
    worker.fetch(
      new Request("https://camila.test/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CF-Connecting-IP": "203.0.113.9",
        },
        body: JSON.stringify(body),
      }),
      e,
    );

  const toolUse = (
    name: string,
    input: Record<string, unknown>,
  ): AnthropicTurn => ({
    stop_reason: "tool_use",
    content: [{ type: "tool_use", id: `tu_${name}`, name, input }],
  });
  const say = (text: string): AnthropicTurn => ({
    stop_reason: "end_turn",
    content: [{ type: "text", text }],
  });

  it("serves the privacy notice in both languages", async () => {
    const es = await worker.fetch(
      new Request("https://camila.test/privacidad"),
      {},
    );
    expect(es.status).toBe(200);
    expect(await es.text()).toContain("derechos ARCO");
    const en = await worker.fetch(
      new Request("https://camila.test/privacy"),
      {},
    );
    expect(await en.text()).toContain("ARCO rights");
  });

  it("shows the privacy link in the chat UI before anything is typed", async () => {
    const html = await (
      await worker.fetch(new Request("https://camila.test/"), {})
    ).text();
    expect(html).toContain('id="privacy-link"');
    expect(html).toContain('privacyHref: "/privacidad"');
  });

  it("sends the cached static prompt plus the dated block, with this origin's privacy link", async () => {
    script = [say("Hi")];
    await chat({ messages: [{ role: "user", content: "hola" }], lang: "es" });
    const sys = anthropicBodies[0].system;
    expect(sys).toHaveLength(2);
    expect(sys[0].cache_control).toEqual({ type: "ephemeral" });
    expect(sys[0].text).toContain("https://camila.test/privacidad");
    expect(
      anthropicBodies[0].tools.map((t: { name: string }) => t.name),
    ).toEqual(["get_available_slots", "create_booking", "capture_lead"]);
  });

  it("test mode walks the booking path without touching the booking Worker", async () => {
    script = [
      toolUse("get_available_slots", { date: "2026-12-11" }),
      toolUse("create_booking", {
        name: "Ana Torres",
        email: "ana@example.com",
        date: "2026-12-11",
        time: "10:00",
      }),
      say("Done"),
    ];
    const res = await chat({
      messages: [{ role: "user", content: "book it" }],
      lang: "en",
      test: true,
    });
    const body = await res.json();
    expect(booking.fetch).not.toHaveBeenCalled();
    expect(body.trace.map((t: { tool: string }) => t.tool)).toEqual([
      "get_available_slots",
      "create_booking",
    ]);
    expect(body.trace[1].result).toMatchObject({ booked: true, test: true });
  });

  it("outside test mode books through the binding, tagged as the Lumière demo, and hides the trace", async () => {
    script = [
      toolUse("create_booking", {
        name: "Ana Torres",
        email: "ana@example.com",
        date: "2026-12-11",
        time: "10:00",
        notes: "assistant for my salon",
      }),
      say("Booked"),
    ];
    const res = await chat({
      messages: [{ role: "user", content: "book it" }],
      lang: "en",
    });
    const body = await res.json();
    expect(body).not.toHaveProperty("trace");
    expect(booking.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = booking.fetch.mock.calls[0];
    expect(url).toBe("https://booking/book");
    expect(JSON.parse(init.body)).toMatchObject({
      source: "Lumière Demo",
      email: "ana@example.com",
    });
  });

  it("refuses an invalid email before anything reaches the real calendar", async () => {
    script = [
      toolUse("create_booking", {
        name: "Ana",
        email: "not-an-email",
        date: "2026-12-11",
        time: "10:00",
      }),
      say("Could you check your email?"),
    ];
    await chat({ messages: [{ role: "user", content: "book" }], lang: "en" });
    expect(booking.fetch).not.toHaveBeenCalled();
    const toolResult = anthropicBodies[1].messages.at(-1)!.content[0];
    expect(JSON.parse(toolResult.content).error).toMatch(/valid email/);
  });

  it("capture_lead saves and sends nothing, and returns the owner alert preview", async () => {
    script = [
      toolUse("capture_lead", {
        name: "Lucía",
        contact: "lucia@example.com",
        interest: "depilación láser",
        kind: "lead",
      }),
      say("Listo"),
    ];
    const res = await chat({
      messages: [{ role: "user", content: "me interesa" }],
      lang: "es",
      test: true,
    });
    const body = await res.json();
    expect(booking.fetch).not.toHaveBeenCalled();
    const result = body.trace[0].result;
    expect(result).toMatchObject({ saved: false, sent: false, demo: true });
    expect(result.owner_whatsapp_alert_preview).toBe(
      "Nuevo prospecto desde el chat de Lumière: Lucía, lucia@example.com. Interés: depilación láser.",
    );
    // Only Anthropic was called — no storage, no alert endpoint.
    const calls = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.map(
      (c) => String(c[0]),
    );
    expect(calls.every((u) => u.startsWith("https://api.anthropic.com/"))).toBe(
      true,
    );
  });

  it("never sends the visitor's IP to Sentry", async () => {
    anthropicStatus = 500;
    const res = await chat({
      messages: [{ role: "user", content: "hi" }],
      lang: "en",
    });
    expect(res.status).toBe(502);
    expect(sentryBodies).toHaveLength(1);
    expect(JSON.stringify(sentryBodies[0])).not.toContain("203.0.113.9");
    expect(sentryBodies[0].extra).toEqual({ lang: "en" });
  });

  it("keeps the message size cap", async () => {
    const res = await chat({
      messages: [{ role: "user", content: "x".repeat(1001) }],
      lang: "en",
    });
    expect(res.status).toBe(400);
    expect(anthropicBodies).toHaveLength(0);
  });
});
