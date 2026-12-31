/**
 * Tool + pricing data for AI meeting assistants / note-takers.
 *
 * RULES
 *  - Never invent a figure. Every figure is a `Fig` carrying a status, a source URL and a check date.
 *  - status 'verified' = read on the vendor's official page in a browser on `checked`. Check dates are per tool
 *    (CHECKED_BY_TOOL): all five tools were re-checked on their official pricing pages on 2026-12-13 (see VERIFIED_UPDATES_DEC13; previous checks VERIFIED_UPDATES_DEC12, _DEC11, _DEC10, _DEC9, _DEC8 and _DEC7).
 *    A figure that a re-check could not re-read keeps its last confirmed date via an explicit `checked` override (e.g. tl;dv Business monthly on 2026-12-13).
 *    Owner-verified details from 2026-12-06 that the pricing pages do not show (trial lengths, Fathom languages and Ask Fathom limit,
 *    Read.ai language list) keep 'verified' with a note saying so; anything contradicted or unclear on 2026-12-07 is 'verify'.
 *  - status 'verify'   = NOT confirmed. `value` is null (rendered "Not confirmed") or worded cautiously.
 *  - Prices are USD. Annual prices are the effective per-month price billed annually, unless a note says otherwise.
 *  - 2026-12-06: Bryan-verified updates were merged in two batches (VERIFIED_UPDATES_DEC6 and VERIFIED_UPDATES_DEC6_BATCH2).
 *    tl;dv and Read.ai were also re-read on their official pricing pages the same day.
 *  - No matrix or plan-price figures remain on status 'verify'. Residual caveats that are not inventable figures
 *    (Read.ai Free storage and AI usage caps; Fireflies credit-use-per-summary) stay as free-plan checker notes.
 */
/** Most recent pricing check across all tools (used for "last pricing check" lines). Per-tool dates: CHECKED_BY_TOOL. */
export const CHECKED = '2026-12-31';
/** Per-tool browser check dates. */
export const CHECKED_BY_TOOL: Record<string, string> = {
  fireflies: '2026-12-31',
  otter: '2026-12-31',
  fathom: '2026-12-31',
  tldv: '2026-12-31',
  readai: '2026-12-31',
};
export type Status = 'verified' | 'verify';

export interface Fig {
  value: string | null;   // null = not confirmed; never guess
  status: Status;
  source: string;         // URL the figure came from
  checked: string;        // ISO date
  note?: string;
}

const mk = (status: Status) => (source: string, value: string | null, note?: string): Fig =>
  ({ value, status, source, checked: CHECKED_BY_SOURCE[source] ?? CHECKED, ...(note ? { note } : {}) });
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
  firstYearPromoYearlyUsd?: number; // stacked first-year promo price per seat per month, when a vendor shows one; never used as the regular price (none shown on 2026-12-07)
  maxMeetingMinutes?: number; // verified per-meeting recording limit (absent = not confirmed)
  maxSeats?: number;         // verified member cap, when listed
  unlimitedMeetingLength?: boolean; // verified: no per-meeting length cap (Fathom)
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
  weeklyRecordings?: number;          // weekly web recording capacity (tl;dv)
  extraNotes?: string[];              // verified caveats shown as notes in the checker
  unconfirmed: string[];
}

