/**
 * Tool + pricing data for AI meeting assistants / note-takers.
 *
 * RULES
 *  - Never invent a figure. Every figure is a `Fig` carrying a status, a source URL and a check date.
 *  - status 'verified' = read on the vendor's official page in a browser on `checked`.
 *  - status 'verify'   = could NOT be confirmed. `value` stays null (rendered as "not confirmed") or is worded cautiously.
 *  - Source of these figures: browser pricing check of 2026-12-05. Figures that report did not confirm are null/'verify'.
 *    TODO: fill the null figures below from that report; set status 'verified' only for what was confirmed on the page.
 */
export const CHECKED = '2026-12-05';
export type Status = 'verified' | 'verify';

export interface Fig {
  value: string | null;   // null = not confirmed; never guess
  status: Status;
  source: string;         // URL the figure came from (or should be confirmed on)
  checked: string;        // ISO date
  note?: string;
}

const fig = (source: string, value: string | null = null, status: Status = 'verify', note?: string): Fig =>
  ({ value, status, source, checked: CHECKED, ...(note ? { note } : {}) });

/** Text shown for a figure. */
export const show = (f: Fig): string => f.value ?? 'Not confirmed — check the vendor page';

export interface Plan {
  name: string;
  monthly: Fig;           // price billed monthly (USD, per seat/user unless the note says otherwise)
  yearly: Fig;            // effective per-month price billed annually
  minSeats?: number;      // minimum seats, when the vendor requires one
  includes: string[];
  note?: string;
}

export interface Tool {
  id: string;
  name: string;
  url: string;
  pricingUrl: string;
  tagline: string;
  // comparison-matrix cells
  freeTier: Fig;
  entryMonthly: Fig;
  entryYearly: Fig;
  perSeat: Fig;
  transcriptionLimits: Fig;
  maxMeetingLength: Fig;
  storage: Fig;
  languages: Fig;
  integrations: Fig;
  compliance: Fig;        // HIPAA / SSO
  bestFor: Fig;
  plans: Plan[];
  pricingNotes: string[];
}

/** Matrix rows, in display order. */
export const MATRIX_FIELDS: { key: keyof Tool & string; label: string }[] = [
  { key: 'freeTier', label: 'Free tier' },
  { key: 'entryMonthly', label: 'Entry paid price (billed monthly)' },
  { key: 'entryYearly', label: 'Entry paid price (billed annually, per month)' },
  { key: 'perSeat', label: 'Per-seat / per-user pricing' },
  { key: 'transcriptionLimits', label: 'Transcription limits' },
  { key: 'maxMeetingLength', label: 'Max meeting length' },
  { key: 'storage', label: 'Storage' },
  { key: 'languages', label: 'Languages' },
  { key: 'integrations', label: 'CRM / integrations' },
  { key: 'compliance', label: 'HIPAA / SSO' },
  { key: 'bestFor', label: 'Best for' },
];

const FF = 'https://fireflies.ai/pricing';
const OT = 'https://otter.ai/pricing';
const TL = 'https://tldv.io/pricing/';
const FA = 'https://www.fathom.ai/pricing';
const RD = 'https://www.read.ai/pricing';

