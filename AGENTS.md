## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)

## Project conventions
- Every new page must be added to `src/data/articles.ts` (with `type` and `tools`); the homepage list, /comparisons/, /alternatives/, /reviews/, /guides/ and the Related Comparisons & Reviews block update automatically. Only add pages that are live. Plan lives in `docs/KEYWORD_PLAN.md` (mark pages LIVE when published).
- All CTA links go through `AffiliateLink.astro` / `affiliateUrl()` in `src/config/affiliate.ts`. Never hard-code vendor URLs in pages.
- Never invent a figure. Every price/limit is a `Fig` in `src/data/tools.ts` with `status` ('verified' | 'verify'), `source` URL and `checked` date. Unconfirmed = `value: null` + `'verify'`. Promotional prices must be labelled as promotions. Note per-seat pricing and minimum seats.
- Article pages use `ArticleLayout` (top FTC disclosure, sticky CTA, JSON-LD, FAQ schema, Related block). Prose in articles must read figures from `tools.ts` (use `show()`), not retype them, unless quoting a labelled promotion.
- The FTC sentence lives in `src/config/site.ts` (`DISCLOSURE_SENTENCE`); the site name is `SITE.name` there.
- Article titles use the three formats in `docs/KEYWORD_PLAN.md`.
- Never put tokens in the git remote URL or git config; push with a one-off `http.extraHeader` (see README).
- IndexNow: key `da03537d86da4c0290e4471931b3406f` (public; file `public/da03537d86da4c0290e4471931b3406f.txt`), host `www.sightplainreviews.com`. After `git push origin main`, wait 60 seconds for the Cloudflare deploy, then run `npm run indexnow -- <new page URLs>` (or `-- --all` after a build). HTTP 200/202 = accepted.
- Brand: **PlainSight Notes**, part of **PlainSight Media Network** (`SITE.network`; use it wherever an operator/publisher is named).
- Canonical URL: `https://www.sightplainreviews.com`; contact email `celtbauer@gmail.com` (both in `src/config/site.ts`).
- Social recaps: every new article gets a ~250-word recap appended to `docs/SOCIAL_RECAPS.md` (verified figures from `tools.ts` only, who should pick which, and a link to the full page). Part of the publishing routine, right after the article is live.
- Comparison articles (`type="comparison"`) must pass a `quickVerdict` prop to `ArticleLayout` (Best Overall, Best Free/Starter Value, Best for Teams). Build reasons from `tools.ts` figures; picks must agree with the article's verdict section. The build fails if it is missing.
- FAQ JSON-LD comes from the same `faqs` array as the visible FAQ. After a build run `npm run validate:faq` (exactly one valid FAQPage block per FAQ page, matching the visible text). Run `npm test` for the calculator math tests.
- Calculators live in `src/pages/tools/` with pure math in `src/lib/calculators.ts`; they read prices and caps from `tools.ts` (numeric mirrors `monthlyUsd`, `yearlyUsd`, `freeCaps`, etc. — keep them in sync with the display strings; `npm test` checks this). New tool pages go in `articles.ts` with `type: 'tool'` (they appear in the Free Tools nav) and in `public/llms.txt`.
- `VERIFIED_UPDATES_DEC6` and `VERIFIED_UPDATES_DEC6_BATCH2` in `src/data/tools.ts` are the audit records of owner-verified vendor details (2026-12-06), already merged into the figures. `VERIFIED_UPDATES_DEC7`, `VERIFIED_UPDATES_DEC8`, `VERIFIED_UPDATES_DEC9`, `VERIFIED_UPDATES_DEC10`, `VERIFIED_UPDATES_DEC11` and `VERIFIED_UPDATES_DEC12` record the 2026-12-07, 2026-12-08, 2026-12-09, 2026-12-10, 2026-12-11 and 2026-12-12 pricing-page re-checks (2026-12-12: no price changed; Fathom Premium monthly not captured, so it keeps a 2026-12-11 check-date override; Otter annual prices still shown with no promotion label and no Cyber Monday wording; Otter shows a separate “India-issued credit card” footnote not tied to a price; Otter Pro CRM sync read “5 users” a third time but stays 'verify') (2026-12-11: no price changed; Fathom Premium monthly and Otter Student re-captured, so their check-date overrides were removed; Otter annual prices shown with no promotion label; Otter CRM-sync counts read 1/5/unlimited again but stay 'verify'; `ATS_INTEGRATIONS` and `FF_INTEGRATIONS_COUNT` record vendor integrations pages fetched 2026-12-11) (2026-12-10: no price changed; Otter's $30 monthly Business list price was re-confirmed next to the labelled $24 3-month promo; Otter's per-plan CRM-sync user counts became 'verify' after conflicting reads, so pages no longer quote 1/5 users; Fathom Premium monthly $20 and Otter Student keep their 2026-12-09 check date because they were not captured) (no price changed on 2026-12-09; Otter's $30 monthly Business list price keeps its 2026-12-08 check date because the monthly plan cards could not be re-read, while the plan table showed $24). Otter's $8.33 Pro / $19.99 Business annual prices are regular prices; since 2026-12-07 no annual Cyber Monday/first-time promo is shown (`firstYearPromoYearlyUsd` is unset), and the only Otter promo is 20% off for 3 months on monthly Business ($24; the page's “first-time subscribers only” footnote is not tied to a specific price), described in notes and never used as a price. Fathom languages: 38 transcript languages INCLUDING English (help center), 7 native, 29 via Ask Fathom translation.
- Plan routine: publish the two rows marked **NEXT** in `docs/KEYWORD_PLAN.md`, mark them LIVE, then mark the following two rows NEXT. Each new page also needs: `articles.ts` entry, `public/llms.txt` line, SOCIAL_RECAPS entry, build + `npm test` + `npm run validate:faq`, push, live check, IndexNow.

## Visual design (warm editorial palette) — rules for every page, including routine-made ones
Tokens live in `src/styles/global.css` (`@theme`). Existing Tailwind names are remapped, so just use the normal utilities and the pages inherit the look. Don't hard-code hex colors in pages.
- **Surfaces:** page `bg-linen` #FAF8F5 (set on `body`); hero wash `bg-gradient-to-b from-wash to-linen` (#F4EFE6 → #FAF8F5); cards/tables `bg-white` + `border-slate-200` (= #E7E2D8) + `shadow-warm`; alternating table rows `even:bg-slate-50` (= #F7F4EE); footer `bg-wash`.
- **Primary (forest sage):** `brand-600` #2E5A4C, hover `brand-700` #23473C, dark table header `brand-900` #1F3D33, tints `brand-50/100`. Used for CTA buttons (`AffiliateLink`), links, nav highlights/active state, the brand mark, calculator focus rings.
- **Secondary (terracotta):** `terra-500` #C26D4A (borders/icons only, 3.5:1 — never small text), `terra-50` #FEF6F0 tint, `terra-700` #9A4B2C for text on the tint (5.8:1). Used for winner pills and callout borders (Quick Verdict, "best value" boxes). `amber-*` is remapped to the same warm family (verify badges, notices); `emerald-*` → sage (fits / pros); `rose-*` → clay (hits a cap / cons).
- **Text:** headings `text-slate-900` (#1E293B), body `text-slate-600` (#475569), muted `text-slate-500` (#5B6A7E, AA on linen/white/row tint). Keep WCAG AA: white on `brand-600`/`brand-700` and `terra-700` on `terra-50` are verified.
- **Shared components (use them, don't restyle ad hoc):** `Header` (sticky translucent linen, `BrandMark` lens-and-note emblem, desktop nav + no-JS mobile `<details>` menu, Free Tools dropdown fed by `articles.ts` `type:'tool'`), `ComparisonMatrix` (`ToolBadge` initials, `WinnerBadge`, optional `winners` prop, auto "Lowest entry price" pill), `QuickVerdict` (terracotta callout with `WinnerBadge` slot labels), `PricingTable`, `ProsCons`, `ArticleCards`, `RelatedArticles`, `StickyCTA`, `Footer`, `ArticleLayout`/`ToolLayout`.
- **Tool initial badges:** `ToolBadge` has a muted color per tool id (fireflies ochre #8A6D3B, otter steel #3F6C8C, tldv plum #7A5C8E, fathom teal #3E7F7A, readai clay #8B5E4B). Add a new tool's color there. `WinnerBadge` = terracotta pill; only for real winners/lowest-price, never decoration.
- **Homepage:** hero wash band + 3-item trust strip ("Prices Verified Directly From Vendor Pages", "Zero Paid Rankings", "Updated Daily").
- `public/og-default.png` is generated in the same palette (linen, sage lens emblem, charcoal text).

## Site upgrades (2026-12-08) — conventions for routine-made pages
- **SEO snippets are automatic:** `BaseLayout` runs every `title` through `fitTitle()` (≤60 chars; e.g. "Which Is Better" → "Verdict") and every `description` through `fitDescription()` (≤155 chars) from `src/lib/seo.ts`. The visible H1/lede and og:title keep the full wording. Keep writing titles in the KEYWORD_PLAN formats; check the built `<title>` reads well.
- **Site-wide JSON-LD:** `BaseLayout` emits Organization (with `/logo.png`) + WebSite on every page; pages add their own blocks (Article/Breadcrumb/FAQ/ItemList). Don't add a second Organization/WebSite block. Hubs (`IndexPage`) emit CollectionPage + BreadcrumbList.
- **ArticleLayout** now: tool badges + "Prices verified <date>" pill (links to /pricing-changes/), an automatic table of contents from the article's `<h2>`s (ids are added if missing; sidebar on desktop, collapsible on mobile), a "Run your own numbers" callout listing `type:'tool'` pages, FAQ, Related block. Just use plain `<h2>` section headings.
- **ArticleCards** is the one card grid (homepage, hubs, Related, tool pages, 404). Props: `as` (heading tag), `showDate`, `cols`, `fallback` (empty hubs show the live comparisons). Wrapper class `.no-prose` opts a block out of `.prose-article` typography.
- **ComparisonMatrix** scrolls inside a box with a sticky header row and sticky first column.
- **Homepage**: hero with two CTAs (#picker, #matrix), `NotetakerPicker` ("Find your notetaker in 30 seconds"; logic `pickNotetakers`/`pickCells` in `src/lib/calculators.ts`, tested in `npm test`), "five tools at a glance" cards (with links to every live comparison featuring each tool), matrix, comparisons, free tools, "How we check pricing".
- **Price change log** `/pricing-changes/` (footer link) is built from the `VERIFIED_UPDATES_*` records in `tools.ts`. When a routine adds a new `VERIFIED_UPDATES_<DATE>` record, add its date to `RECHECKS` (and any before/after price change to `CHANGES`) in `src/pages/pricing-changes.astro`. Never add unrecorded changes.
- **Real 404:** `src/pages/404.astro` → `dist/404.html`; Cloudflare Pages serves it with HTTP 404 for unknown paths (noindex, excluded from the sitemap). So the routine's live check should test the HTTP status (`curl -s -o /dev/null -w '%{http_code}' <url>` must be 200) instead of comparing titles; a missing page now returns 404 instead of the homepage.
- **Sitemap:** `/sitemap-index.xml` (robots.txt points to it); `/sitemap.xml` 301-redirects to it via `public/_redirects`.