export interface Tool {
  id: string;
  name: string;
  url: string;
  pricingUrl: string;
  checked?: string;       // browser check date for this tool (set from CHECKED_BY_TOOL)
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
/** Secondary tools (comparison pages only; not in the homepage matrix, picker or calculators). */
const CB = 'https://circleback.ai/pricing';
const MG = 'https://meetgeek.ai/pricing';
const AA = 'https://www.assemblyai.com/pricing';
const SB = 'https://www.sembly.ai/pricing/';
const AV = 'https://www.avoma.com/pricing';
const CHECKED_BY_SOURCE: Record<string, string> = {
  [FF]: '2026-12-13',
  [OT]: '2026-12-13',
  [TL]: '2026-12-13',
  [FA]: '2026-12-13',
  [RD]: '2026-12-13',
  [CB]: '2026-12-16',
  [MG]: '2026-12-16',
  [AA]: '2026-12-20',
  [SB]: '2026-12-20',
  [AV]: '2026-12-20',
};

/** Vendor details Bryan verified on 2026-12-06 (kept verbatim for the audit trail; the figures below are merged into TOOLS). */
export const VERIFIED_UPDATES_DEC6 = {
  fireflies: {
    seatMinimum: '1 seat minimum on Pro ($10/mo annual, $18/mo monthly) and Business ($19/mo annual, $29/mo monthly); teams over 50 contact sales',
    freeTranscriptionNote: 'Unlimited transcription requires Auto-Join enabled (shared bot, Chrome extension, or mobile); manual uploads/no Auto-Join cap at 3 free transcriptions plus sign-up credits',
    freeTrial: '7-day free trial of Business (credit card required)',
    verifyFlagsCleared: ['freeTrial', 'seatMinimum', 'freeTranscriptionAsterisk'],
  },
  otter: {
    regularAnnualPro: '$8.33/user/mo ($99.96/yr) is regular annual Pro pricing; Cyber Monday banner stacks an extra 50% first-year promo ($4.17/user/mo)',
    regularAnnualBusiness: '$19.99/user/mo billed annually ($30/user/mo regular monthly)',
    freeTrial: 'No timed free trial (uses free-forever Basic tier)',
    enterpriseLimits: 'Custom / Unlimited meeting length and storage (Business already includes unlimited storage and 4-hour max conversation length)',
    verifyFlagsCleared: ['regularAnnualPrice', 'freeTrial', 'enterpriseMeetingCap', 'businessEnterpriseStorage'],
  },
  fathom: {
    maxMeetingLength: 'Unlimited (no meeting-length cap on Free or paid plans)',
    aiUsageCaps: 'Free caps custom meeting summary templates (15+ templates) at first 5 calls/month (reverts to basic General template after 5 calls) and limits monthly Ask Fathom AI queries; unlimited on paid plans',
    languages: '38 languages (English + 38 non-English languages across all plans)',
    freeTrial: '30-day free trial of Premium features on sign-up (auto-downgrades to Free Forever; plus 90-day money-back guarantee on paid plans)',
    verifyFlagsCleared: ['maxMeetingLength', 'aiUsageCaps', 'languages', 'trialLength'],
    // Checked against Fathom's own pages on 2026-12-06: its help center lists 38 transcript languages INCLUDING English (not 38 + English),
    // and fathom.ai/features says transcripts and summaries run natively in 7 languages with Ask Fathom translating into 29 more.
    languagesCheck: 'Help center table lists 38 languages including English; fathom.ai/features: 7 native languages + 29 via Ask Fathom translation',
  },
} as const;


/** Second batch of vendor details Bryan verified on 2026-12-06 (appended to the audit trail; merged into TOOLS below). */
export const VERIFIED_UPDATES_DEC6_BATCH2 = {
  tldv: {
    freeTrial: '14-day free trial of Pro/Business features (no credit card required; auto-downgrades to Free Forever)',
    affiliateNote: "Remove 'No affiliate program was seen' note; tl;dv Affiliate Program at https://tldv.io/partner-programs/, not yet applied",
    verifyFlagsCleared: ['trialLength'],
  },
  fathom: {
    askFathomFreeLimit: '10 Ask Fathom AI queries per month on Free (plus 5 calls/month cap on custom summary templates); unlimited on paid plans',
    verifyFlagsCleared: ['askFathomAiLimit'],
  },
  readAi: {
    languages: '20+ languages (English, Spanish, French, German, Portuguese, Italian, Dutch, Russian, Japanese, Korean, Mandarin, Cantonese, Arabic, Hindi, Turkish, Polish, Swedish, Danish, Norwegian, and Finnish)',
    verifyFlagsCleared: ['languageCount'],
  },
} as const;

/** Pricing-page re-check on 2026-12-07 (~10:30 AM PT, real browser, read-only). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC7 = {
  pricesUnchanged: 'All plan prices for Fireflies, Otter, tl;dv, Fathom and Read.ai matched the 2026-12-06 figures.',
  otter: 'Annual prices are no longer shown with a Cyber Monday / first-time promo (annual tab: Pro “save 51%”, Business “save 33%”). The only promo is 20% off for 3 months on MONTHLY Business ($30 list -> $24) for first-time subscribers, no end date. The $4.17 first-year Pro promo mirror was removed.',
  tldv: 'CRM field mapping now starts at Pro (was listed as Business). Ask AI caps added (Free 5 single + 5 multi-meeting queries; Pro unlimited single-meeting, 5 multi-meeting). Trial length not shown (FAQ says a trial exists; a page link references a 7-day trial), so the 14-day figure from 2026-12-06 is now status verify. SOC 2 compliant confirmed; HIPAA not shown.',
  fathom: 'CRM sync capped at 3 users per domain on Free, Premium and Team; Business and Enterprise get unlimited CRM users plus CRM field sync and Deal View. Paid Ask Fathom is “Unlimited for My Calls”; team-call lookback depends on plan tier. Trial length and languages are not on the pricing page (owner-verified 2026-12-06).',
  readai: 'Free: no file uploads. Volume discounts: 100+ licenses 10%, 500+ 15%, 1,000+ 20%. Card says file upload credits, table says minutes. Languages: Free card says 20+, table says 16+.',
  fireflies: 'SOC 2 Type II and GDPR on all plans; dedicated account manager for teams above 10 seats; volume discounts above 50 members. A Free-plan AI-credit number and the trial were not shown on 2026-12-07.',
} as const;

/** Pricing-page re-check on 2026-12-08 (real browser, read-only). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC8 = {
  pricesUnchanged: 'All plan prices for Fireflies, Otter, tl;dv, Fathom and Read.ai matched the 2026-12-07 figures.',
  otter: 'Annual tab: Pro $8.33 “save 51%”, Business $19.99 “save 33%”; no Cyber Monday, first-time or limited-time wording on annual prices. Monthly Business shows $30 struck through and $24 with a “20% off for 3 months*” tag. The table footnote “+ Offer valid for first-time subscribers only” could not be matched to a specific price. Meeting-length table lists Enterprise at 4 hours (was recorded as custom / unlimited from the 2026-12-06 owner check).',
  tldv: 'CRM field mapping and CRM integrations were listed under Business on 2026-12-08 (the 2026-12-07 read had placed CRM field mapping at Pro). Pro lists 5,000+ integrations via Zapier, MCP server, API and webhooks. Trial length still not shown. The page contained hidden text addressed to AI agents; it was not followed and nothing from it is used.',
  fireflies: 'Free plan lists 20 AI credits again (not shown on 2026-12-07). Trial terms not shown. No discount promo; the top banner is a product announcement.',
  fathom: 'No changes. Trial length and languages are still not on the pricing page (owner-verified 2026-12-06).',
  readai: 'No changes. FAQ confirms no refunds. Banner is a product announcement (Claude Connector / ChatGPT App / MCP Server), not a promo.',
} as const;

/** Pricing-page re-check on 2026-12-09 (real browser, read-only). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC9 = {
  pricesUnchanged: 'All plan prices for Fireflies, Otter, tl;dv, Fathom and Read.ai matched the 2026-12-08 figures. No price was changed.',
  otter: 'Annual tab: Pro $8.33 “save 51%”, Business $19.99 “save 33%”; no Cyber Monday or first-time annual promo. Comparison table on the monthly tab: Pro $16.99, Business $24. The plan-card text did not refresh when switching to Monthly, so the $30 struck-through list price and the “20% off for 3 months” tag recorded on 2026-12-08 could be neither re-confirmed nor ruled out; the $30 regular monthly price keeps its 2026-12-08 check date. The footnote “+ Offer valid for first-time subscribers only” is still shown without a specific price. New detail: concurrent meetings 1 (Basic), 2 (Pro), 3 (Business and Enterprise); Enterprise lists custom integrations (CRM, dialers), API and webhooks.',
  tldv: 'No price changes. CRM integrations and field mapping still listed under Business (Enterprise adds organization scope). Trial length still not shown; HIPAA not shown. The page carried a hidden meta tag addressed to AI agents; it was not followed and nothing from it is used.',
  fireflies: 'No changes. Free lists 20 AI credits and a 2-hour recording limit; trial terms not shown; no price promo (top banner is a product announcement).',
  fathom: 'No changes. Team and Business still require 2 users; trial length and languages still not on the pricing page (owner-verified 2026-12-06).',
  readai: 'No changes. Enterprise+ still requires 5+ licenses; volume discounts 100+ 10%, 500+ 15%, 1,000+ 20%.',
} as const;

/** Pricing-page re-check on 2026-12-10 (real browser, read-only, logged out). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC10 = {
  pricesUnchanged: 'Every plan price that was captured matched the 2026-12-09 figures. No price changed. Fathom Premium monthly ($20) was not captured on 2026-12-10 and keeps its 2026-12-09 check date; Otter Student pricing was not captured and keeps its 2026-12-09 check date.',
  otter: 'Annual tab: Pro $8.33 “save 51%”, Business $19.99 “save 33%”; no Cyber Monday or first-time annual promo shown. Monthly Business shows $30 struck through and $24 labelled “20% off for 3 months+” (no end date), so the $30 regular monthly price is re-confirmed (check date 2026-12-08 -> 2026-12-10) and $24 stays a labelled promotion. CRM sync user limits: the 2026-12-10 read showed a “5 users” note next to Salesforce/HubSpot on Pro and “unlimited CRM-synced users” on Business, which contradicts the 1-user (Pro) / 5-user (Business) figures recorded since 2026-12-06 (the 2026-12-09 table read was column-ambiguous). The per-plan counts are therefore set to status verify and are no longer quoted. Enterprise: SSO/SCIM (100-user minimum license) and HIPAA add-on re-confirmed.',
  tldv: 'No price changes. CRM integrations (personal scope) were listed on Pro; CRM field mapping (personal + team scope) on Business. Trial length still not shown (stays verify); HIPAA not shown.',
  fireflies: 'No changes to prices or caps. Business also lists Multi-language Mode, conversation intelligence and team analytics (added to the Business plan details). Trial terms not shown; no price promo.',
  fathom: 'No changes to captured prices (Premium annual $16, Team $15/$19, Business $25/$34, Enterprise $35 annual only; 2-user minimum on Team and Business; 90-day guarantee). Premium monthly price not captured.',
  readai: 'No changes. Enterprise+ still requires 5+ licenses; Free card says 20+ languages, table says 16+.',
} as const;

/** Pricing-page re-check on 2026-12-11 (real browser, read-only, logged out). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC11 = {
  pricesUnchanged: 'All plan prices for Fireflies, Otter, tl;dv, Fathom and Read.ai matched the 2026-12-10 figures. No price changed. Fathom Premium monthly ($20) and Otter Student pricing ($13.59 monthly; $6.67 a month billed $79.99 a year) were captured again, so their check dates move from 2026-12-09 to 2026-12-11.',
  otter: 'Annual tab: Pro $8.33 “save 51%”, Business $19.99 “save 33%”, shown without any Cyber Monday, Black Friday or limited-time label (searched for cyber, black friday, limited, ends, promo). The regular annual prices are therefore listed with no promotion label; the Cyber Monday first-year promo was last seen on 2026-12-06. Monthly Business shows $30 struck through and $24 labelled “20% off for 3 months+”, with the footnote “+ Offer valid for first-time subscribers only” (no end date): $30 stays the regular monthly price and $24 a labelled first-time-subscriber promotion. CRM sync users: Basic 1 user, Pro 5 users, Business unlimited, the same per-plan counts read on 2026-12-10 (two consecutive reads agree), but because they contradict the 2026-12-06 to 2026-12-09 reads (1 user Pro, 5 users Business) the counts stay status verify and are not quoted until confirmed. Enterprise: SSO/SCIM (100-user minimum license) and HIPAA add-on re-confirmed.',
  tldv: 'No price changes (Pro $29/$18, Business $39/$29). CRM syncs: personal on Pro, personal + team on Business. Trial length still not shown (stays verify); HIPAA not shown. The page carried hidden text and an HTML comment addressed to AI agents/visitors; neither was followed and nothing from them is used.',
  fireflies: 'No changes (Pro $18/$10, Business $29/$19, Enterprise $39 annual only). Free lists 20 AI credits and a 2-hour recording limit; trial terms not shown; no price promo (“Save up to 44%” annual toggle only).',
  fathom: 'No changes (Premium $20/$16, Team $19/$15 and Business $34/$25 with a 2-user minimum, Enterprise $35 annual only; 90-day guarantee). Trial length, meeting cap and languages still not on the pricing page (owner-verified 2026-12-06).',
  readai: 'No changes (Pro $19.75/$15, Enterprise $29.75/$22.50, Enterprise+ $39.75/$29.75 with 5+ licenses; volume discounts 100+ 10%, 500+ 15%, 1,000+ 20%; no refunds).',
} as const;

/** Pricing-page re-check on 2026-12-12 (real browser, read-only, logged out). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC12 = {
  pricesUnchanged: 'Every plan price that was captured matched the 2026-12-11 figures. No price changed. Fathom Premium monthly ($20) was not captured on 2026-12-12 (only the annual $16 was shown; the toggle was finicky), so it keeps its 2026-12-11 check date.',
  otter: 'Annual tab: Pro $8.33 “save 51%”, Business $19.99 “save 33%”; no Cyber Monday or Black Friday banner or wording anywhere on the page, so the annual prices stay listed as regular prices with no promotion label. Monthly tab: Pro $16.99; Business $30 struck through and $24 labelled “20% off for 3 months+” (no end date): $30 stays the regular monthly price and $24 a labelled promotion. Footnotes: “+ Offer valid for first-time subscribers only” and a separate “*Offer valid only with an India-issued credit card”, neither tied to an annual price. Student/teacher Pro re-read: $6.67 a month billed $79.99 a year, $13.59 monthly. CRM sync: Pro again showed “5 users” next to Salesforce/HubSpot (third consecutive read), still status verify until the owner confirms. Enterprise: SSO/SCIM (100-user minimum license) and HIPAA add-on re-confirmed.',
  tldv: 'No price changes (Pro $29/$18, Business $39/$29). Free card listed AI limits as 10 meetings with AI notes and 10 Ask AI queries (the plan table previously itemized 5 single-meeting + 5 multi-meeting queries; recorded as observed, figures unchanged). The summary read listed CRM integrations under Business and 5,000+ Zapier integrations, MCP, API and webhooks under Pro, without itemizing CRM scope per plan, so the per-plan CRM wording is unchanged. Trial length still not shown (stays verify); HIPAA not shown. The page carried hidden text addressed to AI agents; it was not followed and nothing from it is used.',
  fireflies: 'No changes (Pro $18/$10, Business $29/$19, Enterprise $39 annual only). Free lists 20 AI credits and a 2-hour recording limit; trial terms not shown; no price promo (“Save up to 44%” annual toggle only; top banner is a product announcement).',
  fathom: 'Captured prices unchanged (Premium annual $16, Team $19/$15 and Business $34/$25 with a 2-user minimum, Enterprise $35 annual only; 90-day guarantee). Premium monthly not captured. Trial length and languages still not on the pricing page (owner-verified 2026-12-06).',
  readai: 'No changes (Pro $19.75/$15, Enterprise $29.75/$22.50, Enterprise+ $39.75/$29.75 with 5+ licenses; volume discounts 100+ 10%, 500+ 15%, 1,000+ 20%; no refunds).',
} as const;

/** Pricing-page re-check on 2026-12-13 (real browser, read-only, logged out). Changes merged into TOOLS below. */
export const VERIFIED_UPDATES_DEC13 = {
  pricesUnchanged: 'Every plan price that was captured matched the 2026-12-12 figures. No price changed. Fathom Premium monthly ($20) was captured again, so its 2026-12-11 check-date override was removed (now 2026-12-13). tl;dv Business monthly ($39) was not captured on 2026-12-13 (the monthly toggle read stopped at Pro), so it keeps its 2026-12-12 check date via an explicit override.',
  otter: 'Annual tab (default, “save 51%” toggle badge): Pro $8.33 “save 51%”, Business $19.99 “save 33%”; no Cyber Monday or first-year wording anywhere on the page, so the annual prices stay listed as regular prices. Monthly: Pro $16.99 (no label); Business $30 struck through and $24 labelled “20% off for 3 months+” (promotion). The footnote “+ Offer valid for first-time subscribers only” is shown, but no plan card or price visibly carries the “+” marker, so which price it applies to cannot be told from the page. The separate India-issued-credit-card footnote seen on 2026-12-12 was not reported on 2026-12-13. Student/teacher Pro: $6.67 a month billed $79.99 a year, $13.59 monthly. CRM sync read 1 user (Basic), 5 (Pro), unlimited (Business and Enterprise) again; still status verify because it contradicts the 2026-12-06 to 2026-12-09 reads. Enterprise: SSO/SCIM (100-user minimum license) and HIPAA add-on re-confirmed.',
  tldv: 'No price changes among captured prices (Free $0, Pro $29 monthly / $18 annual, Business $29 annual). Business monthly was not captured (keeps $39 with its 2026-12-12 check date). Free: 10 meetings with AI notes, 10 Ask AI queries, retention up to 3 months, 5 uploads; 3-hour recording limit on all plans; weekly web recordings 40/80/120/500. Trial offered (FAQ), length still not shown (stays verify); HIPAA not shown.',
  fireflies: 'No changes (Pro $18/$10, Business $29/$19, Enterprise $39 annual only). Free lists 20 AI credits, 400 minutes of storage per team and a 2-hour recording limit; trial terms not shown; no price promo (“Save up to 44%” annual toggle only; top banner is a product announcement).',
  fathom: 'No changes (Premium $20 monthly / $16 annual, re-captured; Team $19/$15 and Business $34/$25 with a 2-user minimum; Enterprise $35 annual only; 90-day guarantee on every plan card). Trial length and languages still not on the pricing page (owner-verified 2026-12-06).',
  readai: 'No price changes (Pro $19.75/$15, Enterprise $29.75/$22.50, Enterprise+ $39.75/$29.75 with 5+ licenses; volume discounts 100+ 10%, 500+ 15%, 1,000+ 20%). Languages are inconsistent on the page again: the plan cards say “20+ languages supported” while the comparison table says “Support for 16+ Languages”; the languages cell now states both.',
} as const;

/** Partial pricing-page re-check on 2026-12-15 for the /fireflies-vs-otter/ refresh (task #36): Fireflies.ai and Otter.ai only,
 *  official pricing pages fetched (page HTML/text, logged out). tl;dv, Fathom and Read.ai were NOT re-checked, so CHECKED and
 *  CHECKED_BY_TOOL stay 2026-12-13 and this date is not added to RECHECKS on /pricing-changes/ (that list means all five tools). */
export const VERIFIED_UPDATES_DEC15 = {
  pricesUnchanged: 'Fireflies.ai and Otter.ai plan prices matched the 2026-12-13 figures. No price changed.',
  fireflies: 'No changes: Free $0 (400 mins storage/team, 20 AI credits); Pro $18 monthly / $10 per seat billed annually; Business $29 / $19; Enterprise $39 per seat, annual only (SSO + SCIM, HIPAA-ready with BAA). Annual toggle badge “Save up to 44%”. Recording limit row: 2 hours (Free, Pro), 3 hours (Business), 4 hours (Enterprise).',
  otter: 'No list-price changes: Pro $16.99 monthly / $8.33 annual (“save 51%”); Business $30 monthly shown next to $24 “20% off for 3 months” (promotion) / $19.99 annual (“save 33%”); Enterprise custom; Student/teacher Pro $6.67/month billed $79.99 a year or $13.59 monthly (pricing FAQ). NEW on 2026-12-15: a site banner “2027 Head Start Sale: 40% off Pro annual and Business annual” with Claim links that apply promo codes, “Subject to Otter.ai General Promotional Offer Terms”; the plan cards still showed $8.33 and $19.99, so no sale price is listed. Asterisked lower prices ($8.49* monthly Pro, $4.17* annual Pro, “save 50%”) are tied to the footnote “*Offer valid only with an India-issued credit card” and are not used.',
} as const;

/** Pricing-page check on 2026-12-16 for the new /fathom-vs-circleback/ and /tldv-vs-meetgeek/ pages (task #47). Official pricing
 *  pages fetched logged out (page HTML/text; tl;dv's app-rendered page via a rendered fetch). Fireflies.ai, Otter.ai and Read.ai were
 *  NOT re-checked and tl;dv monthly prices were not shown, so CHECKED and CHECKED_BY_TOOL for the five core tools stay unchanged and
 *  this date is not added to RECHECKS on /pricing-changes/ (that list means all five tools). Circleback and MeetGeek are new
 *  secondary tools (EXTRA_TOOLS), first recorded today. */
export const VERIFIED_UPDATES_DEC16 = {
  pricesUnchanged: 'Fathom plan prices and tl;dv annual prices matched the 2026-12-13 figures. No price changed.',
  fathom: 'fathom.video/pricing redirects to www.fathom.ai/pricing. No changes: Free $0; Premium $20 monthly / $16 annual per user; Team $19 / $15 (2-user minimum); Business $34 / $25 (2-user minimum); Enterprise $35 per user, annual only. Annual toggle “save 25%+”; 90-day guarantee on paid plans.',
  tldv: 'Annual tab only: Pro $18 and Business $29 per seat per month billed annually (matched); Enterprise custom. Annual toggle “UP TO 40% OFF”. Monthly prices ($29 Pro, $39 Business) were not shown in the fetched page, so they keep their earlier check dates. Free plan: unlimited recordings and transcription in 100+ languages, retention up to 3 months, AI notes for 10 meetings, 5 uploads, 3-hour recording limit, 40 web recordings a week.',
  circleback: 'First record. Free $0; Pro $18 monthly / $15 yearly per user; Business $29 / $25; Enterprise $35 per user per month, yearly billing only, with automatic volume discounts. The page opens on the Yearly tab ($15 / $25 / $35, matching the FAQ: 50 users cost $9,000 a year on Pro, $15,000 on Business, $21,000 on Enterprise); the monthly prices come from the same page’s plan-price data behind the Monthly toggle. 30% non-profit and 50% student education discounts.',
  meetgeek: 'First record. Basic free; Pro $15.99 monthly / $9.99 per user per month billed yearly; Business $27 / $17; Enterprise custom. Promotion shown: “BLACK FRIDAY 30% OFF Pro & Business — 12 Months”, code BLACKFRIDAY2026, for new monthly and annual subscriptions (countdown shown; not used as a price). Startups, non-profits and educational organizations: 30% lifetime discount.',
} as const;

const OTTER_PROMO_NOTE = 'Regular annual price (annual tab: “save 51%”), checked 2026-12-13 and shown without a promotion label. The Cyber Monday first-year promotion seen on 2026-12-06 has not been shown on any check since 2026-12-07 (latest 2026-12-13).';
const FF_FREE_NOTE = 'Unlimited transcription requires Auto-Join to be enabled (shared bot, Chrome extension or mobile app). Manual uploads, or no Auto-Join, are capped at 3 free transcriptions plus sign-up credits.';
const FA_FREE_AI = 'Free caps custom meeting summary templates (15+ templates) at the first 5 calls a month, then reverts to the basic General template, and limits monthly Ask Fathom AI queries to 10; both are unlimited on paid plans.';

export const TOOLS: Tool[] = [
  {
    id: 'fireflies',
    name: 'Fireflies.ai',
    url: 'https://fireflies.ai',
    pricingUrl: FF,
    tagline: 'AI meeting assistant that records, transcribes and summarizes online meetings. Priced per seat.',
    schemaPrice: 18,
    freeTier: v(FF, '$0: unlimited transcription with Auto-Join enabled (3 free transcriptions plus sign-up credits for manual uploads), 400 minutes of storage per team, 20 AI credits, limited AI summaries, 2-hour recording limit', FF_FREE_NOTE + ' The Free plan listed 20 AI credits on 2026-12-06, 2026-12-08, 2026-12-09, 2026-12-10, 2026-12-11, 2026-12-12 and 2026-12-13 (not shown on 2026-12-07).'),
    entryMonthly: v(FF, '$18 per seat (Pro)'),
    entryYearly: v(FF, '$10 per seat (Pro, billed annually)'),
    perSeat: v(FF, 'Priced per seat; 1-seat minimum on Pro and Business; teams over 50 members contact sales'),
    transcriptionLimits: v(FF, 'Unlimited on Free with Auto-Join enabled (3 free transcriptions plus sign-up credits for manual uploads or without Auto-Join); unlimited on Pro. AI credits: 20 Free and Pro, 30 Business, 50 Enterprise'),
    maxMeetingLength: v(FF, 'Recording limit: 2 hours Free and Pro, 3 hours Business, 4 hours Enterprise'),
    storage: v(FF, '400 minutes per team (Free); 8,000 minutes per seat (Pro); unlimited (Business and Enterprise)'),
    languages: v(FF, '100+ languages (English primary; Spanish, French, Portuguese, Italian and 100+ others in beta)'),
    integrations: v(FF, 'Unlimited integrations on Pro; CRM integrations on premium tiers starting with Pro (per the pricing FAQ)'),
    compliance: v(FF, 'SOC 2 Type II and GDPR on all plans. Enterprise: SSO + SCIM, HIPAA with BAA, private storage and custom retention ($39 per seat, annual only)'),
    trial: v(FF, '7-day free trial of Business (credit card required)', 'Owner-verified 2026-12-06; the pricing page did not show trial terms on 2026-12-07, 2026-12-08, 2026-12-09, 2026-12-10, 2026-12-11, 2026-12-12 or 2026-12-13.'),
    bestFor: v(FF, 'Small teams that want 100+ languages, a low annual Pro price, and SSO/SCIM plus a HIPAA BAA at a published Enterprise price', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(FF, '$0'), yearly: v(FF, '$0'), includes: ['Unlimited transcription with Auto-Join enabled (3 free transcriptions plus sign-up credits for manual uploads)', '400 minutes of storage per team', '20 AI credits', 'Limited AI summaries', '2-hour recording limit'] },
      { name: 'Pro', monthly: v(FF, '$18 per seat'), yearly: v(FF, '$10 per seat'), minSeats: 1, includes: ['Unlimited transcription', '8,000 minutes of storage per seat', '20 AI credits', 'Unlimited integrations (CRM integrations start at Pro)', '2-hour recording limit'] },
      { name: 'Business', monthly: v(FF, '$29 per seat'), yearly: v(FF, '$19 per seat'), minSeats: 1, includes: ['7-day free trial (credit card required)', 'Unlimited storage', '30 AI credits', '3-hour recording limit', 'Multi-language Mode', 'Conversation intelligence and team analytics'] },
      { name: 'Enterprise', monthly: v(FF, 'Annual billing only'), yearly: v(FF, '$39 per seat', 'Listed as $39 per seat, annual only.'), includes: ['SSO + SCIM', 'HIPAA-ready with BAA', 'Unlimited storage', '50 AI credits', '4-hour recording limit'] },
    ],
    pricingNotes: [
      'Fireflies is priced per seat with a 1-seat minimum on Pro and Business; teams over 50 members contact sales. 100+ languages are listed (English primary; most others in beta).',
      'Free transcription is unlimited only with Auto-Join enabled (shared bot, Chrome extension or mobile app); manual uploads or no Auto-Join are capped at 3 free transcriptions plus sign-up credits.',
      'Business has a 7-day free trial (credit card required). Enterprise ($39 per seat) is annual billing only.',
      'SOC 2 Type II and GDPR apply to all plans. Teams above 10 seats get a dedicated account manager, and volume discounts apply above 50 members.',
    ],
  },
  {
    id: 'otter',
    name: 'Otter.ai',
    url: 'https://otter.ai',
    pricingUrl: OT,
    tagline: 'AI meeting assistant for real-time transcription, summaries and meeting notes.',
    schemaPrice: 16.99,
    freeTier: v(OT, 'Basic (free): 300 minutes per user a month, 30 minutes per conversation, 3 lifetime imports, 25 most recent conversations, 20 AI Chat queries a month'),
    entryMonthly: v(OT, '$16.99 per user (Pro)'),
    entryYearly: v(OT, '$8.33 per user per month (Pro, billed annually; $99.96 a year)', OTTER_PROMO_NOTE),
    perSeat: v(OT, 'Per user. Workspaces: Basic and Pro up to 5 members, Business up to 25; Enterprise SSO/SCIM needs a 100-user minimum license'),
    transcriptionLimits: v(OT, '300 minutes per user a month (Basic); 1,200 (Pro); unlimited meetings plus 6,000 minutes of imported files per user a month (Business)'),
    maxMeetingLength: v(OT, '30 minutes per conversation (Basic); 90 minutes (Pro); 4 hours (Business and Enterprise)', 'The 2026-12-08 pricing-page table lists 4 hours for Enterprise; the 2026-12-06 owner check had recorded Enterprise as custom / unlimited.'),
    storage: v(OT, 'Basic keeps the 25 most recent conversations; unlimited storage on Pro and Business; custom / unlimited on Enterprise'),
    languages: v(OT, '17 languages'),
    integrations: u(OT, 'Salesforce, HubSpot and Zapier from Pro, subject to per-plan user limits (counts not confirmed). Enterprise: custom integrations (CRM, dialers), API and webhooks', 'Per-plan CRM-sync user counts are not confirmed: the 2026-12-10 and 2026-12-11 pricing-page reads both showed 1 user on Basic, 5 users on Pro and unlimited CRM-synced users on Business (the 2026-12-12 and 2026-12-13 reads again showed 5 users on Pro), contradicting the 1-user (Pro) / 5-user (Business) figures recorded from 2026-12-06 to 2026-12-09. Kept as verify until the owner confirms. Check Otter’s pricing table before buying for CRM sync.'),
    compliance: v(OT, 'Enterprise (custom pricing): SSO/SCIM and domain capture with a 100-user minimum license; HIPAA as an add-on'),
    trial: v(OT, 'No timed free trial (the free-forever Basic plan is the way to try it)'),
    bestFor: v(OT, 'Teams of up to 25 that need long meetings (4 hours on Business) and Salesforce/HubSpot integrations, or students and teachers (a $6.67/month plan billed annually)', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Basic', monthly: v(OT, '$0'), yearly: v(OT, '$0'), includes: ['300 minutes per user a month', '30 minutes per conversation', '3 lifetime imports', '25 most recent conversations', '20 AI Chat queries a month', 'Up to 5 workspace members'] },
      { name: 'Pro', monthly: v(OT, '$16.99 per user'), yearly: v(OT, '$8.33 per user ($99.96 a year)', OTTER_PROMO_NOTE), includes: ['1,200 minutes per user a month', '90 minutes per conversation', '10 imports a month', 'Unlimited storage', '50 AI Chat queries a month', 'Salesforce/HubSpot/Zapier integrations (user limits apply; count not confirmed)', 'Up to 5 workspace members'] },
      {
        name: 'Business',
        monthly: v(OT, '$30 per user', 'Regular monthly (list) price, re-confirmed 2026-12-13: shown struck through next to a promotion of $24 per user per month labelled “20% off for 3 months” (no end date shown). A page footnote says “+ Offer valid for first-time subscribers only”, but no price visibly carries the “+” marker. Promotion only; budget on $30 after the first 3 months.'),
        yearly: v(OT, '$19.99 per user', 'Regular annual price (annual tab: “save 33%”), checked 2026-12-13. Shown without a promotion label.'),
        includes: ['Unlimited meetings', '6,000 minutes of imported files per user a month', '4 hours per conversation', '200 AI Chat queries a month', 'CRM sync (per-plan user limit not confirmed)', 'Up to 25 workspace members'],
      },
      { name: 'Enterprise', monthly: v(OT, 'Custom pricing'), yearly: v(OT, 'Custom pricing'), minSeats: 100, includes: ['4 hours per conversation (pricing-page table, 2026-12-08)', 'Unlimited workspace members', 'SSO/SCIM and domain capture (100-user minimum license)', 'HIPAA as an add-on'] },
      { name: 'Student', monthly: v(OT, '$13.59', 'Student/teacher 20% off Pro (.edu); re-read 2026-12-13.'), yearly: v(OT, '$6.67 per month, billed $79.99 a year', 'Student/teacher 20% off Pro (.edu); re-read 2026-12-13.'), includes: ['Pro for students and teachers'] },
    ],
    pricingNotes: [
      'Annual prices are regular prices: $8.33 per user per month for Pro ($99.96 a year, “save 51%”) and $19.99 for Business (“save 33%”). They are shown without any promotion label (no Cyber Monday or first-time annual promotion on any check from 2026-12-07 to 2026-12-13).',
      'Promotion seen 2026-12-15: a site banner read “2027 Head Start Sale: 40% off Pro annual and Business annual” (subject to Otter’s promotional offer terms, no end date shown). The annual plan cards still showed the regular $8.33 (Pro) and $19.99 (Business), so those stay the listed prices and no sale price is calculated here. Lower asterisked Pro prices on the page ($8.49 monthly, $4.17 annual) apply only with an India-issued credit card.',
      'Promotion: Business billed monthly is $30 per user list, shown struck through on 2026-12-13 next to $24 per user labelled “20% off for 3 months” (no end date). The page footnote “+ Offer valid for first-time subscribers only” is not visibly tied to any price (no price carries the “+” marker). On 2026-12-12 a separate footnote also said “Offer valid only with an India-issued credit card”, again without a specific price. Budget on $30 after the promo.',
      'CRM sync: Salesforce and HubSpot integrations start at Pro with per-plan user limits; the counts read on 2026-12-10, 2026-12-11, 2026-12-12 and 2026-12-13 (“5 users” on Pro, unlimited CRM-synced users on Business) contradict earlier reads (1 and 5), so we do not quote a number yet.',
      'Concurrent meetings: 1 on Basic, 2 on Pro, 3 on Business and Enterprise (pricing-page table, 2026-12-09).',
      'Student/teacher Pro: $6.67 a month billed $79.99 a year, or $13.59 monthly. No timed free trial: Otter uses its free-forever Basic plan instead.',
    ],
  },
  {
    id: 'tldv',
    name: 'tl;dv',
    url: 'https://tldv.io',
    pricingUrl: TL,
    tagline: 'Meeting recorder with AI notes for online meetings.',
    schemaPrice: 29,
    freeTier: v(TL, 'Free: unlimited recordings and transcription in 100+ languages, retention up to 3 months, AI notes for 10 meetings, 5 uploads, 3-hour limit, 40 web recordings a week'),
    entryMonthly: v(TL, '$29 (Pro)'),
    entryYearly: v(TL, '$18 per month (Pro, billed annually)'),
    perSeat: v(TL, 'Per seat: any workspace member on a paid plan is a seat, and Free and paid members can share a workspace (tl;dv FAQ). No seat minimum is listed'),
    transcriptionLimits: v(TL, 'Unlimited recordings and transcription on Free; AI notes for 10 meetings on Free, unlimited on Pro. Ask AI: 5 single-meeting and 5 multi-meeting queries on Free; Pro unlimited single-meeting but 5 multi-meeting; Business and up unlimited. Weekly web recording capacity: 40 (Free), 80 (Pro), 120 (Business), 500 (Enterprise)', 'Ask AI caps per plan were last itemized in the plan table on 2026-12-09; the 2026-12-10 read listed Pro as “unlimited AI notes/credits” and Free with 5 Ask AI queries, without restating the Pro multi-meeting cap.'),
    maxMeetingLength: v(TL, '3-hour recording limit on every plan (Free, Pro, Business, Enterprise)'),
    storage: v(TL, 'Unlimited recording storage on every plan; data retention up to 3 months on Free, custom on paid plans'),
    languages: v(TL, '100+ languages'),
    integrations: v(TL, 'Free: email and calendar integrations. Pro: personal CRM integrations, 5,000+ integrations via Zapier, MCP server, API and webhooks. Business: CRM field mapping (personal and team scope), team-wide integrations and automations. Enterprise: organization-wide integrations', 'The pricing page does not name Salesforce or HubSpot. On 2026-12-10 and 2026-12-11 CRM integrations (personal scope) were listed on Pro and CRM field mapping (personal + team) on Business; the 2026-12-08 and 2026-12-09 reads had listed both under Business, and the 2026-12-07 read had placed field mapping at Pro.'),
    compliance: v(TL, 'Enterprise: custom SSO (SAML, OIDC) and SCIM. GDPR, SOC 2 and EU AI Act compliant, EU-hosted', 'HIPAA is not listed on the pricing page (2026-12-13).'),
    trial: u(TL, 'A trial of paid plans is offered (tl;dv FAQ); length not confirmed', 'On 2026-12-06 the site owner saw a 14-day Pro/Business trial with no credit card. On 2026-12-07 the pricing page gave no duration and a page link referenced a 7-day trial; on 2026-12-08, 2026-12-09, 2026-12-10, 2026-12-11, 2026-12-12 and 2026-12-13 the duration was still not shown, so the length is unconfirmed.'),
    bestFor: v(TL, 'Teams that want a generous free plan (unlimited recordings and transcription) and 100+ languages, or CRM field mapping and playbooks on Business', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(TL, '$0'), yearly: v(TL, '$0'), includes: ['Unlimited recordings and transcription in 100+ languages', 'Retention up to 3 months', 'AI notes for 10 meetings', '5 uploads', '3-hour limit', '40 web recordings a week'] },
      { name: 'Pro', monthly: v(TL, '$29'), yearly: v(TL, '$18'), includes: ['Unlimited AI notes', 'Unlimited single-meeting Ask AI (5 multi-meeting queries)', 'Unlimited uploads and storage', 'Personal CRM integrations', '5,000+ integrations', 'MCP server, API and webhooks', '80 web recordings a week'] },
      { name: 'Business', monthly: { ...v(TL, '$39', 'Last confirmed 2026-12-12; the Business monthly price was not captured on 2026-12-13 (the annual $29 was).'), checked: '2026-12-12' }, yearly: v(TL, '$29'), includes: ['Unlimited Ask AI', 'CRM field mapping and team integrations', 'Playbooks', 'Team-wide integrations and automations', 'No usage-based AI fees', '120 web recordings a week'] },
      { name: 'Enterprise', monthly: v(TL, 'Custom pricing'), yearly: v(TL, 'Custom pricing'), includes: ['Custom SSO and SCIM', '500 web recordings a week'] },
    ],
    pricingNotes: [
      'A trial of paid plans is offered, but its length was not shown on 2026-12-07, 2026-12-08, 2026-12-09, 2026-12-10, 2026-12-11, 2026-12-12 or 2026-12-13 (the owner saw 14 days with no credit card on 2026-12-06; a page link references 7 days). A seat is any workspace member on a paid plan; no seat minimum is listed. Weekly web-recording capacity is capped per plan (40 Free, 80 Pro, 120 Business, 500 Enterprise), and simultaneous meetings are capped at 2 on Free and 3 on Pro.',
      'Annual billing is labelled “up to 40% off”. A nonprofit/NGO discount is available on request.',
    ],
  },
  {
    id: 'fathom',
    name: 'Fathom',
    url: 'https://www.fathom.ai',
    pricingUrl: FA,
    tagline: 'AI notetaker that records, transcribes and summarizes video meetings.',
    schemaPrice: 20,
    freeTier: v(FA, 'Free: unlimited recordings and transcription, CRM sync for up to 3 users per domain, MCP for work domains up to 5 users per domain'),
    entryMonthly: v(FA, '$20 per user (Premium)', 'Premium monthly re-captured 2026-12-13. Team is listed at $19 per user but requires at least 2 users.'),
    entryYearly: v(FA, '$16 per user per month (Premium, billed annually)', 'Team is $15 per user billed annually (2-user minimum). The page says annual billing saves “25%+”.'),
    perSeat: v(FA, 'Per user. Team and Business require a minimum of 2 users'),
    transcriptionLimits: v(FA, 'Unlimited recordings and transcription (including Free). Free limits custom summary templates to the first 5 calls a month and caps Ask Fathom AI queries at 10 a month; on paid plans Ask Fathom is unlimited for your own calls, and team-call lookback depends on the plan', FA_FREE_AI + ' The pricing page labels both Free limits “Limited use”; the numbers are owner-verified (2026-12-06).'),
    maxMeetingLength: v(FA, 'Unlimited: no meeting-length cap on Free or paid plans'),
    storage: v(FA, 'Unlimited storage'),
    languages: v(FA, '38 transcript languages (English included; Fathom help center). Transcripts and summaries run natively in 7 languages, with Ask Fathom translating into 29 more', 'Checked against Fathom’s own help center and fathom.ai/features on 2026-12-06. The help-center table lists 38 languages including English, not 38 plus English.'),
    integrations: v(FA, 'Free, Premium and Team: CRM sync for up to 3 users per domain. Business and Enterprise: unlimited CRM-connected users, CRM field sync and Deal View. MCP: Free up to 5 users per work domain, Team unlimited'),
    compliance: v(FA, 'Team and Business: HIPAA with a standard BAA. Enterprise: SSO & Okta SCIM, eligible for a custom BAA'),
    trial: v(FA, '30-day free trial of Premium features on sign-up (auto-downgrades to Free Forever); 90-day money-back guarantee on paid plans', 'The 90-day guarantee is on the pricing page (2026-12-13); the 30-day trial is owner-verified (2026-12-06) and the pricing page does not state a trial length.'),
    bestFor: v(FA, 'Individuals and small teams that want unlimited free recordings and storage, and a HIPAA BAA from the Team plan', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(FA, '$0'), yearly: v(FA, '$0'), includes: ['Unlimited recordings, transcription and meeting length', 'Custom summary templates for the first 5 calls a month, then the basic General template', 'CRM sync for up to 3 users per domain', 'MCP for work domains (up to 5 users per domain)'] },
      { name: 'Premium', monthly: v(FA, '$20 per user'), yearly: v(FA, '$16 per user'), includes: ['Unlimited Ask Fathom for your own calls', 'CRM sync for up to 3 users per domain'] },
      { name: 'Team', monthly: v(FA, '$19 per user'), yearly: v(FA, '$15 per user'), minSeats: 2, includes: ['HIPAA with a standard BAA', 'Unlimited MCP users', 'CRM sync for up to 3 users per domain'] },
      { name: 'Business', monthly: v(FA, '$34 per user'), yearly: v(FA, '$25 per user'), minSeats: 2, includes: ['Unlimited CRM-connected users', 'CRM field sync', 'Deal View', 'Standard BAA'] },
      { name: 'Enterprise', monthly: v(FA, 'Annual billing only'), yearly: v(FA, '$35 per user', 'Listed as $35 per user, annual only.'), includes: ['SSO & Okta SCIM', 'Eligible for a custom BAA', 'Unlimited CRM-connected users, CRM field sync, Deal View'] },
    ],
    pricingNotes: [
      'Team and Business require a minimum of 2 users. The page says annual billing saves “25%+”. Paid plans carry a 90-day money-back guarantee. Storage is unlimited and there is no meeting-length cap.',
      'New sign-ups get a 30-day free trial of Premium features, then drop to Free Forever. On Free, custom summary templates cover only the first 5 calls a month and Ask Fathom is limited to 10 queries a month; paid plans are unlimited.',
      '38 transcript languages (English included); native transcripts and summaries in 7, plus Ask Fathom translation into 29 more.',
      'Programs listed on the pricing page: up to 2 years free for startups in select VC/accelerator portfolios, 10 free seats for nonprofits, and Business free for teams switching from Gong.',
    ],
  },
  {
    id: 'readai',
    name: 'Read.ai',
    url: 'https://www.read.ai',
    pricingUrl: RD,
    tagline: 'AI meeting assistant with summaries and meeting analytics.',
    schemaPrice: 19.75,
    freeTier: v(RD, 'Free: 5 meetings a month, 1-hour maximum, no file uploads'),
    entryMonthly: v(RD, '$19.75 (Pro)'),
    entryYearly: v(RD, '$15 per month (Pro, billed annually)'),
    perSeat: v(RD, 'Per license; every license in a workspace must be on the same plan and Free users cannot join a workspace. Enterprise+ requires 5 or more licenses'),
    transcriptionLimits: v(RD, '5 meeting transcripts and reports a month (Free); unlimited on Pro and above', 'No AI usage caps are listed on the pricing page.'),
    maxMeetingLength: v(RD, '1 hour (Free); 4 hours (Pro and Enterprise); 8 hours (Enterprise+)'),
    storage: v(RD, 'Unlimited storage on paid plans', 'The pricing page does not state a Free-plan storage limit.'),
    languages: v(RD, '20+ languages (plan cards; the plan comparison table says 16+, so the page is inconsistent. Owner-verified list: English, Spanish, French, German, Portuguese, Italian, Dutch, Russian, Japanese, Korean, Mandarin, Cantonese, Arabic, Hindi, Turkish, Polish, Swedish, Danish, Norwegian and Finnish)', 'Owner-verified list (2026-12-06). The plan cards say “20+ languages supported” while the comparison table says “Support for 16+ Languages” (seen 2026-12-07, 2026-12-10 and again 2026-12-13).'),
    integrations: v(RD, 'Free: basic integrations. Pro and above: premium integrations (Notion, Salesforce, HubSpot, Jira, Confluence, Zapier, webhooks)'),
    compliance: v(RD, 'Enterprise+: HIPAA compliance, SAML and SCIM, domain capture, custom data retention, EU and CA hosting'),
    trial: v(RD, 'No trial listed on the pricing page; the Free plan is always free with no credit card'),
    bestFor: v(RD, 'Teams that need very long meetings (up to 8 hours on Enterprise+) or want to start free with a 1-hour cap', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(RD, '$0'), yearly: v(RD, '$0'), includes: ['5 meeting transcripts and reports a month', '1-hour maximum', 'No file uploads', 'Basic integrations'] },
      { name: 'Pro', monthly: v(RD, '$19.75'), yearly: v(RD, '$15'), includes: ['Unlimited meeting transcripts and reports', '4 hours per meeting', 'Unlimited storage', '100 minutes of file uploads a month', 'Premium integrations'] },
      { name: 'Enterprise', monthly: v(RD, '$29.75'), yearly: v(RD, '$22.50'), includes: ['Audio and video playback', 'Video highlights', '4 hours per meeting', '200 minutes of file uploads a month', 'Premium support'] },
      { name: 'Enterprise+', monthly: v(RD, '$39.75'), yearly: v(RD, '$29.75'), minSeats: 5, includes: ['HIPAA compliance', 'SAML and SCIM, domain capture', 'Custom data retention policy', '8 hours per meeting', '300 minutes of file uploads a month', 'EU and CA hosting'] },
    ],
    pricingNotes: [
      'Enterprise+ requires 5 or more licenses, and every license in a workspace must be on the same plan. No trial is listed. Volume discounts: 100+ licenses 10%, 500+ 15%, 1,000+ 20%. The pricing FAQ says Read does not offer refunds (cancel before renewal); re-confirmed 2026-12-08.',
      'Paid plans include file uploads: the plan cards say 100/200/300 file upload credits a month, the table says minutes. Free has no uploads.',
      'Languages: the plan cards say 20+ and the comparison table says 16+ (inconsistent on 2026-12-13); the owner-verified list names 20 (English plus 19). No AI usage caps are listed on the pricing page, and a Free-plan storage limit is not stated.',
    ],
  },
];

