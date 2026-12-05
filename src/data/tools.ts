/**
 * Tool + pricing data for AI meeting assistants / note-takers.
 *
 * RULES
 *  - Never invent a figure. Every figure is a `Fig` carrying a status, a source URL and a check date.
 *  - status 'verified' = read on the vendor's official page in a browser on `checked` (2026-12-05).
 *  - status 'verify'   = NOT confirmed. `value` is null (rendered "Not confirmed") or worded cautiously.
 *  - Prices are USD. Annual prices are the effective per-month price billed annually, unless a note says otherwise.
 *  - Still 'verify' after the 2026-12-05 check: Fireflies trial + CRM sync; Otter trial + regular annual price;
 *    tl;dv trial length + per-seat rules; Fathom AI caps, meeting length, languages, storage, trial length;
 *    Read.ai AI caps, languages, storage, CRM/integrations.
 */
export const CHECKED = '2026-12-05';
export type Status = 'verified' | 'verify';

export interface Fig {
  value: string | null;   // null = not confirmed; never guess
  status: Status;
  source: string;         // URL the figure came from
  checked: string;        // ISO date
  note?: string;
}

const mk = (status: Status) => (source: string, value: string | null, note?: string): Fig =>
  ({ value, status, source, checked: CHECKED, ...(note ? { note } : {}) });
/** verified figure (confirmed on the page) */
const v = mk('verified');
/** unconfirmed figure — value may be null or a cautious statement */
const u = mk('verify');

/** Text shown for a figure. */
export const show = (f: Fig): string => f.value ?? 'Not confirmed — check the vendor page';

export interface Plan {
  name: string;
  monthly: Fig;           // price billed monthly (USD; per seat/user unless noted)
  yearly: Fig;            // effective per-month price billed annually
  minSeats?: number;      // minimum seats/licenses/users, when the vendor requires one
  includes: string[];
  note?: string;
  // Numeric mirrors of the verified figures above, used by the calculators (see NUMERIC below; a test checks they match the strings).
  monthlyUsd?: number;       // per seat per month, billed monthly
  yearlyUsd?: number;        // per seat per month, billed annually
  annualOnly?: boolean;      // only sold with annual billing
  promoAnnual?: boolean;     // the annual price is a promotion (Otter Cyber Monday)
  maxMeetingMinutes?: number; // verified per-meeting recording limit (absent = not confirmed)
  maxSeats?: number;         // verified member cap, when listed
}

/** Verified free-plan caps for the Free Tier Checker. A cap that is absent is not a cap we know of; `unconfirmed` lists caps we could not confirm. */
export interface FreeCaps {
  planName: string;
  maxMeetingMinutes?: number | null;  // null = not confirmed
  monthlyMinutes?: number;
  meetingsPerMonth?: number;
  storageMinutes?: number;            // total storage (Fireflies: per team)
  aiNotesMeetings?: number;           // AI notes limited to this many meetings (period not stated)
  aiCredits?: number;                 // credits; per-summary use not confirmed
  uploadsTotal?: number;              // uploads / lifetime imports
  conversationsKept?: number;
  retentionMonths?: number;
  unconfirmed: string[];
}

export interface Tool {
  id: string;
  name: string;
  url: string;
  pricingUrl: string;
  tagline: string;
  schemaPrice?: number;   // numeric entry monthly price (non-promo, verified) for JSON-LD Offer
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
  trial: Fig;
  bestFor: Fig;
  freeCaps?: FreeCaps;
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
  { key: 'trial', label: 'Free trial' },
  { key: 'bestFor', label: 'Best for' },
];

const FF = 'https://fireflies.ai/pricing';
const OT = 'https://otter.ai/pricing';
const TL = 'https://tldv.io/app/pricing/';
const FA = 'https://www.fathom.ai/pricing';
const RD = 'https://www.read.ai/plans-pricing';

const OTTER_PROMO = 'Cyber Monday promo for first-time subscribers';
const OTTER_PROMO_NOTE = 'Otter’s annual prices on 2026-12-05 were a Cyber Monday promotion for first-time subscribers. The regular annual price was not shown, so it is unknown.';