export const TOOLS: Tool[] = [
  {
    id: 'fireflies',
    name: 'Fireflies.ai',
    url: 'https://fireflies.ai',
    pricingUrl: FF,
    tagline: 'AI meeting assistant that records, transcribes and summarizes online meetings.',
    freeTier: fig(FF),
    entryMonthly: fig(FF),
    entryYearly: fig(FF),
    perSeat: fig(FF),
    transcriptionLimits: fig(FF),
    maxMeetingLength: fig(FF),
    storage: fig(FF),
    languages: fig(FF),
    integrations: fig(FF),
    compliance: fig(FF),
    bestFor: fig(FF),
    plans: [],
    pricingNotes: ['Plan-level figures for Fireflies.ai are not yet entered (TODO: fill from the 2026-12-05 browser pricing report). Check the official page before buying.'],
  },
  {
    id: 'otter',
    name: 'Otter.ai',
    url: 'https://otter.ai',
    pricingUrl: OT,
    tagline: 'AI meeting assistant for real-time transcription, summaries and meeting notes.',
    freeTier: fig(OT),
    entryMonthly: fig(OT, null, 'verify', 'Only the Business plan’s monthly price is recorded so far ($24, shown with $30 struck through) — see the Business row in the Otter pricing table. Whether Business is Otter’s cheapest paid plan is not confirmed.'),
    entryYearly: fig(OT, null, 'verify', 'The annual prices shown on 2026-12-05 were a Cyber Monday promotion for first-time subscribers. Otter’s regular annual price was not shown, so no annual figure is listed.'),
    perSeat: fig(OT, null, 'verify', 'Per-user pricing rules were not confirmed.'),
    transcriptionLimits: fig(OT),
    maxMeetingLength: fig(OT),
    storage: fig(OT),
    languages: fig(OT),
    integrations: fig(OT),
    compliance: fig(OT),
    bestFor: fig(OT),
    plans: [
      {
        name: 'Business',
        monthly: fig(OT, '$24 (shown as $30 struck through, now $24 for 3 months or more)', 'verified',
          'The pricing page showed $30 struck through and $24 with the wording “3 months or more”. We have not confirmed what billing term that wording refers to or how long the discounted price lasts.'),
        yearly: fig(OT, null, 'verify', 'Annual prices on 2026-12-05 were a Cyber Monday promotion for first-time subscribers only; the regular annual price was not shown, so none is listed.'),
        includes: [],
        note: 'Feature and limit details for this plan are not yet entered.',
      },
    ],
    pricingNotes: [
      'Otter Business monthly: the page showed $30 struck through, now $24 for 3 months or more.',
      'Otter annual prices on 2026-12-05 were a Cyber Monday promo for first-time subscribers. The regular annual price was not shown, so it is not listed here.',
      'Other Otter plans and their figures are not yet entered (TODO: fill from the 2026-12-05 browser pricing report).',
    ],
  },
  {
    id: 'tldv',
    name: 'tl;dv',
    url: 'https://tldv.io',
    pricingUrl: TL,
    tagline: 'Meeting recorder with AI notes for online meetings.',
    freeTier: fig(TL),
    entryMonthly: fig(TL),
    entryYearly: fig(TL),
    perSeat: fig(TL),
    transcriptionLimits: fig(TL),
    maxMeetingLength: fig(TL),
    storage: fig(TL),
    languages: fig(TL),
    integrations: fig(TL),
    compliance: fig(TL),
    bestFor: fig(TL),
    plans: [],
    pricingNotes: ['Plan-level figures for tl;dv are not yet entered (TODO: fill from the 2026-12-05 browser pricing report). Check the official page before buying.'],
  },
  {
    id: 'fathom',
    name: 'Fathom',
    url: 'https://www.fathom.ai',
    pricingUrl: FA,
    tagline: 'AI notetaker that records, transcribes and summarizes video meetings.',
    freeTier: fig(FA),
    entryMonthly: fig(FA),
    entryYearly: fig(FA),
    perSeat: fig(FA, 'Per seat. Team and Business plans require a minimum of 2 seats.', 'verified', 'Seat rules for other Fathom plans were not confirmed.'),
    transcriptionLimits: fig(FA),
    maxMeetingLength: fig(FA),
    storage: fig(FA),
    languages: fig(FA),
    integrations: fig(FA),
    compliance: fig(FA),
    bestFor: fig(FA),
    plans: [
      { name: 'Team', monthly: fig(FA), yearly: fig(FA), minSeats: 2, includes: [], note: 'Minimum 2 seats. Price per seat is not yet entered.' },
      { name: 'Business', monthly: fig(FA), yearly: fig(FA), minSeats: 2, includes: [], note: 'Minimum 2 seats. Price per seat is not yet entered.' },
    ],
    pricingNotes: [
      'Fathom Team and Business require a minimum of 2 seats.',
      'Other Fathom plans and figures are not yet entered (TODO: fill from the 2026-12-05 browser pricing report).',
    ],
  },
  {
    id: 'readai',
    name: 'Read.ai',
    url: 'https://www.read.ai',
    pricingUrl: RD,
    tagline: 'AI meeting assistant with summaries and meeting analytics.',
    freeTier: fig(RD),
    entryMonthly: fig(RD),
    entryYearly: fig(RD),
    perSeat: fig(RD, 'Enterprise+ requires 5 or more seats.', 'verified', 'Seat rules for other Read.ai plans were not confirmed.'),
    transcriptionLimits: fig(RD),
    maxMeetingLength: fig(RD),
    storage: fig(RD),
    languages: fig(RD),
    integrations: fig(RD),
    compliance: fig(RD),
    bestFor: fig(RD),
    plans: [
      { name: 'Enterprise+', monthly: fig(RD), yearly: fig(RD), minSeats: 5, includes: [], note: 'Requires 5 or more seats. Price is not yet entered.' },
    ],
    pricingNotes: [
      'Read.ai Enterprise+ requires 5 or more seats.',
      'Other Read.ai plans and figures are not yet entered (TODO: fill from the 2026-12-05 browser pricing report).',
    ],
  },
];

export const toolById = (id: string) => {
  const t = TOOLS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown tool id: ${id}`);
  return t;
};

/** All figures still flagged 'verify' (used by the README checklist / audits). */
export function unverifiedFigures() {
  const out: { tool: string; field: string }[] = [];
  for (const t of TOOLS) {
    for (const { key, label } of MATRIX_FIELDS) if ((t[key] as unknown as Fig).status === 'verify') out.push({ tool: t.name, field: label });
    for (const p of t.plans) {
      if (p.monthly.status === 'verify') out.push({ tool: t.name, field: `${p.name} monthly` });
      if (p.yearly.status === 'verify') out.push({ tool: t.name, field: `${p.name} yearly` });
    }
  }
  return out;
}