/** Numeric mirrors keyed by `toolId/planName`. Prices are per seat per month in USD. */
const NUMERIC: Record<string, Partial<Plan>> = {
  'fireflies/Free': { maxMeetingMinutes: 120 },
  'fireflies/Pro': { monthlyUsd: 18, yearlyUsd: 10, maxMeetingMinutes: 120 },
  'fireflies/Business': { monthlyUsd: 29, yearlyUsd: 19, maxMeetingMinutes: 180 },
  'fireflies/Enterprise': { yearlyUsd: 39, annualOnly: true, maxMeetingMinutes: 240 },
  'otter/Basic': { maxMeetingMinutes: 30, maxSeats: 5 },
  'otter/Pro': { monthlyUsd: 16.99, yearlyUsd: 8.33, maxMeetingMinutes: 90, maxSeats: 5 },
  'otter/Business': { monthlyUsd: 30, yearlyUsd: 19.99, maxMeetingMinutes: 240, maxSeats: 25 },
  'otter/Enterprise': { maxMeetingMinutes: 240 },
  'tldv/Free': { maxMeetingMinutes: 180 },
  'tldv/Pro': { monthlyUsd: 29, yearlyUsd: 18, maxMeetingMinutes: 180 },
  'tldv/Business': { monthlyUsd: 39, yearlyUsd: 29, maxMeetingMinutes: 180 },
  'tldv/Enterprise': { maxMeetingMinutes: 180 },
  'fathom/Premium': { unlimitedMeetingLength: true, monthlyUsd: 20, yearlyUsd: 16 },
  'fathom/Team': { unlimitedMeetingLength: true, monthlyUsd: 19, yearlyUsd: 15 },
  'fathom/Business': { unlimitedMeetingLength: true, monthlyUsd: 34, yearlyUsd: 25 },
  'fathom/Enterprise': { yearlyUsd: 35, annualOnly: true, unlimitedMeetingLength: true },
  'readai/Free': { maxMeetingMinutes: 60 },
  'readai/Pro': { monthlyUsd: 19.75, yearlyUsd: 15, maxMeetingMinutes: 240 },
  'readai/Enterprise': { monthlyUsd: 29.75, yearlyUsd: 22.5, maxMeetingMinutes: 240 },
  'readai/Enterprise+': { monthlyUsd: 39.75, yearlyUsd: 29.75, maxMeetingMinutes: 480 },
};
for (const t of TOOLS) for (const p of t.plans) Object.assign(p, NUMERIC[`${t.id}/${p.name}`] ?? {});

