# PlainSight Notes — Astro + Tailwind affiliate comparison site

Static site (Astro 7, Tailwind CSS 4) comparing AI meeting assistants and note-takers: Fireflies.ai, Otter.ai, tl;dv, Fathom, Read.ai. Node >= 22.

## Run
    npm install
    npm run dev       # http://localhost:4321
    npm run build     # outputs to dist/ (rebuildable, not source)
    npm run preview

## Where things live
- `src/config/site.ts` — brand name (change `SITE.name` once), canonical URL (placeholder), FTC disclosure sentence.
- `src/config/affiliate.ts` — ALL affiliate links (plain vendor homepages, `placeholder: true`) plus each program's apply URL. tl;dv = `tl;dv Affiliate Program` (apply at https://tldv.io/partner-programs/, not yet applied); Read.ai program = `unknown` (TODO: find one).
- `src/data/tools.ts` — every figure as a `Fig` (`value`, `status`, `source`, `checked`). `value: null` + `'verify'` = not confirmed.
- `src/data/articles.ts` — registry of LIVE pages; feeds the homepage, hubs and the automatic Related Comparisons & Reviews block.
- `src/layouts/ArticleLayout.astro` — article template (top disclosure, breadcrumbs, sticky CTA, JSON-LD Article/BreadcrumbList/ItemList/FAQPage/Review).
- `src/pages/fireflies-vs-otter.astro` — flagship article; copy it for new pages.
- `docs/KEYWORD_PLAN.md` — the 20-page plan. `docs/SOCIAL_RECAPS.md` — ~250-word copy-paste recaps of each article.
- `src/pages/tools/` + `src/lib/calculators.ts` — free calculators (meeting ROI, free-tier checker); `tests/calculators.test.mjs` (`npm test`); `scripts/validate-faq.mjs` (`npm run validate:faq`).
- `scripts/indexnow.mjs` — IndexNow pinger (`npm run indexnow -- <urls>` or `-- --all`).

## Before launch (TODO)
1. (Done) Canonical is `https://www.sightplainreviews.com` in `astro.config.mjs`, `src/config/site.ts`, `public/robots.txt`, `public/llms.txt`, `scripts/indexnow.mjs`.
2. Resolve the remaining `verify` figures in `src/data/tools.ts` (list via `unverifiedFigures()`); figures were browser-verified on 2026-12-06 for all five tools (owner-verified batches in `VERIFIED_UPDATES_DEC6` and `VERIFIED_UPDATES_DEC6_BATCH2`). No matrix or plan-price figures remain on status `verify`. Residual caveats: Read.ai Free storage and AI usage caps, and Fireflies credit-use-per-summary, which are not inventable figures.
3. Apply to the affiliate programs and paste tracked links into `affiliate.ts`; set `contactEmail` in `site.ts`.
4. Rename the brand if wanted; regenerate `public/og-default.png`.

## Deploy (Cloudflare Pages)
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: 22 or newer (set `NODE_VERSION=22` if needed)
- Then submit `https://YOURDOMAIN/sitemap-index.xml` in Google Search Console.

## Pushing to GitHub without storing a token
    git -c http.extraHeader="Authorization: Basic $(printf 'x-access-token:%s' "$GITHUB_PAT_BV_CREATIONS" | base64 -w0)" push -u origin main