export const TOOLS: Tool[] = [
  {
    id: 'fireflies',
    name: 'Fireflies.ai',
    url: 'https://fireflies.ai',
    pricingUrl: FF,
    tagline: 'AI meeting assistant that records, transcribes and summarizes online meetings. Priced per seat.',
    schemaPrice: 18,
    freeTier: v(FF, '$0: “Unlimited*” transcription, 400 minutes of storage per team, 20 AI credits, 2-hour recording limit', 'The asterisk after “Unlimited” appears on the page; we have not confirmed the terms it points to.'),
    entryMonthly: v(FF, '$18 per seat (Pro)'),
    entryYearly: v(FF, '$10 per seat (Pro, billed annually)'),
    perSeat: v(FF, 'Priced per seat'),
    transcriptionLimits: v(FF, '“Unlimited*” on Free (asterisk shown on the page). AI credits: 20 Free and Pro, 30 Business, 50 Enterprise'),
    maxMeetingLength: v(FF, 'Recording limit: 2 hours Free, 3 hours Business, 4 hours Enterprise', 'A Pro limit was not recorded.'),
    storage: v(FF, '400 minutes per team (Free); 8,000 minutes per seat (Pro); unlimited (Business)', 'Enterprise storage was not recorded.'),
    languages: v(FF, '100+ languages'),
    integrations: u(FF, null, 'CRM sync was not confirmed. Business adds conversation intelligence.'),
    compliance: v(FF, 'Enterprise: SSO/SCIM and HIPAA BAA ($39, annual only)'),
    trial: u(FF, 'No trial stated on the page we read', 'Not confirmed either way.'),
    bestFor: v(FF, 'Small teams that want a generous free plan, 100+ languages, and SSO/SCIM plus a HIPAA BAA at a published Enterprise price', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(FF, '$0'), yearly: v(FF, '$0'), includes: ['“Unlimited*” transcription (asterisk shown on the page)', '400 minutes of storage per team', '20 AI credits', '2-hour recording limit'] },
      { name: 'Pro', monthly: v(FF, '$18 per seat'), yearly: v(FF, '$10 per seat'), includes: ['8,000 minutes of storage per seat', '20 AI credits'] },
      { name: 'Business', monthly: v(FF, '$29 per seat'), yearly: v(FF, '$19 per seat'), includes: ['Unlimited storage', '30 AI credits', 'Conversation intelligence', '3-hour recording limit'] },
      { name: 'Enterprise', monthly: v(FF, 'Annual billing only'), yearly: v(FF, '$39 per seat', 'Listed as $39, annual only.'), includes: ['SSO/SCIM', 'HIPAA BAA', '50 AI credits', '4-hour recording limit'] },
    ],
    pricingNotes: [
      'Fireflies is priced per seat. 100+ languages are listed.',
      'Enterprise ($39) is annual billing only.',
      'No trial was stated on the page we read; a trial is not confirmed either way. CRM sync was not confirmed.',
    ],
  },
  {
    id: 'otter',
    name: 'Otter.ai',
    url: 'https://otter.ai',
    pricingUrl: OT,
    tagline: 'AI meeting assistant for real-time transcription, summaries and meeting notes.',
    schemaPrice: 16.99,
    freeTier: v(OT, 'Basic (free): 300 minutes a month, 30 minutes per conversation, 3 lifetime imports, last 25 conversations, 20 AI Chat queries'),
    entryMonthly: v(OT, '$16.99 (Pro)'),
    entryYearly: u(OT, `$8.33 per month (Pro, ${OTTER_PROMO})`, `${OTTER_PROMO_NOTE} The promo figure itself was read on the page.`),
    perSeat: v(OT, 'Per-user plans: Business up to 25 members; Enterprise has a 100-user minimum'),
    transcriptionLimits: v(OT, '300 minutes a month (Basic); 1,200 minutes (Pro); unlimited transcription (Business)'),
    maxMeetingLength: v(OT, '30 minutes per conversation (Basic); 90 minutes per meeting (Pro); 4 hours per meeting (Business)', 'An Enterprise limit was not recorded.'),
    storage: u(OT, 'Basic keeps the last 25 conversations', 'Storage for paid plans was not recorded.'),
    languages: v(OT, '17 languages (listed on Basic)'),
    integrations: v(OT, 'CRM sync: 5 users on Pro; unlimited on Business'),
    compliance: v(OT, 'Enterprise: SSO/SCIM; HIPAA as an add-on (custom pricing, 100-user minimum)'),
    trial: u(OT, 'No trial stated on the page we read', 'Not confirmed either way.'),
    bestFor: v(OT, 'Teams that need long meetings (4 hours) and unlimited CRM sync on the Business plan, or students (a $6.67/month Student plan)', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Basic', monthly: v(OT, '$0'), yearly: v(OT, '$0'), includes: ['300 minutes a month', '30 minutes per conversation', '3 lifetime imports', 'Last 25 conversations', '20 AI Chat queries', '17 languages'] },
      { name: 'Pro', monthly: v(OT, '$16.99'), yearly: v(OT, `$8.33 (${OTTER_PROMO})`, OTTER_PROMO_NOTE), includes: ['1,200 minutes', '90 minutes per meeting', '10 imports', 'CRM sync for 5 users'] },
      {
        name: 'Business',
        monthly: v(OT, '$24 (shown as $30 struck through; “20% off 3 months+”)', 'The page showed $30 struck through and $24 with the wording “20% off 3 months+”. We have not confirmed how long the discount lasts.'),
        yearly: v(OT, `$19.99 (${OTTER_PROMO})`, OTTER_PROMO_NOTE),
        includes: ['Unlimited transcription', '4 hours per meeting', 'Unlimited CRM sync', 'Up to 25 members'],
      },
      { name: 'Enterprise', monthly: v(OT, 'Custom pricing'), yearly: v(OT, 'Custom pricing'), minSeats: 100, includes: ['SSO/SCIM', 'HIPAA as an add-on'] },
      { name: 'Student', monthly: v(OT, 'Billed yearly'), yearly: v(OT, '$6.67 per month, billed $79.99 a year'), includes: ['Student plan'] },
    ],
    pricingNotes: [
      'Otter’s annual prices ($8.33 Pro, $19.99 Business) are a Cyber Monday promo for first-time subscribers. The regular annual price is not shown on the page, so we do not know it.',
      'Business monthly: $30 was struck through, now $24 (“20% off 3 months+”).',
      'Student plan: $6.67 a month, billed $79.99 a year. No trial was stated; not confirmed either way.',
    ],
  },
  {
    id: 'tldv',
    name: 'tl;dv',
    url: 'https://tldv.io',
    pricingUrl: TL,
    tagline: 'Meeting recorder with AI notes for online meetings.',
    schemaPrice: 29,
    freeTier: v(TL, 'Free: unlimited recordings and transcription in 100+ languages, retention up to 3 months, AI notes for 10 meetings, 5 uploads, 3-hour limit'),
    entryMonthly: v(TL, '$29 (Pro)'),
    entryYearly: v(TL, '$18 per month (Pro, billed annually)'),
    perSeat: u(TL, null, 'Per-seat rules were not recorded.'),
    transcriptionLimits: v(TL, 'Unlimited recordings and transcription on Free; unlimited AI notes on Pro'),
    maxMeetingLength: v(TL, '3-hour limit (Free)', 'Paid-plan limits were not recorded.'),
    storage: v(TL, 'Retention up to 3 months (Free)', 'Paid-plan retention was not recorded.'),
    languages: v(TL, '100+ languages'),
    integrations: v(TL, 'Pro: MCP/API. Business: CRM mapping and playbooks'),
    compliance: v(TL, 'Enterprise: SSO/SCIM', 'HIPAA was not recorded.'),
    trial: u(TL, 'A trial exists; its length is unknown'),
    bestFor: v(TL, 'Teams that want a generous free plan (unlimited recordings and transcription) and CRM mapping or playbooks on Business', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(TL, '$0'), yearly: v(TL, '$0'), includes: ['Unlimited recordings and transcription in 100+ languages', 'Retention up to 3 months', 'AI notes for 10 meetings', '5 uploads', '3-hour limit'] },
      { name: 'Pro', monthly: v(TL, '$29'), yearly: v(TL, '$18'), includes: ['Unlimited AI notes', 'MCP/API'] },
      { name: 'Business', monthly: v(TL, '$39'), yearly: v(TL, '$29'), includes: ['CRM mapping', 'Playbooks'] },
      { name: 'Enterprise', monthly: v(TL, 'Custom pricing'), yearly: v(TL, 'Custom pricing'), includes: ['SSO/SCIM'] },
    ],
    pricingNotes: [
      'A trial exists but its length is unknown. No affiliate program was seen.',
    ],
  },
  {
    id: 'fathom',
    name: 'Fathom',
    url: 'https://www.fathom.ai',
    pricingUrl: FA,
    tagline: 'AI notetaker that records, transcribes and summarizes video meetings.',
    schemaPrice: 20,
    freeTier: v(FA, 'Free: unlimited recordings and transcription, CRM sync for up to 3 users per domain'),
    entryMonthly: v(FA, '$20 (Premium, single user)', 'Team is listed at $19 per seat but requires at least 2 users.'),
    entryYearly: v(FA, '$16 per month (Premium, billed annually)', 'Team is $15 per seat billed annually (2-user minimum). The page says annual billing saves “25%+”.'),
    perSeat: v(FA, 'Per seat. Team and Business require a minimum of 2 users'),
    transcriptionLimits: v(FA, 'Unlimited recordings and transcription on Free', 'AI usage caps were not confirmed.'),
    maxMeetingLength: u(FA, null, 'Meeting length was not confirmed.'),
    storage: u(FA, null, 'Storage was not recorded.'),
    languages: u(FA, null, 'Languages were not confirmed.'),
    integrations: v(FA, 'Free: CRM sync for up to 3 users per domain. Business: CRM field sync'),
    compliance: v(FA, 'Team plan: HIPAA BAA', 'SSO was not recorded.'),
    trial: u(FA, 'Free trials exist; length unknown. 90-day guarantee', 'Trial length was not confirmed.'),
    bestFor: v(FA, 'Small teams that want unlimited free recordings and a HIPAA BAA on the Team plan', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(FA, '$0'), yearly: v(FA, '$0'), includes: ['Unlimited recordings and transcription', 'CRM sync for up to 3 users per domain'] },
      { name: 'Premium', monthly: v(FA, '$20'), yearly: v(FA, '$16'), includes: [] },
      { name: 'Team', monthly: v(FA, '$19 per seat'), yearly: v(FA, '$15 per seat'), minSeats: 2, includes: ['HIPAA BAA'] },
      { name: 'Business', monthly: v(FA, '$34 per seat'), yearly: v(FA, '$25 per seat'), minSeats: 2, includes: ['CRM field sync'] },
      { name: 'Enterprise', monthly: v(FA, 'Annual billing only'), yearly: v(FA, '$35', 'Listed as $35, annual only.'), includes: [] },
    ],
    pricingNotes: [
      'Team and Business require a minimum of 2 users. The page says annual billing saves “25%+”.',
      'Free trials exist but their length is unknown; a 90-day guarantee is listed. AI caps, meeting length and languages were not confirmed.',
    ],
  },
  {
    id: 'readai',
    name: 'Read.ai',
    url: 'https://www.read.ai',
    pricingUrl: RD,
    tagline: 'AI meeting assistant with summaries and meeting analytics.',
    schemaPrice: 19.75,
    freeTier: v(RD, 'Free: 5 meetings a month, 1-hour maximum'),
    entryMonthly: v(RD, '$19.75 (Pro)'),
    entryYearly: v(RD, '$15 per month (Pro, billed annually)'),
    perSeat: v(RD, 'Per license. Enterprise+ requires 5 or more licenses'),
    transcriptionLimits: v(RD, '5 meetings a month (Free); unlimited meetings (Pro)', 'AI caps were not confirmed.'),
    maxMeetingLength: v(RD, '1 hour (Free); 4 hours (Pro); 8 hours (Enterprise+)'),
    storage: u(RD, null, 'Storage was not confirmed.'),
    languages: u(RD, null, 'Languages were not confirmed.'),
    integrations: u(RD, null, 'CRM/integrations were not recorded.'),
    compliance: v(RD, 'Enterprise+: HIPAA', 'SSO was not recorded.'),
    trial: v(RD, 'No trial'),
    bestFor: v(RD, 'Teams that need very long meetings (up to 8 hours on Enterprise+) or want to start free with a 1-hour cap', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(RD, '$0'), yearly: v(RD, '$0'), includes: ['5 meetings a month', '1-hour maximum'] },
      { name: 'Pro', monthly: v(RD, '$19.75'), yearly: v(RD, '$15'), includes: ['Unlimited meetings', '4 hours per meeting'] },
      { name: 'Enterprise', monthly: v(RD, '$29.75'), yearly: v(RD, '$22.50'), includes: [] },
      { name: 'Enterprise+', monthly: v(RD, '$39.75'), yearly: v(RD, '$29.75'), minSeats: 5, includes: ['HIPAA', '8 hours per meeting'] },
    ],
    pricingNotes: [
      'Enterprise+ requires 5 or more licenses. No trial was shown. No affiliate program was seen.',
      'AI caps, languages and storage were not confirmed.',
    ],
  },
];

