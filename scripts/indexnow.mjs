#!/usr/bin/env node
/**
 * IndexNow pinger (no dependencies). NOT ACTIVE until you set up a key:
 *   1. Generate a key (8–128 hex chars) and create public/<KEY>.txt containing exactly the key.
 *   2. Set HOST (the real Cloudflare Pages host) and KEY below.
 * Usage:
 *   node scripts/indexnow.mjs https://HOST/page-a/ https://HOST/page-b/
 *   node scripts/indexnow.mjs --all     # every URL in dist/sitemap-0.xml (run `npm run build` first)
 * Prints the HTTP status; 200 or 202 = accepted.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'example.pages.dev'; // TODO: real host
const KEY = '';                   // TODO: this site's own IndexNow key (do not reuse another site's key)
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

if (!KEY || HOST === 'example.pages.dev') {
  console.error('IndexNow is not configured: set HOST and KEY in scripts/indexnow.mjs and add public/<KEY>.txt first.');
  process.exit(2);
}
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

function urlsFromSitemap() {
  const single = resolve(dist, 'sitemap-0.xml');
  if (existsSync(single)) return locs(readFileSync(single, 'utf8'));
  const index = resolve(dist, 'sitemap-index.xml');
  if (!existsSync(index)) throw new Error('No dist/sitemap-0.xml or dist/sitemap-index.xml — run `npm run build` first.');
  return locs(readFileSync(index, 'utf8')).flatMap((child) => {
    const file = resolve(dist, new URL(child).pathname.replace(/^\//, ''));
    return existsSync(file) ? locs(readFileSync(file, 'utf8')) : [];
  });
}

const args = process.argv.slice(2);
let urlList = args.includes('--all') ? urlsFromSitemap() : args.filter((a) => !a.startsWith('--'));
urlList = [...new Set(urlList)];
const bad = urlList.filter((u) => { try { return new URL(u).host !== HOST; } catch { return true; } });
if (!urlList.length || bad.length) {
  console.error(bad.length ? `Invalid or off-host URLs: ${bad.join(', ')}` : 'No URLs given. Pass URLs or --all.');
  process.exit(2);
}
console.log(`Pinging IndexNow with ${urlList.length} URL(s):`);
urlList.forEach((u) => console.log(`  ${u}`));
const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
});
const body = (await res.text()).trim();
console.log(`HTTP ${res.status} ${res.statusText}${body ? ` — ${body}` : ''}`);
process.exit(res.status === 200 || res.status === 202 ? 0 : 1);
