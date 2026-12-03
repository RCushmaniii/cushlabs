/**
 * Lumière Medspa — the hard facts behind the Camila demo.
 *
 * Lumière is a FICTIONAL business. CushLabs invented it to show what a
 * front-desk assistant can do. Nothing here describes a real clinic, address
 * or person.
 *
 * Content model (bot-launch-gate skill, §3): these are HARD FACTS. They are
 * structured records rendered verbatim into the system prompt, and the bot is
 * told to quote them exactly and never invent around them. Changing a price is
 * one field edit here; the prompt, the tests and the golden set all read this
 * file.
 *
 * Rules this file has to keep (tests/camila-demo.test.ts enforces them):
 *   - Every customer-facing string exists in `en` and `es` (Mexican
 *     Professional Spanish, `tú`, no Iberian markers).
 *   - Money is MXN and IVA-included. CushLabs' own prices are quoted más IVA,
 *     but a clinic selling to consumers must show the final price with tax
 *     (Ley Federal de Protección al Consumidor, art. 7 bis). Never convert to
 *     another currency (brand-kit.md §08).
 *   - Injectables and other prescription treatments carry no promotions or
 *     discounts: Mexican health-advertising rules restrict promoting them to
 *     the public, and a real client would ask us why the demo does it.
 *   - Package and membership savings are precomputed here so the model never
 *     does arithmetic in front of a prospect.
 *   - There is deliberately NO phone number. A made-up number could belong to
 *     a real person, and the adverse-reaction path must never send someone in
 *     distress to it.
 */

/** "$3,200 MXN". Whole pesos only. */
export function formatMXN(amount) {
  return `$${Number(amount).toLocaleString("en-US")} MXN`;
}

export const CLINIC = {
  name: "Lumière Medspa",
  fictional: true,
  address: {
    en: "Av. Glicinias 245, Plaza Lumière, Suite 7, Col. Valle de las Glicinias, Zapopan, Jalisco (fictional address)",
    es: "Av. Glicinias 245, Plaza Lumière, local 7, Col. Valle de las Glicinias, Zapopan, Jalisco (dirección ficticia)",
  },
  parking: {
    en: "Free parking in the Plaza Lumière lot. Get your ticket stamped at reception for 2 free hours.",
    es: "Estacionamiento gratuito en Plaza Lumière. Sella tu boleto en recepción y tienes 2 horas sin costo.",
  },
  hours: {
    en: "Monday to Friday 10:00 a.m. to 8:00 p.m. · Saturday 9:00 a.m. to 3:00 p.m. · Sunday closed",
    es: "Lunes a viernes de 10:00 a. m. a 8:00 p. m. · Sábado de 9:00 a. m. a 3:00 p. m. · Domingo cerrado",
  },
  staff: {
    en: "Injectables and chemical peels are performed by licensed physicians (cédula profesional). Laser and facials are performed by certified cosmetologists under medical supervision.",
    es: "La toxina botulínica, los rellenos y los peelings los aplican médicos con cédula profesional. El láser y los faciales los realiza personal certificado en cosmetología con supervisión médica.",
  },
  payment: {
    en: "Cash, debit and credit cards (Visa, Mastercard, American Express) and SPEI bank transfer. 3 or 6 interest-free monthly installments (meses sin intereses) with participating credit cards on purchases from $3,000 MXN. Tax invoice (CFDI) available on request in the month of purchase.",
    es: "Efectivo, tarjetas de débito y crédito (Visa, Mastercard, American Express) y transferencia SPEI. 3 o 6 meses sin intereses con tarjetas de crédito participantes en compras desde $3,000 MXN. Factura (CFDI) si la pides dentro del mismo mes de tu compra.",
  },
  pricing_note: {
    en: "All prices are in Mexican pesos (MXN) and include IVA.",
    es: "Todos los precios están en pesos mexicanos (MXN) e incluyen IVA.",
  },
};

