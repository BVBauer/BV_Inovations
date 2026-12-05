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
- IndexNow: key `15d059b98c0aeab194eceeb9b585f6f0` (public; file `public/15d059b98c0aeab194eceeb9b585f6f0.txt`), host `bv-inovations.pages.dev`. After `git push origin main`, wait 60 seconds for the Cloudflare deploy, then run `npm run indexnow -- <new page URLs>` (or `-- --all` after a build). HTTP 200/202 = accepted.
- Canonical URL: `https://bv-inovations.pages.dev`; contact email `celtbauer@gmail.com` (both in `src/config/site.ts`).
