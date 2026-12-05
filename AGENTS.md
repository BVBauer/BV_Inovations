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
- Canonical URL: `https://www.sightplainreviews.com`; contact email `celtbauer@gmail.com` (both in `src/config/site.ts`).
- Social recaps: every new article gets a ~250-word recap appended to `docs/SOCIAL_RECAPS.md` (verified figures from `tools.ts` only, who should pick which, and a link to the full page). Part of the publishing routine, right after the article is live.
- Comparison articles (`type="comparison"`) must pass a `quickVerdict` prop to `ArticleLayout` (Best Overall, Best Free/Starter Value, Best for Teams). Build reasons from `tools.ts` figures; picks must agree with the article's verdict section. The build fails if it is missing.
- FAQ JSON-LD comes from the same `faqs` array as the visible FAQ. After a build run `npm run validate:faq` (exactly one valid FAQPage block per FAQ page, matching the visible text). Run `npm test` for the calculator math tests.
- Calculators live in `src/pages/tools/` with pure math in `src/lib/calculators.ts`; they read prices and caps from `tools.ts` (numeric mirrors `monthlyUsd`, `yearlyUsd`, `freeCaps`, etc. — keep them in sync with the display strings; `npm test` checks this). New tool pages go in `articles.ts` with `type: 'tool'` (they appear in the Free Tools nav) and in `public/llms.txt`.