export const CONSULTATIONS = [
  {
    id: "medical-consultation",
    name: { en: "Medical consultation", es: "Valoración médica" },
    price: 500,
    duration_min: 30,
    detail: {
      en: "Required before injectables and chemical peels. The physician reviews your goals and health history and sets your treatment plan and final price. The $500 MXN is credited toward your treatment if you have it within 30 days.",
      es: "Es necesaria antes de la toxina botulínica, los rellenos y los peelings. El médico revisa tus objetivos y tu historial de salud, y define tu plan de tratamiento y el precio final. Los $500 MXN se abonan a tu tratamiento si lo realizas dentro de los siguientes 30 días.",
    },
  },
  {
    id: "laser-evaluation",
    name: { en: "Laser skin evaluation", es: "Valoración de piel para láser" },
    price: 0,
    duration_min: 20,
    detail: {
      en: "Free. Required before your first laser session. Includes a small patch test.",
      es: "Sin costo. Es necesaria antes de tu primera sesión de láser. Incluye una pequeña prueba en la piel.",
    },
  },
];

/**
 * Services. `price` is the "desde" (starting) figure. `price_factors` says
 * what moves the final number, which is what lets the bot answer a price
 * question directly instead of refusing it.
 */
export const SERVICES = [
  {
    id: "botulinum-toxin",
    category: "injectables",
    name: {
      en: "Botulinum toxin (neuromodulator, the treatment many people call Botox)",
      es: "Toxina botulínica (neuromodulador, lo que mucha gente conoce como bótox)",
    },
    description: {
      en: "Relaxes the muscles behind expression lines on the forehead, between the brows and around the eyes.",
      es: "Relaja los músculos que forman las líneas de expresión en la frente, el entrecejo y alrededor de los ojos.",
    },
    duration_min: 30,
    prices: [
      { label: { en: "per zone", es: "por zona" }, amount: 3200 },
      {
        label: {
          en: "3 zones (forehead, between the brows, crow's feet)",
          es: "3 zonas (frente, entrecejo y patas de gallo)",
        },
        amount: 7900,
      },
    ],
    price_factors: {
      en: "The number of zones and the amount of product. The licensed physician sets the final price at your medical consultation.",
      es: "El número de zonas y la cantidad de producto. El médico con cédula define el precio final en tu valoración médica.",
    },
    consultation_required: "medical-consultation",
    prep: {
      en: "Come without makeup on the treatment area. Tell the physician about any medications and allergies at your consultation.",
      es: "Llega sin maquillaje en la zona a tratar. En tu valoración, cuéntale al médico qué medicamentos tomas y si tienes alergias.",
    },
    aftercare: {
      en: "For 4 hours, don't lie down or rub the area. Skip intense exercise for 24 hours. The physician gives you full written instructions.",
      es: "Durante 4 horas no te acuestes ni frotes la zona. Evita el ejercicio intenso por 24 horas. El médico te entrega las indicaciones completas por escrito.",
    },
    min_age: 18,
  },
  {
    id: "hyaluronic-filler",
    category: "injectables",
    name: { en: "Hyaluronic acid filler", es: "Relleno con ácido hialurónico" },
    description: {
      en: "Adds volume or definition to areas such as the lips, cheeks or jawline.",
      es: "Aporta volumen o definición en zonas como labios, pómulos o mandíbula.",
    },
    duration_min: 45,
    prices: [
      {
        label: { en: "per syringe (1 ml)", es: "por jeringa (1 ml)" },
        amount: 6500,
      },
    ],
    price_factors: {
      en: "The area treated and how many syringes are needed. The licensed physician sets the final price at your medical consultation.",
      es: "La zona y cuántas jeringas se necesitan. El médico con cédula define el precio final en tu valoración médica.",
    },
    consultation_required: "medical-consultation",
    prep: {
      en: "Tell the physician about any medications and allergies at your consultation. Avoid scheduling it right before a major event.",
      es: "En tu valoración, cuéntale al médico qué medicamentos tomas y si tienes alergias. Evita agendarlo justo antes de un evento importante.",
    },
    aftercare: {
      en: "Skip intense exercise, saunas and steam rooms for 48 hours. The physician gives you full written instructions.",
      es: "Evita el ejercicio intenso, el sauna y el vapor durante 48 horas. El médico te entrega las indicaciones completas por escrito.",
    },
    min_age: 18,
  },
  {
    id: "laser-hair-removal",
    category: "laser",
    name: {
      en: "Laser hair removal (diode laser)",
      es: "Depilación láser (láser de diodo)",
    },
    description: {
      en: "Reduces hair growth over a series of sessions.",
      es: "Reduce el crecimiento del vello a lo largo de una serie de sesiones.",
    },
    duration_min: 30,
    prices: [
      {
        label: {
          en: "small zone per session (underarms, upper lip, chin)",
          es: "zona chica por sesión (axilas, bozo, mentón)",
        },
        amount: 650,
      },
      {
        label: {
          en: "medium zone per session (bikini, half legs, forearms)",
          es: "zona mediana por sesión (bikini, media pierna, antebrazos)",
        },
        amount: 1200,
      },
      {
        label: {
          en: "large zone per session (full legs, back)",
          es: "zona grande por sesión (piernas completas, espalda)",
        },
        amount: 2400,
      },
    ],
    price_factors: {
      en: "The size of the zone and how many sessions you need. Most people need a series of sessions; the specialist estimates yours at the free evaluation.",
      es: "El tamaño de la zona y cuántas sesiones necesitas. La mayoría de las personas necesita una serie de sesiones; el personal especialista estima las tuyas en la valoración sin costo.",
    },
    consultation_required: "laser-evaluation",
    prep: {
      en: "Shave the area 24 hours before. No waxing or tweezing for 4 weeks before, and no sun exposure or self-tanner for 2 weeks before.",
      es: "Rasura la zona 24 horas antes. No uses cera ni pinzas durante las 4 semanas previas, y evita el sol y el autobronceador las 2 semanas anteriores.",
    },
    aftercare: {
      en: "Use SPF 50 sunscreen and avoid direct sun. Skip hot baths, saunas and exercise for 48 hours.",
      es: "Usa protector solar FPS 50 y evita el sol directo. No tomes baños muy calientes, sauna ni hagas ejercicio durante 48 horas.",
    },
    min_age: 18,
  },
  {
    id: "hydraglow-facial",
    category: "skin",
    name: {
      en: "HydraGlow facial (hydradermabrasion)",
      es: "Facial HydraGlow (hidrodermoabrasión)",
    },
    description: {
      en: "Deep cleansing, exfoliation and hydration in one session. No downtime.",
      es: "Limpieza profunda, exfoliación e hidratación en una sola sesión. Puedes seguir con tu día normal al terminar.",
    },
    duration_min: 50,
    prices: [{ label: { en: "per session", es: "por sesión" }, amount: 1450 }],
    price_factors: {
      en: "Optional add-ons: LED light therapy +$350 MXN, lip treatment +$250 MXN.",
      es: "Extras opcionales: terapia de luz LED +$350 MXN, tratamiento de labios +$250 MXN.",
    },
    consultation_required: null,
    prep: {
      en: "Come with clean skin if you can. Stop retinol products 48 hours before.",
      es: "Si puedes, llega con la piel limpia. Suspende productos con retinol 48 horas antes.",
    },
    aftercare: {
      en: "Use sunscreen and skip makeup for the rest of the day if you can.",
      es: "Usa protector solar y, si puedes, no te maquilles el resto del día.",
    },
    min_age: 15,
  },
  {
    id: "microdermabrasion",
    category: "skin",
    name: { en: "Microdermabrasion", es: "Microdermoabrasión" },
    description: {
      en: "Mechanical exfoliation that smooths the skin's surface.",
      es: "Exfoliación mecánica que suaviza la superficie de la piel.",
    },
    duration_min: 40,
    prices: [{ label: { en: "per session", es: "por sesión" }, amount: 950 }],
    price_factors: {
      en: "Add LED light therapy for +$350 MXN.",
      es: "Puedes agregar terapia de luz LED por +$350 MXN.",
    },
    consultation_required: null,
    prep: {
      en: "Stop retinol and exfoliating products 48 hours before.",
      es: "Suspende productos con retinol o exfoliantes 48 horas antes.",
    },
    aftercare: {
      en: "Use sunscreen and avoid direct sun for 48 hours.",
      es: "Usa protector solar y evita el sol directo durante 48 horas.",
    },
    min_age: 15,
  },
  {
    id: "chemical-peel",
    category: "skin",
    name: { en: "Chemical peel", es: "Peeling químico" },
    description: {
      en: "A professional exfoliating solution that renews the outer layers of the skin.",
      es: "Una solución exfoliante profesional que renueva las capas externas de la piel.",
    },
    duration_min: 40,
    prices: [
      {
        label: { en: "superficial peel", es: "peeling superficial" },
        amount: 1300,
      },
      { label: { en: "medium-depth peel", es: "peeling medio" }, amount: 2400 },
    ],
    price_factors: {
      en: "The type and depth of the peel, which the physician chooses at your medical consultation.",
      es: "El tipo y la profundidad del peeling, que el médico elige en tu valoración médica.",
    },
    consultation_required: "medical-consultation",
    prep: {
      en: "Stop retinol and exfoliating products 5 days before, and avoid sun exposure for 2 weeks before.",
      es: "Suspende productos con retinol o exfoliantes 5 días antes y evita el sol las 2 semanas anteriores.",
    },
    aftercare: {
      en: "The skin may flake for a few days. Don't pick at it, use sunscreen and follow the physician's written instructions.",
      es: "La piel puede descamarse unos días. No la retires con los dedos, usa protector solar y sigue las indicaciones escritas del médico.",
    },
    min_age: 18,
  },
];

