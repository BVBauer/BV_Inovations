/**
 * ALL affiliate links live here. Components never hard-code vendor URLs for CTAs.
 *
 * HOW TO USE: apply to each program, then paste your tracked link into `url` and set `placeholder: false`.
 * Until then `url` is the vendor's plain homepage (untracked).
 *
 * Every CTA renders with rel="sponsored nofollow noopener" (see AffiliateLink.astro).
 */
export interface AffiliateLink {
  url: string;
  placeholder: boolean;
  program: string;          // program name, or 'unknown' when no program page has been found
  applyUrl: string | null;  // partner program / signup page, or null when not found
}

export const AFFILIATE_LINKS: Record<string, AffiliateLink> = {
  fireflies: {
    url: 'https://fireflies.ai/', // REPLACE with your tracked Fireflies partner link
    placeholder: true,
    program: 'Fireflies.ai Partnership program',
    applyUrl: 'https://fireflies.ai/affiliate',
  },
  otter: {
    url: 'https://otter.ai/', // REPLACE with your tracked Otter partner link
    placeholder: true,
    program: 'Otter.ai Partner Program',
    applyUrl: 'https://otter.ai/partner-program',
  },
  tldv: {
    url: 'https://tldv.io/', // REPLACE once a tracked tl;dv affiliate link is available
    placeholder: true,
    // Not yet applied (checked 2026-12-08); leave the homepage URL and placeholder: true until a tracked link is available.
    program: 'tl;dv Affiliate Program',
    applyUrl: 'https://tldv.io/partner-programs/',
  },
  fathom: {
    url: 'https://www.fathom.ai/', // REPLACE with your tracked Fathom partner link
    placeholder: true,
    program: 'Fathom Partner Programs',
    applyUrl: 'https://www.fathom.ai/partner-programs',
  },
  readai: {
    url: 'https://www.read.ai/', // REPLACE once a Read.ai affiliate/referral program is found and joined
    placeholder: true,
    // TODO: no Read.ai affiliate program was seen on the 2026-12-05 check — search again before applying.
    program: 'unknown',
    applyUrl: null,
  },
  circleback: {
    url: 'https://circleback.ai/', // plain homepage (untracked); Circleback lists an Affiliates page in its footer — not applied (2026-12-16)
    placeholder: true,
    program: 'Circleback Affiliates',
    applyUrl: null,
  },
  assemblyai: {
    url: 'https://www.assemblyai.com/', // plain homepage (untracked); developer API (2026-12-20)
    placeholder: true,
    program: 'none',
    applyUrl: null,
  },
  sembly: {
    url: 'https://www.sembly.ai/', // plain homepage (untracked); check affiliate program separately (2026-12-20)
    placeholder: true,
    program: 'unknown',
    applyUrl: null,
  },
  avoma: {
    url: 'https://www.avoma.com/', // plain homepage (untracked); check affiliate program separately (2026-12-20)
    placeholder: true,
    program: 'unknown',
    applyUrl: null,
  },
  meetgeek: {
    url: 'https://meetgeek.ai/', // plain homepage (untracked); MeetGeek lists an affiliate program in its menu — not applied (2026-12-16)
    placeholder: true,
    program: 'MeetGeek Affiliate',
    applyUrl: null,
  },
};

export function affiliateUrl(id: string): string {
  const link = AFFILIATE_LINKS[id];
  if (!link) throw new Error(`No affiliate link configured for "${id}" in src/config/affiliate.ts`);
  return link.url;
}