/** Numeric mirrors keyed by `toolId/planName`. Prices are per seat per month in USD. */
const NUMERIC: Record<string, Partial<Plan>> = {
  'fireflies/Free': { maxMeetingMinutes: 120 },
  'fireflies/Pro': { monthlyUsd: 18, yearlyUsd: 10 },
  'fireflies/Business': { monthlyUsd: 29, yearlyUsd: 19, maxMeetingMinutes: 180 },
  'fireflies/Enterprise': { yearlyUsd: 39, annualOnly: true, maxMeetingMinutes: 240 },
  'otter/Basic': { maxMeetingMinutes: 30 },
  'otter/Pro': { monthlyUsd: 16.99, yearlyUsd: 8.33, promoAnnual: true, maxMeetingMinutes: 90 },
  'otter/Business': { monthlyUsd: 24, yearlyUsd: 19.99, promoAnnual: true, maxMeetingMinutes: 240, maxSeats: 25 },
  'tldv/Free': { maxMeetingMinutes: 180 },
  'tldv/Pro': { monthlyUsd: 29, yearlyUsd: 18 },
  'tldv/Business': { monthlyUsd: 39, yearlyUsd: 29 },
  'fathom/Premium': { monthlyUsd: 20, yearlyUsd: 16 },
  'fathom/Team': { monthlyUsd: 19, yearlyUsd: 15 },
  'fathom/Business': { monthlyUsd: 34, yearlyUsd: 25 },
  'fathom/Enterprise': { yearlyUsd: 35, annualOnly: true },
  'readai/Free': { maxMeetingMinutes: 60 },
  'readai/Pro': { monthlyUsd: 19.75, yearlyUsd: 15, maxMeetingMinutes: 240 },
  'readai/Enterprise': { monthlyUsd: 29.75, yearlyUsd: 22.5 },
  'readai/Enterprise+': { monthlyUsd: 39.75, yearlyUsd: 29.75, maxMeetingMinutes: 480 },
};
for (const t of TOOLS) for (const p of t.plans) Object.assign(p, NUMERIC[`${t.id}/${p.name}`] ?? {});