/** Free-plan caps (verified on each tool's CHECKED_BY_TOOL date unless listed in `unconfirmed`). */
const FREE_CAPS: Record<string, FreeCaps> = {
  fireflies: { planName: 'Free', maxMeetingMinutes: 120, storageMinutes: 400, aiCredits: 20, extraNotes: ['Unlimited transcription needs Auto-Join enabled (shared bot, Chrome extension or mobile app); manual uploads or no Auto-Join cap at 3 free transcriptions plus sign-up credits.'], unconfirmed: [] },
  otter: { planName: 'Basic', maxMeetingMinutes: 30, monthlyMinutes: 300, uploadsTotal: 3, conversationsKept: 25, unconfirmed: [] },
  tldv: { planName: 'Free', maxMeetingMinutes: 180, aiNotesMeetings: 10, uploadsTotal: 5, retentionMonths: 3, weeklyRecordings: 40, unconfirmed: [] },
  fathom: { planName: 'Free', extraNotes: ['No meeting-length cap. Custom summary templates cover only the first 5 calls a month, and Ask Fathom is limited to 10 queries a month.'], unconfirmed: [] },
  readai: { planName: 'Free', maxMeetingMinutes: 60, meetingsPerMonth: 5, unconfirmed: ['AI usage caps', 'storage'] },
};
for (const t of TOOLS) { t.freeCaps = FREE_CAPS[t.id]; t.checked = CHECKED_BY_TOOL[t.id] ?? CHECKED; }