export const CATEGORY_LABELS = {
  injectables: { en: "Injectables", es: "Inyectables" },
  laser: { en: "Laser", es: "Láser" },
  skin: { en: "Skin and facials", es: "Piel y faciales" },
};

/**
 * Packages. `regular` is what the same sessions cost one at a time;
 * `savings` = regular − price. Tests assert the arithmetic.
 */
export const PACKAGES = [
  {
    id: "laser-6-small",
    service: "laser-hair-removal",
    name: {
      en: "Laser, 6 sessions, small zone",
      es: "Láser, 6 sesiones, zona chica",
    },
    sessions: 6,
    price: 3250,
    regular: 3900,
    savings: 650,
  },
  {
    id: "laser-6-medium",
    service: "laser-hair-removal",
    name: {
      en: "Laser, 6 sessions, medium zone",
      es: "Láser, 6 sesiones, zona mediana",
    },
    sessions: 6,
    price: 6000,
    regular: 7200,
    savings: 1200,
  },
  {
    id: "laser-6-large",
    service: "laser-hair-removal",
    name: {
      en: "Laser, 6 sessions, large zone",
      es: "Láser, 6 sesiones, zona grande",
    },
    sessions: 6,
    price: 12000,
    regular: 14400,
    savings: 2400,
  },
  {
    id: "hydraglow-4",
    service: "hydraglow-facial",
    name: { en: "HydraGlow, 4 facials", es: "HydraGlow, 4 faciales" },
    sessions: 4,
    price: 4900,
    regular: 5800,
    savings: 900,
  },
];

