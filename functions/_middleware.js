// Host canonicalization (GSC "Alternate page with proper canonical tag" / duplicate hosts).
// 301-redirects the non-canonical hostnames of this Cloudflare Pages project to the canonical
// domain, keeping path and query. Preview deploys (<hash>.bv-inovations.pages.dev) are NOT redirected.
const CANONICAL_HOST = 'www.sightplainreviews.com';
const ALIAS_HOSTS = new Set(['sightplainreviews.com', 'bv-inovations.pages.dev']);

export async function onRequest(context) {
  try {
    const url = new URL(context.request.url);
    if (ALIAS_HOSTS.has(url.hostname)) {
      url.protocol = 'https:';
      url.hostname = CANONICAL_HOST;
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
  } catch (_) {
    // Never block a request because of this check.
  }
  return context.next();
}