/**
 * Applicant-tracking-system (ATS) integrations named on each vendor's official integrations page, fetched 2026-12-11
 * (used by the recruiters roundup). Not plan-gated figures: which plan unlocks each integration is not stated on these pages.
 * 'verify' + null = no ATS integration was named on the page we fetched (it may exist; confirm with the vendor).
 */
const ATS_CHECKED = '2026-12-11';
export const ATS_INTEGRATIONS: Record<string, Fig> = {
  fireflies: { value: 'Ashby, BambooHR, Breezy HR, Gem, Greenhouse, Lever, Loxo and Workable (Applicant Tracking System category); the Greenhouse page says interview transcripts and summaries are logged under candidate profiles', status: 'verified', source: 'https://fireflies.ai/integrations', checked: ATS_CHECKED, note: 'Which Fireflies plan unlocks each ATS integration is not stated on the integrations page; the pricing page lists unlimited integrations from Pro.' },
  tldv: { value: 'Greenhouse: records interviews and pushes summaries, feedback and recording links into Greenhouse', status: 'verified', source: 'https://tldv.io/integrations/apps/greenhouse/', checked: ATS_CHECKED, note: 'No other ATS was named on tl;dv’s integrations page. The plan that includes the Greenhouse integration is not stated.' },
  fathom: { value: null, status: 'verify', source: 'https://www.fathom.ai/integrations', checked: ATS_CHECKED, note: 'No ATS integration was named on the integrations page we fetched.' },
  otter: { value: null, status: 'verify', source: 'https://otter.ai/integrations', checked: ATS_CHECKED, note: 'No ATS integration was named on the integrations page we fetched.' },
  readai: { value: null, status: 'verify', source: 'https://www.read.ai/integrations', checked: ATS_CHECKED, note: 'No ATS integration was named on the integrations page we fetched.' },
};
/** Fireflies integrations-page headline count (fetched 2026-12-11). */
export const FF_INTEGRATIONS_COUNT: Fig = { value: '240+ apps', status: 'verified', source: 'https://fireflies.ai/integrations', checked: ATS_CHECKED, note: 'Headline on the Fireflies integrations page: “Seamless Integrations With 240+ Apps”.' };