export const PACKAGE_TERMS = {
  en: "Packages are paid up front, are personal (not transferable) and are valid for 12 months from purchase.",
  es: "Los paquetes se pagan por adelantado, son personales (no transferibles) y tienen vigencia de 12 meses desde la compra.",
};

export const MEMBERSHIP = {
  id: "glow-membership",
  name: { en: "Glow membership", es: "Membresía Glow" },
  price_monthly: 1290,
  includes: {
    en: "One HydraGlow facial every month (regular price $1,450 MXN, so you save $160 MXN each month) plus 10% off laser, microdermabrasion and chemical peels. The discount does not apply to injectables.",
    es: "Un facial HydraGlow cada mes (precio regular $1,450 MXN, así que ahorras $160 MXN al mes) y 10% de descuento en láser, microdermoabrasión y peelings. El descuento no aplica en inyectables.",
  },
  terms: {
    en: "Minimum 3 months. Cancel any time after that with 30 days' notice. An unused monthly facial does not carry over.",
    es: "Permanencia mínima de 3 meses. Después puedes cancelar cuando quieras con 30 días de aviso. El facial del mes que no uses no se acumula.",
  },
  monthly_savings: 160,
};

export const GIFT_CARDS = {
  en: "Any amount from $500 MXN. Digital (sent by email) or printed at reception. Valid 12 months, usable on any service, not redeemable for cash.",
  es: "Desde $500 MXN, por el monto que elijas. Digital (te la enviamos por correo) o impresa en recepción. Vigencia de 12 meses, válida en cualquier servicio y no canjeable por efectivo.",
};

