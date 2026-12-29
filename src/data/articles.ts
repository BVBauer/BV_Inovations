/**
 * Registry of LIVE pages. Only published pages belong here — it feeds the homepage, /comparisons/,
 * /alternatives/, /reviews/, /guides/ and the automatic "Related Comparisons & Reviews" section.
 * The full plan lives in docs/KEYWORD_PLAN.md.
 *
 * Adding a page = add one entry here. `type` decides which index page lists it; `tools` (tool ids from
 * src/data/tools.ts) drives related-page matching.
 */
export type ArticleType = 'vs' | 'alt' | 'review' | 'guide' | 'tool';
export interface ArticleMeta { slug: string; title: string; description: string; date: string; type: ArticleType; tools: string[] }

export const LIVE_ARTICLES: ArticleMeta[] = [
  {
    slug: 'fireflies-vs-otter',
    title: 'Fireflies vs Otter: Pricing, Features & Which Is Better (2026)',
    description: 'Fireflies.ai and Otter.ai compared with plan prices, free-tier limits, meeting-length caps and compliance, using figures read from each vendor’s pricing page.',
    date: '2026-12-06',
    type: 'vs',
    tools: ['fireflies', 'otter'],
  },
  {
    slug: 'fireflies-vs-fathom',
    title: 'Fireflies vs Fathom: Pricing, Features & Which Is Better (2026)',
    description: 'Fireflies.ai and Fathom compared with plan prices, free-plan limits, seat minimums, HIPAA and SSO, using figures read from each vendor’s pricing page.',
    date: '2026-12-06',
    type: 'vs',
    tools: ['fireflies', 'fathom'],
  },
  {
    slug: 'otter-vs-fathom',
    title: 'Otter vs Fathom: Pricing, Features & Which Is Better (2026)',
    description: 'Otter.ai and Fathom compared with plan prices, free-plan limits, meeting caps, CRM sync and HIPAA, with Otter’s regular and promo prices labelled.',
    date: '2026-12-06',
    type: 'vs',
    tools: ['otter', 'fathom'],
  },
  {
    slug: 'fireflies-vs-tldv',
    title: 'Fireflies vs tl;dv: Pricing, Features & Which Is Better (2026)',
    description: 'Fireflies.ai and tl;dv compared with plan prices, free-plan limits, recording caps, seat rules and HIPAA/SSO, using figures read from each vendor’s pricing page.',
    date: '2026-12-06',
    type: 'vs',
    tools: ['fireflies', 'tldv'],
  },
  {
    slug: 'otter-vs-readai',
    title: 'Otter vs Read.ai: Pricing, Features & Which Is Better (2026)',
    description: 'Otter.ai and Read.ai compared with plan prices, free-plan limits, meeting-length caps, integrations and HIPAA, with Otter’s regular and promo prices labelled.',
    date: '2026-12-06',
    type: 'vs',
    tools: ['otter', 'readai'],
  },
  {
    slug: 'fathom-vs-tldv',
    title: 'Fathom vs tl;dv: Pricing, Features & Which Is Better (2026)',
    description: 'Fathom and tl;dv compared with plan prices, free-plan limits, recording caps, seat minimums, CRM sync and HIPAA/SSO, using figures read from each vendor’s pricing page.',
    date: '2026-12-07',
    type: 'vs',
    tools: ['fathom', 'tldv'],
  },
  {
    slug: 'fathom-vs-circleback',
    title: 'Fathom vs Circleback: Pricing, Features & Which Is Better (2026)',
    description: 'Fathom and Circleback compared with plan prices, free-plan limits, seat minimums, storage, automations and HIPAA/SSO, from each vendor’s official pricing page.',
    date: '2026-12-16',
    type: 'vs',
    tools: ['fathom', 'circleback'],
  },
  {
    slug: 'tldv-vs-meetgeek',
    title: 'tl;dv vs MeetGeek: Pricing, Features & Which Is Better (2026)',
    description: 'tl;dv and MeetGeek compared with plan prices, free-plan limits, transcription hours, recording caps and HIPAA/SSO, from each vendor’s official pricing page.',
    date: '2026-12-16',
    type: 'vs',
    tools: ['tldv', 'meetgeek'],
  },
  {
    slug: 'fathom-vs-readai',
    title: 'Fathom vs Read.ai: Pricing, Features & Which Is Better (2026)',
    description: 'Fathom and Read.ai compared with plan prices, free-plan limits, meeting-length caps, CRM sync and HIPAA/SSO, using figures read from each vendor’s pricing page.',
    date: '2026-12-07',
    type: 'vs',
    tools: ['fathom', 'readai'],
  },
  {
    slug: 'tldv-vs-readai',
    title: 'tl;dv vs Read.ai: Pricing, Features & Which Is Better (2026)',
    description: 'tl;dv and Read.ai compared with plan prices, free-plan limits, meeting-length caps, CRM features and HIPAA/SSO, using figures read from each vendor’s pricing page.',
    date: '2026-12-08',
    type: 'vs',
    tools: ['tldv', 'readai'],
  },
  {
    slug: 'fireflies-vs-readai',
    title: 'Fireflies vs Read.ai: Pricing, Features & Which Is Better (2026)',
    description: 'Fireflies.ai and Read.ai compared with plan prices, free-plan limits, recording caps, storage and HIPAA/SSO, using figures read from each vendor’s pricing page.',
    date: '2026-12-08',
    type: 'vs',
    tools: ['fireflies', 'readai'],
  },
  {
    slug: 'best-otter-alternatives-for-sales-teams',
    title: 'Best Otter Alternatives for Sales Teams',
    description: 'Fathom, Read.ai, Fireflies.ai and tl;dv compared for sales teams on CRM sync limits, Salesforce/HubSpot support, seat rules and real per-rep cost.',
    date: '2026-12-09',
    type: 'alt',
    tools: ['otter', 'fathom', 'readai', 'fireflies', 'tldv'],
  },
  {
    slug: 'best-fireflies-alternatives-for-small-teams',
    title: 'Best Fireflies Alternatives & Competitors (2026)',
    description: 'The best Fireflies.ai alternatives and competitors (Fathom, tl;dv, Otter.ai, Read.ai) compared on price, free plans, storage and limits, plus small teams.',
    date: '2026-12-09',
    type: 'alt',
    tools: ['fireflies', 'fathom', 'tldv', 'otter', 'readai'],
  },
  {
    slug: 'otter-vs-tldv',
    title: 'Otter vs tl;dv: Pricing, Features & Which Is Better (2026)',
    description: 'Otter.ai and tl;dv compared on plan prices, free-plan limits, recording caps, languages, bot-free recording and AI training.',
    date: '2026-12-09',
    type: 'vs',
    tools: ['otter', 'tldv'],
  },
  {
    slug: 'best-fathom-alternatives-for-agencies',
    title: 'Best Fathom Alternatives & Competitors (2026)',
    description: 'The best Fathom AI alternatives and competitors (Fireflies.ai, tl;dv, Otter.ai, Read.ai) compared on price, free plans, languages and limits, plus agencies.',
    date: '2026-12-10',
    type: 'alt',
    tools: ['fireflies', 'tldv', 'otter', 'readai', 'fathom'],
  },
  {
    slug: 'best-tldv-alternatives-for-customer-success',
    title: 'Best tl;dv Alternatives for Customer Success Calls (2026)',
    description: 'Fathom, Read.ai, Fireflies.ai and Otter.ai compared for customer success teams leaving tl;dv: call history, cross-call AI, CRM, HIPAA and cost per CSM.',
    date: '2026-12-10',
    type: 'alt',
    tools: ['fathom', 'readai', 'fireflies', 'otter', 'tldv'],
  },
  {
    slug: 'tools/meeting-roi-calculator',
    title: 'Meeting Notes ROI Calculator: AI Note-Taker Cost vs Time Saved (Free)',
    description: 'Free calculator: estimate hours and dollars saved by an AI note-taker and compare exact monthly seat costs for Fireflies.ai, Otter.ai, tl;dv and Fathom.',
    date: '2026-12-06',
    type: 'tool',
    tools: [],
  },
  {
    slug: 'tools/free-tier-checker',
    title: 'AI Note-Taker Free Tier Checker (Free Tool)',
    description: 'Free checker: enter your meetings per week and length to see which AI note-taker free plans fit and which cap you would hit.',
    date: '2026-12-06',
    type: 'tool',
    tools: [],
  },
  {
    slug: 'best-readai-alternatives-for-remote-teams',
    title: 'Best Read.ai Alternatives for Remote Teams (2026)',
    description: 'Fathom, Fireflies.ai, tl;dv and Otter.ai compared for remote teams on languages, meeting-length caps, free plans and cost per seat.',
    date: '2026-12-10',
    type: 'alt',
    tools: ['readai', 'fathom', 'fireflies', 'tldv', 'otter'],
  },
  {
    slug: 'best-fireflies-alternatives-for-recruiters',
    title: 'Best Fireflies Alternatives for Recruiters (2026)',
    description: 'tl;dv, Fathom, Otter.ai and Read.ai compared with Fireflies for recruiters on ATS integrations, phone-screen volume on free plans, interview length, languages and cost per recruiter.',
    date: '2026-12-11',
    type: 'alt',
    tools: ['fireflies', 'tldv', 'fathom', 'otter', 'readai'],
  },
  {
    slug: 'fireflies-review',
    title: 'Fireflies.ai Review: Honest Pros, Cons & Real Pricing',
    description: 'Fireflies.ai reviewed on real pricing: every plan, team costs, the free plan’s storage cap, AI credits, recording limits, integrations and Enterprise-only HIPAA and SSO.',
    date: '2026-12-11',
    type: 'review',
    tools: ['fireflies'],
  },
  {
    slug: 'otter-review',
    title: 'Otter.ai Review: Honest Pros, Cons & Real Pricing',
    description: 'Otter.ai reviewed on real pricing: every plan, team costs with workspace member caps, the 300-minute free plan, per-conversation limits, the monthly Business promo in real dollars and Enterprise-only HIPAA.',
    date: '2026-12-12',
    type: 'review',
    tools: ['otter'],
  },
  {
    slug: 'tldv-review',
    title: 'tl;dv Review: Honest Pros, Cons & Real Pricing',
    description: 'tl;dv reviewed on real pricing: every plan, team costs, mixed free and paid seats, the free plan’s retention and AI-note limits, the 3-hour recording cap on every plan and EU hosting.',
    date: '2026-12-12',
    type: 'review',
    tools: ['tldv'],
  },
  {
    slug: 'fathom-review',
    title: 'Fathom Review: Honest Pros, Cons & Real Pricing',
    description: 'Fathom reviewed on real pricing: the unlimited free plan and its AI limits, Premium vs Team with the 2-user minimum, team costs, CRM-sync caps and a HIPAA BAA from the Team plan.',
    date: '2026-12-13',
    type: 'review',
    tools: ['fathom'],
  },
  {
    slug: 'readai-review',
    title: 'Read.ai Meeting Assistant Review: Pros, Cons & Pricing',
    description: 'Read.ai meeting assistant review (Dec 2026): Pro $15/user/mo annual, the strict 5-meeting free cap, same-plan workspace rule, pros, cons and alternatives.',
    date: '2026-12-13',
    type: 'review',
    tools: ['readai'],
  },
  {
    slug: 'ai-notetaker-privacy-security',
    title: 'AI Note-Taker Privacy, Recording Consent & Security Compared (2026)',
    description: 'Fireflies.ai, Otter.ai, tl;dv, Fathom and Read.ai compared on HIPAA/BAA, SOC 2, AI model training, EU hosting, recording consent and data retention (Dec 2026).',
    date: '2026-12-21',
    type: 'guide',
    tools: ['fireflies', 'otter', 'tldv', 'fathom', 'readai'],
  },
  {
    slug: 'ai-notetaker-pricing',
    title: 'AI Meeting Assistant Pricing Compared (Dec 2026)',
    description: 'AI meeting assistant pricing compared (Dec 2026): Fireflies.ai, Otter.ai, tl;dv, Fathom and Read.ai monthly vs annual plans, free-tier limits and team costs.',
    date: '2026-12-19',
    type: 'guide',
    tools: ['fireflies', 'otter', 'tldv', 'fathom', 'readai'],
  },
  {
    slug: 'fathom-vs-assemblyai',
    title: 'Fathom vs AssemblyAI: Turnkey Meeting App vs Speech-to-Text API (2026)',
    description: 'Fathom vs AssemblyAI compared on what each actually does, official pricing (per-seat SaaS vs per-hour API), free tiers, languages and when to buy vs build.',
    date: '2026-12-20',
    type: 'vs',
    tools: ['fathom', 'assemblyai'],
  },
  {
    slug: 'tldv-vs-sembly',
    title: 'tl;dv vs Sembly AI: Pricing, Free Plans & Compliance (2026)',
    description: 'tl;dv vs Sembly AI compared on official annual pricing, free-plan limits, retention windows, Webex support, EU hosting vs HIPAA/SSO and who should pick each.',
    date: '2026-12-20',
    type: 'vs',
    tools: ['tldv', 'sembly'],
  },
  {
    slug: 'best-avoma-alternatives',
    title: 'Best Avoma Alternatives & Competitors (2026): Pricing & Picks',
    description: 'Fathom, Fireflies.ai, tl;dv, Otter.ai and Read.ai compared against Avoma on real Dec 2026 pricing, free plans, CRM sync, add-on costs and HIPAA/SSO.',
    date: '2026-12-20',
    type: 'alt',
    tools: ['avoma', 'fathom', 'fireflies', 'tldv', 'otter', 'readai'],
  },
  {
    slug: 'best-fathom-alternatives',
    title: 'Best Fathom Alternatives & Competitors (2026)',
    description: 'Compare the best Fathom alternatives in 2026: Fireflies.ai, tl;dv, Otter.ai and Read.ai on official pricing, free plans, meeting limits, languages and HIPAA/SSO.',
    date: '2026-12-23',
    type: 'alt',
    tools: ['fathom', 'fireflies', 'tldv', 'otter', 'readai'],
  },
  {
    slug: 'best-fireflies-alternatives',
    title: 'Best Fireflies.ai Alternatives & Competitors (2026)',
    description: 'Compare the best Fireflies.ai alternatives in 2026: Fathom, tl;dv, Otter.ai and Read.ai on official pricing, free storage caps, languages, EU hosting and HIPAA.',
    date: '2026-12-25',
    type: 'alt',
    tools: ['fireflies', 'fathom', 'tldv', 'otter', 'readai'],
  },
  {
    slug: 'best-otter-alternatives',
    title: 'Best Otter.ai Alternatives & Competitors (2026)',
    description: 'Compare the best Otter.ai alternatives in 2026: Fathom, Fireflies.ai, tl;dv and Read.ai on official pricing, free plans, meeting limits, languages and HIPAA.',
    date: '2026-12-28',
    type: 'alt',
    tools: ['otter', 'fathom', 'fireflies', 'tldv', 'readai'],
  },
  {
    slug: 'best-readai-alternatives',
    title: 'Best Read.ai Alternatives & Competitors (2026)',
    description: 'Compare the best Read.ai alternatives in 2026: Fathom, Fireflies.ai, Otter.ai and tl;dv on official pricing, free plans, meeting limits, languages and HIPAA.',
    date: '2026-12-29',
    type: 'alt',
    tools: ['readai', 'fathom', 'fireflies', 'otter', 'tldv'],
  },
];

export const articlesOfType = (...types: ArticleType[]) =>
  LIVE_ARTICLES.filter((a) => types.includes(a.type)).sort((a, b) => b.date.localeCompare(a.date));

/**
 * 3–4 closely related LIVE pages: score = shared tools (10 each) + same type (3) + 1 baseline.
 * Never returns the page itself, tool pages, or anything not listed in LIVE_ARTICLES.
 */
export function relatedArticles(slug: string, type: ArticleType, tools: string[], max = 4): ArticleMeta[] {
  const scored = LIVE_ARTICLES
    .filter((a) => a.slug !== slug && a.type !== 'tool')
    .map((a) => ({ a, score: a.tools.filter((t) => tools.includes(t)).length * 10 + (a.type === type ? 3 : 0) + 1 }))
    .sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date) || x.a.slug.localeCompare(y.a.slug));
  return scored.slice(0, max).map((s) => s.a);
}