/**
 * Secondary tools covered only by individual comparison pages (Fathom vs Circleback, tl;dv vs MeetGeek). They are deliberately
 * NOT in TOOLS, so the homepage matrix, picker, Free Tier Checker and calculators (and their tests) still cover the five core tools.
 * Same rules: every figure read on the official pricing page on 2026-12-16; anything the page does not state is 'verify' + null.
 */
export const EXTRA_TOOLS: Tool[] = [
  {
    id: 'circleback',
    name: 'Circleback',
    url: 'https://circleback.ai',
    pricingUrl: CB,
    checked: '2026-12-31',
    tagline: 'AI meeting notes, action items and automations, recorded by a bot or the bot-free desktop app.',
    schemaPrice: 18,
    freeTier: v(CB, 'Free: unlimited meetings, AI meeting notes and action items, speaker-labeled transcripts, limited automations, API, MCP and CLI access, and a 30-day meeting and recording history'),
    entryMonthly: v(CB, '$18 per user (Pro)', 'The pricing page opens on the Yearly tab; the monthly price comes from the same page’s plan-price data behind the Monthly toggle (fetched 2026-12-16).'),
    entryYearly: v(CB, '$15 per user per month (Pro, billed yearly)', 'Shown on the Yearly tab; the pricing FAQ says 50 users cost $9,000 a year on Pro.'),
    perSeat: v(CB, 'Per user; no seat minimum is stated. Business and Enterprise include unlimited free viewers (they can open shared meetings but not record their own)'),
    transcriptionLimits: v(CB, 'Unlimited meetings on every plan, including Free (pricing FAQ). Free keeps meeting and recording history for 30 days; Pro and up keep unlimited meeting history'),
    maxMeetingLength: u(CB, null, 'No per-meeting length limit is stated on the pricing page.'),
    storage: v(CB, 'Free: 30-day meeting and recording history. Pro: unlimited meeting history and 1 year of recording storage. Business: 2 years of recording storage and custom data retention. Enterprise: unlimited recording storage'),
    languages: u(CB, null, 'The pricing page does not state a language count.'),
    integrations: v(CB, 'Free: limited automations; API, MCP and CLI access. Pro and up: automations with all integrations, including Notion, HubSpot, Salesforce, Attio and webhooks'),
    compliance: v(CB, 'Enterprise: SSO (SAML or OIDC), SCIM provisioning and HIPAA compliance'),
    trial: u(CB, 'A free trial is offered on Pro, Business and Enterprise (“Start free trial”); length not stated', 'The pricing page shows “Start free trial” buttons without a trial length (2026-12-16).'),
    bestFor: v(CB, 'Teams that want unlimited meetings even on Free, automations into Notion, HubSpot, Salesforce or Attio, and free viewer seats on Business', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(CB, '$0'), yearly: v(CB, '$0'), includes: ['Unlimited meetings', '30-day meeting and recording history', 'Limited automations', 'API, MCP and CLI access', '2 teams'] },
      { name: 'Pro', monthly: v(CB, '$18 per user'), yearly: v(CB, '$15 per user'), includes: ['Unlimited meeting history', '1 year of recording storage', 'Automations with all integrations', 'Custom AI insights', '5 teams'] },
      { name: 'Business', monthly: v(CB, '$29 per user'), yearly: v(CB, '$25 per user'), includes: ['Admin and member roles', 'Unlimited free viewers', 'Custom data retention', '2 years of recording storage', 'Unlimited teams'] },
      { name: 'Enterprise', monthly: v(CB, 'Yearly billing only'), yearly: v(CB, '$35 per user', 'Volume pricing: discounts apply automatically as you add users (no sales call required).'), includes: ['SSO (SAML or OIDC) and SCIM', 'HIPAA compliance', 'Unlimited recording storage', 'Invoice/PO billing', 'Priority support'] },
    ],
    pricingNotes: [
      'The pricing page opens on the Yearly tab ($15 Pro, $25 Business, $35 Enterprise per user per month). Monthly billing is $18 (Pro) and $29 (Business); Enterprise is yearly billing only, with volume discounts applied automatically.',
      'Every plan, including Free, has unlimited meetings. Business and Enterprise add unlimited free viewers.',
      'Discounts listed in the pricing FAQ: 30% for non-profits and 50% for students (education).',
    ],
  },
  {
    id: 'meetgeek',
    name: 'MeetGeek',
    url: 'https://meetgeek.ai',
    pricingUrl: MG,
    checked: '2026-12-31',
    tagline: 'AI meeting recorder and notetaker with transcription in 100+ languages, AI agents and CRM sync.',
    schemaPrice: 15.99,
    freeTier: v(MG, 'Basic (free): 3 hours of transcription a month, recordings up to 2 hours each, 3 months of transcript storage and 1 month of audio storage'),
    entryMonthly: v(MG, '$15.99 per user (Pro)'),
    entryYearly: v(MG, '$9.99 per user per month (Pro, billed yearly)', 'The page labels yearly billing “save up to 40%”.'),
    perSeat: v(MG, 'Per user (prices are listed per user per month); no seat minimum is stated'),
    transcriptionLimits: v(MG, 'Transcription per month: 3 hours (Basic), 20 hours (Pro, then $0.50 per extra hour), unlimited (Business and Enterprise)'),
    maxMeetingLength: v(MG, 'Recording limit per meeting: 2 hours (Basic and Pro), 3 hours (Business), 4 hours (Enterprise)'),
    storage: v(MG, 'Transcripts: 3 months (Basic), 1 year (Pro), unlimited (Business, Enterprise). Audio: 1 month, 6 months, 12 months, custom. Video: 12 months on Business, custom on Enterprise'),
    languages: v(MG, '100+ languages, with automatic language detection'),
    integrations: v(MG, 'Basic: API and MCP (100 requests a day), no other integrations listed. Pro: unlimited integrations, Zapier, Make and n8n, CRM sync with HubSpot, Salesforce and Pipedrive. Business and Enterprise: API and MCP at 100 requests a minute'),
    compliance: v(MG, 'Every plan: SOC 2 Type II, ISO 9001, GDPR and CCPA, EU or US data storage. HIPAA with a BAA on annual plans. Enterprise: SSO and SCIM'),
    trial: v(MG, '14-day free trial of Business, no credit card required'),
    bestFor: v(MG, 'Budget-conscious individuals and teams: low per-user prices, transcription in 100+ languages and CRM sync with HubSpot, Salesforce and Pipedrive from Pro', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Basic', monthly: v(MG, '$0'), yearly: v(MG, '$0'), includes: ['3 hours of transcription a month', 'Recordings up to 2 hours', '3 months of transcript storage', '1 month of audio storage'] },
      { name: 'Pro', monthly: v(MG, '$15.99 per user'), yearly: v(MG, '$9.99 per user'), includes: ['20 hours of transcription a month ($0.50 per extra hour)', '1 year of transcript storage', '6 months of audio storage', 'Unlimited integrations', 'CRM sync: HubSpot, Salesforce, Pipedrive'] },
      { name: 'Business', monthly: v(MG, '$27 per user'), yearly: v(MG, '$17 per user'), includes: ['Unlimited transcription', 'Unlimited transcript storage', '12 months of video storage', 'Team and group spaces', '3-hour recording limit', '14-day free trial, no card'] },
      { name: 'Enterprise', monthly: v(MG, 'Custom pricing'), yearly: v(MG, 'Custom pricing'), includes: ['SSO and SCIM', 'Zero or custom data retention', '4-hour recording limit'] },
    ],
    pricingNotes: [
      'Promotion seen 2026-12-16: “BLACK FRIDAY 30% OFF Pro & Business — 12 Months” with code BLACKFRIDAY2026 for new monthly and annual subscriptions (a countdown was shown). No sale price is calculated here; the listed prices are the regular plan prices.',
      'Startups, non-profits and educational organizations get a 30% lifetime discount (contact MeetGeek). HIPAA with a BAA is on annual plans only.',
    ],
  },
  {
    id: 'assemblyai',
    name: 'AssemblyAI',
    url: 'https://www.assemblyai.com',
    pricingUrl: AA,
    checked: '2026-12-31',
    tagline: 'Developer Speech-to-Text and Voice AI API billed per audio hour (not a turnkey meeting bot).',
    freeTier: v(AA, 'Free tier (no credit card required): up to 185 hours of pre-recorded transcription and up to 333 hours of streaming transcription, up to 5 new streaming connections per minute'),
    entryMonthly: v(AA, 'Pay-as-you-go: $0.15/hr (Universal-2) or $0.21/hr (STT-3.7) pre-recorded; $0.30/hr Realtime'),
    entryYearly: v(AA, 'Pay-as-you-go per audio hour (custom volume discounts on Enterprise)'),
    perSeat: v(AA, 'Usage-based per audio hour (not per user seat); no minimum monthly commitment on pay-as-you-go'),
    transcriptionLimits: v(AA, 'Free: up to 185 hrs pre-recorded / 333 hrs streaming. Pay-as-you-go: billed monthly on actual audio hours; starting streaming limit 100 sessions/min with automatic scaling'),
    maxMeetingLength: v(AA, 'Sync API: up to 20 minutes per request; async pre-recorded and streaming APIs have no published meeting-length cap on the pricing page'),
    storage: u(AA, 'API-first (developers store outputs in their own app); retention windows are not stated on the pricing page'),
    languages: v(AA, '99 languages on Universal-2 ($0.15/hr); 32 languages on AssemblyAI-STT-3.7 ($0.21/hr) and STT-3.7-Realtime ($0.30/hr)'),
    integrations: v(AA, 'Developer APIs (Pre-recorded, Streaming, Sync, Speech Understanding, Guardrails, LLM Gateway); no built-in Zoom/Teams/Meet bot or native CRM sync'),
    compliance: v(AA, 'PII text redaction add-on ($0.12/hr realtime) and enterprise security/SLAs via custom contracts; HIPAA/SSO specifics are not priced on the self-serve table'),
    trial: v(AA, 'Free tier with no credit card required (up to 185 hrs pre-recorded + 333 hrs streaming)'),
    bestFor: v(AA, 'Engineering teams building custom transcription, voice agents or meeting apps that need per-hour API pricing instead of per-seat SaaS', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(AA, '$0'), yearly: v(AA, '$0'), includes: ['Up to 185 hours pre-recorded transcription', 'Up to 333 hours streaming transcription', 'No credit card required', 'Up to 5 new streaming connections/min'] },
      { name: 'Pre-recorded API', monthly: v(AA, '$0.15–$0.21 /hr'), yearly: v(AA, '$0.15–$0.21 /hr'), includes: ['Universal-2: $0.15/hr (99 languages)', 'AssemblyAI-STT-3.7: $0.21/hr (32 languages)', 'Speaker diarization add-on: $0.02/hr', 'Summarization add-on: $0.02–$0.07/hr'] },
      { name: 'Realtime / Sync API', monthly: v(AA, '$0.30–$0.45 /hr'), yearly: v(AA, '$0.30–$0.45 /hr'), includes: ['STT-3.7-Realtime: $0.30/hr (32 languages, notetakers/ambient)', 'STT-3.7-Realtime-Agent: $0.45/hr (voice agents)', 'Sync API: $0.30/hr (up to 20 min/request)', 'Realtime diarization / PII redaction: $0.12/hr each'] },
      { name: 'Enterprise', monthly: v(AA, 'Custom pricing'), yearly: v(AA, 'Custom pricing'), includes: ['Custom volume pricing', 'Custom rate limits & enhanced concurrency', 'Enterprise SLAs & security review'] },
    ],
    pricingNotes: [
      'AssemblyAI is a developer API billed per audio hour, not a seat-based meeting app. You build or connect your own audio capture, UI and CRM workflows.',
      'Optional add-ons on the pricing page: Speaker Diarization ($0.02/hr pre-recorded; $0.12/hr realtime), Keyterms Prompting ($0.05/hr on STT-3.7; included on Universal-2 and Realtime), Summarization ($0.02/hr low effort; $0.07/hr medium effort), Medical Mode ($0.15/hr), Vet Mode ($0.15/hr).',
    ],
  },
  {
    id: 'sembly',
    name: 'Sembly AI',
    url: 'https://www.sembly.ai',
    pricingUrl: SB,
    checked: '2026-12-31',
    tagline: 'AI meeting assistant for Zoom, Google Meet, Microsoft Teams and Webex with multi-meeting chat, consent tracking and HIPAA on MAX.',
    schemaPrice: 10,
    freeTier: v(SB, 'Free ($0): 5 meeting hours, 1 month of meeting/video/artifact history, 0 monthly Studio credits, Zoom/Google Meet/Teams/Webex'),
    entryMonthly: u(SB, 'See official pricing (default page shows annual prices: $10/mo Basic, $20/user/mo Pro, $30/user/mo MAX)'),
    entryYearly: v(SB, '$10 per month (Basic, billed annually); Pro is $20 per user per month billed annually'),
    perSeat: v(SB, 'Basic is $10/mo for individuals; Pro ($20) and MAX ($30) are per user per month billed annually'),
    transcriptionLimits: v(SB, 'Meeting hours: 5 hours on Free; unlimited online meetings on Basic, Pro, MAX and Enterprise'),
    maxMeetingLength: u(SB, 'Not stated on the pricing page we read'),
    storage: v(SB, 'Meeting & artifact history: 1 month (Free), 12 months (Basic), 24 months (Pro), unlimited (MAX, Enterprise). Video retention: 1, 3, 6, 12 months (Custom on Enterprise)'),
    languages: v(SB, 'Multi-lingual transcription listed on Basic and above (exact language count is not stated on the pricing page)'),
    integrations: v(SB, 'Workspace integrations and MCP listed from Pro ($20/user/mo billed annually)'),
    compliance: v(SB, 'Pro adds consent tracking. MAX ($30/user/mo billed annually) adds HIPAA compliance, custom SSO and audit log. Enterprise adds custom contracts and DPAs'),
    trial: v(SB, '7-day free trial on Basic, Pro and MAX'),
    bestFor: v(SB, 'Teams on Zoom, Meet, Teams or Webex that want multi-meeting AI chat, MCP/workspace integrations (Pro) or HIPAA + SSO + audit logs at a published price (MAX)', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Free', monthly: v(SB, '$0'), yearly: v(SB, '$0'), includes: ['5 meeting hours', '1 month meeting, video & artifact history', '0 monthly Studio credits', 'Zoom, Google Meet, Teams & Webex'] },
      { name: 'Basic', monthly: u(SB, 'See official pricing'), yearly: v(SB, '$10 per month'), includes: ['Unlimited online meetings', 'Audio & video recordings, multi-lingual transcription', '12-month meeting/artifact history, 3-month video retention', '1,500 monthly Studio credits', '7-day free trial'] },
      { name: 'Pro', monthly: u(SB, 'See official pricing'), yearly: v(SB, '$20 per user'), includes: ['Custom meeting notes templates & multi-meeting AI chat', 'Workspace integrations and MCP', 'Consent tracking', '24-month meeting/artifact history, 6-month video retention', '2,500 monthly Studio credits'] },
      { name: 'MAX', monthly: u(SB, 'See official pricing'), yearly: v(SB, '$30 per user'), includes: ['Unlimited meeting & artifact history', '12-month video retention & HD video recording', 'HIPAA compliance, custom SSO & audit log', '3,500 monthly Studio credits'] },
      { name: 'Enterprise', monthly: v(SB, 'Custom pricing'), yearly: v(SB, 'Custom pricing'), includes: ['500+ users per workspace', 'Custom contracts and DPAs', 'Dedicated Success Manager', 'Personalized onboarding & workshops'] },
    ],
    pricingNotes: [
      'Checked 2026-12-20 on sembly.ai/pricing/: the default view displays annual billing ($10/mo Basic, $20/user/mo Pro, $30/user/mo MAX). Monthly billing rates were not shown in the static fetch, so check Sembly’s pricing page if you plan to pay month-to-month.',
      'Studio credits scale by tier: 0 (Free), 1,500 (Basic), 2,500 (Pro), 3,500 (MAX and Enterprise) per user per month.',
    ],
  },
  {
    id: 'avoma',
    name: 'Avoma',
    url: 'https://www.avoma.com',
    pricingUrl: AV,
    checked: '2026-12-31',
    tagline: 'AI meeting assistant plus optional conversation intelligence, revenue intelligence and lead routing add-ons.',
    schemaPrice: 29,
    freeTier: v(AV, 'No permanent free recorder tier; 14-day unrestricted free trial of Organization (all add-ons enabled). Viewers and Collaborators are always free'),
    entryMonthly: v(AV, '$29 per recorder seat (Startup)'),
    entryYearly: v(AV, '$19 per recorder seat per month (Startup, billed annually)'),
    perSeat: v(AV, 'Per recorder seat; Viewers and Collaborators are always free. Startup caps at 25 paid seats, Organization at 100 paid seats, Enterprise requires a minimum of 10 paid seats'),
    transcriptionLimits: v(AV, 'Unlimited real-time transcription, automatic video recording and unlimited AI summary notes on Startup and above'),
    maxMeetingLength: u(AV, 'Not stated on the pricing page we read'),
    storage: v(AV, 'Data retention policies listed on Enterprise ($39/recorder seat/mo billed annually); storage caps are not listed on Startup or Organization'),
    languages: v(AV, 'Translation of transcription and notes listed from Organization ($29/seat/mo annual); exact language count not stated on the pricing page'),
    integrations: v(AV, 'Startup: auto-save notes to CRM records, dialer integration, 1:1 scheduling. Organization: API & webhooks, group/round-robin scheduling, smart playlists & AI automations'),
    compliance: v(AV, 'Enterprise ($39/seat/mo billed annually, 10-seat min): SAML/OIDC SSO, HIPAA compliance, mutually signed DPAs, team-specific access controls'),
    trial: v(AV, '14-day unrestricted free trial of Organization with all add-ons enabled'),
    bestFor: v(AV, 'Sales and revenue teams that want meeting notes, scheduling, CRM sync and optional call-scoring/forecasting add-ons in one platform with free viewer seats', 'Editorial summary of the verified figures above.'),
    plans: [
      { name: 'Startup', monthly: v(AV, '$29 per seat'), yearly: v(AV, '$19 per seat'), includes: ['Up to 25 paid recorder seats; unlimited free viewers', 'Unlimited AI meeting assistant, video recording & transcription', '1:1 scheduling, AI email follow-ups', 'Auto-save notes to CRM & dialer integration'] },
      { name: 'Organization', monthly: v(AV, '$39 per seat'), yearly: v(AV, '$29 per seat'), includes: ['Up to 100 paid seats; unlimited free viewers', 'Custom AI topics/templates & translated transcripts/notes', 'Group & round-robin scheduling', 'Limited conversation intelligence, API & webhooks'] },
      { name: 'Enterprise', monthly: v(AV, 'Annual billing only'), yearly: v(AV, '$39 per seat', 'Minimum 10 paid seats.'), includes: ['Minimum 10 paid seats', 'Global Ask Avoma & team-specific access controls', 'SAML/OIDC SSO, HIPAA compliance & mutually signed DPAs', 'Data retention policies & concierge onboarding'] },
    ],
    pricingNotes: [
      'Avoma charges per “recorder” seat; Viewers and Collaborators are always free.',
      'Optional per-seat add-ons on the pricing page (checked 2026-12-20): Conversation Intelligence ($29/seat/mo annual, $35 monthly), Revenue Intelligence ($29/seat/mo annual, $35 monthly) and Lead Router ($19/seat/mo annual, $25 monthly).',
    ],
  },
];
export const VERIFIED_UPDATES_DEC31 = {
  date: '2026-12-31',
  note: 'Plan prices re-checked on the official pricing pages of all ten vendors. No previously recorded price changed.',
} as const;