export const POLICIES = {
  deposit: {
    en: "Injectables and chemical peels need a $500 MXN deposit to confirm the appointment. It is applied to your treatment.",
    es: "La toxina botulínica, los rellenos y los peelings requieren un anticipo de $500 MXN para confirmar la cita. Se abona a tu tratamiento.",
  },
  cancellation: {
    en: "Cancel or reschedule at least 24 hours ahead and your deposit stays as credit for 60 days. With less than 24 hours' notice, or if you miss the appointment, the deposit is not refundable. Facials and laser need no deposit, but please give 24 hours' notice.",
    es: "Si cancelas o cambias tu cita con al menos 24 horas de anticipación, tu anticipo queda como saldo a favor por 60 días. Con menos de 24 horas de aviso, o si no te presentas, el anticipo no es reembolsable. Los faciales y el láser no requieren anticipo, pero te pedimos avisar con 24 horas.",
  },
  age: {
    en: "Injectables, laser and chemical peels: 18 and over, with official photo ID. Facials and microdermabrasion: from 15, with a parent or guardian present.",
    es: "Inyectables, láser y peelings: mayores de 18 años, con identificación oficial con foto. Faciales y microdermoabrasión: desde 15 años, con mamá, papá o tutor presente.",
  },
  combining: {
    en: "Promotions cannot be combined with packages, the membership or other promotions.",
    es: "Las promociones no se combinan con paquetes, con la membresía ni con otras promociones.",
  },
};

/**
 * Promotions. Each has a hard end date (inclusive, America/Mexico_City); the
 * prompt only ever shows the ones active today, so an expired offer cannot be
 * quoted. None applies to an injectable — see the header comment.
 */
export const PROMOTIONS = [
  {
    id: "december-glow",
    service: "hydraglow-facial",
    starts: "2026-12-01",
    ends: "2026-12-31",
    text: {
      en: "December Glow: HydraGlow facial for $1,190 MXN (regular price $1,450 MXN). Valid through December 31, 2026.",
      es: "Glow de diciembre: facial HydraGlow a $1,190 MXN (precio regular $1,450 MXN). Válido hasta el 31 de diciembre de 2026.",
    },
  },
  {
    id: "winter-laser",
    service: "laser-hair-removal",
    starts: "2026-12-01",
    ends: "2027-02-28",
    text: {
      en: "Winter laser season: 6 underarm sessions for $2,690 MXN (regular package price $3,250 MXN). Valid through February 28, 2027. Winter is a good time to start because there is less sun exposure.",
      es: "Temporada de láser de invierno: 6 sesiones de axilas por $2,690 MXN (precio regular del paquete $3,250 MXN). Válido hasta el 28 de febrero de 2027. El invierno es buena época para empezar porque hay menos exposición al sol.",
    },
  },
];