/** Free-plan caps (all verified 2026-12-05 unless listed in `unconfirmed`). */
const FREE_CAPS: Record<string, FreeCaps> = {
  fireflies: { planName: 'Free', maxMeetingMinutes: 120, storageMinutes: 400, aiCredits: 20, unconfirmed: [] },
  otter: { planName: 'Basic', maxMeetingMinutes: 30, monthlyMinutes: 300, uploadsTotal: 3, conversationsKept: 25, unconfirmed: [] },
  tldv: { planName: 'Free', maxMeetingMinutes: 180, aiNotesMeetings: 10, uploadsTotal: 5, retentionMonths: 3, unconfirmed: [] },
  fathom: { planName: 'Free', maxMeetingMinutes: null, unconfirmed: ['meeting length limit', 'AI usage caps'] },
  readai: { planName: 'Free', maxMeetingMinutes: 60, meetingsPerMonth: 5, unconfirmed: ['AI usage caps', 'storage'] },
};
for (const t of TOOLS) t.freeCaps = FREE_CAPS[t.id];

export const toolById = (id: string) => {
  const t = TOOLS.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown tool id: ${id}`);
  return t;
};
export const planOf = (tool: Tool, name: string): Plan => {
  const p = tool.plans.find((x) => x.name === name);
  if (!p) throw new Error(`Missing plan "${name}" on ${tool.id}`);
  return p;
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