/** Every tool that can be featured on a page (core five + secondary). */
export const ALL_TOOLS: Tool[] = [...TOOLS, ...EXTRA_TOOLS];

/** 2026-12-31: only price figures were re-checked; other feature dates remain as previously recorded. */
for (const t of ALL_TOOLS) {
  for (const f of [t.entryMonthly, t.entryYearly, ...t.plans.flatMap((p) => [p.monthly, p.yearly])]) {
    if (f.status === 'verified' && f.source === t.pricingUrl) f.checked = '2026-12-31';
  }
}

/** Check date for one tool. */
export const checkedOf = (t: Tool): string => t.checked ?? CHECKED_BY_TOOL[t.id] ?? CHECKED;
/** "2026-12-06 (Fireflies.ai, Otter.ai); 2026-12-05 (tl;dv)" for the given tools (default: all). */
export function checkDatesText(tools: Tool[] = TOOLS): string {
  const by = new Map<string, string[]>();
  for (const t of tools) { const d = checkedOf(t); by.set(d, [...(by.get(d) ?? []), t.name]); }
  const dates = [...by.keys()].sort().reverse();
  return dates.length === 1 ? dates[0] : dates.map((d) => `${d} (${by.get(d)!.join(', ')})`).join('; ');
}

export const toolById = (id: string) => {
  const t = TOOLS.find((x) => x.id === id) ?? EXTRA_TOOLS.find((x) => x.id === id);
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