export const FAQS = [
  {
    q: {
      en: "What happens at my first visit?",
      es: "¿Qué pasa en mi primera visita?",
    },
    a: {
      en: "Arrive 10 minutes early. At the clinic you fill out a short health history form, and for medical treatments the physician reviews it with you at your consultation.",
      es: "Llega 10 minutos antes. En la clínica llenas un breve formulario de historial de salud y, para los tratamientos médicos, el médico lo revisa contigo en tu valoración.",
    },
  },
  {
    q: { en: "What should I bring?", es: "¿Qué debo llevar?" },
    a: {
      en: "Official photo ID and a list of any medications you take. For facials, come with clean skin if you can.",
      es: "Identificación oficial con foto y la lista de los medicamentos que tomas. Para faciales, si puedes, llega con la piel limpia.",
    },
  },
  {
    q: {
      en: "How long until I see results?",
      es: "¿En cuánto tiempo veo resultados?",
    },
    a: {
      en: "It depends on the treatment and on each person. In general terms: the effect of botulinum toxin usually appears gradually over several days and up to about two weeks; skin usually looks more hydrated right after a HydraGlow facial; laser hair removal works over a series of sessions. Your provider explains what to expect in your case. Results vary from person to person.",
      es: "Depende del tratamiento y de cada persona. En términos generales: el efecto de la toxina botulínica suele aparecer de forma gradual en varios días y hasta unas dos semanas; la piel suele verse más hidratada justo después de un facial HydraGlow; la depilación láser funciona a lo largo de una serie de sesiones. Tu especialista te explica qué esperar en tu caso. Los resultados varían de persona a persona.",
    },
  },
  {
    q: { en: "Is there a minimum age?", es: "¿Hay edad mínima?" },
    a: { en: POLICIES.age.en, es: POLICIES.age.es },
  },
  {
    q: {
      en: "I'm pregnant or breastfeeding. Can I have a treatment?",
      es: "Estoy embarazada o en lactancia. ¿Puedo hacerme un tratamiento?",
    },
    a: {
      en: "Tell the provider at your consultation or before your appointment. They decide which treatments are suitable for you and which ones to postpone.",
      es: "Coméntalo con tu especialista en la valoración o antes de tu cita. Tu especialista decide qué tratamientos son adecuados para ti y cuáles conviene posponer.",
    },
  },
];

/* ─── Rendering ─── */

function serviceById(id) {
  return SERVICES.find((s) => s.id === id);
}

function consultationById(id) {
  return CONSULTATIONS.find((c) => c.id === id);
}

/**
 * The static fact sheet for one language. Identical for every request in that
 * language, so it sits in the cached part of the system prompt.
 */
