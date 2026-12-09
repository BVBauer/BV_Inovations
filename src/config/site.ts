// Brand — change `name` here and it updates everywhere (header, footer, schema, titles). Spelling of the domain is "sightplain" (not plainsight).
export const SITE = {
  name: 'PlainSight Notes',
  tagline: 'Honest, data-backed comparisons of AI meeting assistants and note-takers.',
  description:
    'Compare AI meeting assistants and note-takers — Fireflies.ai, Otter.ai, tl;dv, Fathom and Read.ai — with pricing and limits checked against each vendor’s own pages.',
  // Live site URL (custom domain on the bv-inovations Cloudflare Pages project). Keep in sync with `site` in astro.config.mjs, public/robots.txt, public/llms.txt, scripts/indexnow.mjs.
  url: 'https://www.sightplainreviews.com',
  contactEmail: 'celtbauer@gmail.com',
  // Parent brand shared by all PlainSight sites. Use where an operator or publisher is named.
  network: 'PlainSight Media Network',
};

// FTC one-sentence disclosure — shown at the TOP of every page.
export const DISCLOSURE_SENTENCE =
  'Disclosure: We may earn a commission if you purchase through our links at no extra cost to you.';