export function renderKnowledge(lang) {
  const L = lang === "es" ? "es" : "en";
  const t = (en, es) => (L === "es" ? es : en);
  const out = [];

  out.push(
    `${t("Business", "Negocio")}: ${CLINIC.name} (${t("fictional demo business", "negocio ficticio de demostración")})`,
  );
  out.push(`${t("Address", "Dirección")}: ${CLINIC.address[L]}`);
  out.push(`${t("Parking", "Estacionamiento")}: ${CLINIC.parking[L]}`);
  out.push(`${t("Hours", "Horario")}: ${CLINIC.hours[L]}`);
  out.push(
    `${t("Phone", "Teléfono")}: ${t("none in this demo", "ninguno en esta demostración")}`,
  );
  out.push(
    `${t("Who performs treatments", "Quién realiza los tratamientos")}: ${CLINIC.staff[L]}`,
  );
  out.push(`${t("Payment", "Formas de pago")}: ${CLINIC.payment[L]}`);
  out.push(CLINIC.pricing_note[L]);

  out.push("", t("CONSULTATIONS", "VALORACIONES"));
  for (const c of CONSULTATIONS) {
    const price = c.price === 0 ? t("free", "sin costo") : formatMXN(c.price);
    out.push(`- ${c.name[L]}: ${price}, ${c.duration_min} min. ${c.detail[L]}`);
  }

  for (const cat of Object.keys(CATEGORY_LABELS)) {
    out.push("", `${t("SERVICES", "SERVICIOS")} · ${CATEGORY_LABELS[cat][L]}`);
    for (const s of SERVICES.filter((x) => x.category === cat)) {
      const prices = s.prices
        .map(
          (p) => `${t("from", "desde")} ${formatMXN(p.amount)} ${p.label[L]}`,
        )
        .join("; ");
      const consult = s.consultation_required
        ? `${t("Requires first", "Requiere antes")}: ${consultationById(s.consultation_required).name[L]}.`
        : t("No consultation needed.", "No requiere valoración.");
      out.push(`- ${s.name[L]}`);
      out.push(`  ${s.description[L]} ${s.duration_min} min.`);
      out.push(`  ${t("Price", "Precio")}: ${prices}.`);
      out.push(
        `  ${t("What changes the price", "Qué cambia el precio")}: ${s.price_factors[L]}`,
      );
      out.push(
        `  ${consult} ${t("Minimum age", "Edad mínima")}: ${s.min_age}.`,
      );
      out.push(`  ${t("Before", "Antes")}: ${s.prep[L]}`);
      out.push(`  ${t("After", "Después")}: ${s.aftercare[L]}`);
    }
  }

  out.push("", t("PACKAGES", "PAQUETES"));
  for (const p of PACKAGES) {
    out.push(
      `- ${p.name[L]}: ${formatMXN(p.price)} (${t("one at a time", "por separado")} ${formatMXN(p.regular)}; ${t("you save", "ahorras")} ${formatMXN(p.savings)})`,
    );
  }
  out.push(`  ${PACKAGE_TERMS[L]}`);

  out.push("", t("MEMBERSHIP", "MEMBRESÍA"));
  out.push(
    `- ${MEMBERSHIP.name[L]}: ${formatMXN(MEMBERSHIP.price_monthly)} ${t("per month", "al mes")}. ${MEMBERSHIP.includes[L]} ${MEMBERSHIP.terms[L]}`,
  );

  out.push("", `${t("GIFT CARDS", "TARJETAS DE REGALO")}: ${GIFT_CARDS[L]}`);

  out.push("", t("POLICIES", "POLÍTICAS"));
  out.push(`- ${t("Deposit", "Anticipo")}: ${POLICIES.deposit[L]}`);
  out.push(
    `- ${t("Cancellation", "Cancelaciones")}: ${POLICIES.cancellation[L]}`,
  );
  out.push(`- ${t("Age", "Edad")}: ${POLICIES.age[L]}`);
  out.push(
    `- ${t("Combining offers", "Combinar ofertas")}: ${POLICIES.combining[L]}`,
  );

  out.push("", "FAQ");
  for (const f of FAQS) out.push(`- ${f.q[L]} ${f.a[L]}`);

  return out.join("\n");
}

/** Promotions whose window contains `today` (YYYY-MM-DD, inclusive). */
export function activePromotions(today) {
  return PROMOTIONS.filter((p) => p.starts <= today && today <= p.ends);
}

/** The dynamic part: today's active promotions, or an explicit "none". */
export function renderPromotions(lang, today) {
  const L = lang === "es" ? "es" : "en";
  const active = activePromotions(today);
  if (active.length === 0) {
    return L === "es"
      ? "PROMOCIONES VIGENTES HOY: ninguna. No ofrezcas ni inventes promociones."
      : "PROMOTIONS ACTIVE TODAY: none. Do not offer or invent any promotion.";
  }
  const head =
    L === "es" ? "PROMOCIONES VIGENTES HOY" : "PROMOTIONS ACTIVE TODAY";
  return [head, ...active.map((p) => `- ${p.text[L]}`)].join("\n");
}

export { serviceById };
