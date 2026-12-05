#!/usr/bin/env node
/**
 * Validates FAQPage JSON-LD in the built site (run `npm run build` first, then `npm run validate:faq`).
 * Rules, per built HTML page:
 *  - a page with a visible FAQ section has EXACTLY ONE FAQPage block; a page without one has none;
 *  - the block parses as JSON, has @context schema.org, @type FAQPage, and a non-empty mainEntity of Question/Answer pairs
 *    (non-empty name + acceptedAnswer.text, no duplicate questions);
 *  - the questions and answers match the visible FAQ text, in order.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

let pages = 0, withFaq = 0, qas = 0; const errors = [];
for (const file of walk(dist)) {
  const name = '/' + relative(dist, file).replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  pages++;
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const faqBlocks = [];
  for (const b of blocks) {
    let j; try { j = JSON.parse(b); } catch (e) { errors.push(`${name}: invalid JSON-LD (${e.message})`); continue; }
    if (j['@type'] === 'FAQPage') faqBlocks.push(j);
  }
  const section = html.match(/<section[^>]*aria-labelledby="faq-h"[\s\S]*?<\/section>/);
  const visible = section ? [...section[0].matchAll(/<details[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ q: text(m[1]), a: text(m[2]) })) : [];
  if (!visible.length) { if (faqBlocks.length) errors.push(`${name}: has FAQPage JSON-LD but no visible FAQ`); continue; }
  withFaq++;
  if (faqBlocks.length !== 1) { errors.push(`${name}: expected exactly 1 FAQPage block, found ${faqBlocks.length}`); continue; }
  const f = faqBlocks[0];
  if (f['@context'] !== 'https://schema.org') errors.push(`${name}: @context must be https://schema.org`);
  if (!Array.isArray(f.mainEntity) || !f.mainEntity.length) { errors.push(`${name}: mainEntity empty`); continue; }
  const seen = new Set();
  f.mainEntity.forEach((q, i) => {
    const qn = q.name, at = q.acceptedAnswer?.text;
    if (q['@type'] !== 'Question' || typeof qn !== 'string' || !qn.trim()) errors.push(`${name}: item ${i} is not a valid Question`);
    if (q.acceptedAnswer?.['@type'] !== 'Answer' || typeof at !== 'string' || !at.trim()) errors.push(`${name}: item ${i} has no valid acceptedAnswer.text`);
    if (seen.has(qn)) errors.push(`${name}: duplicate question "${qn}"`); seen.add(qn);
    const v = visible[i];
    if (!v) errors.push(`${name}: JSON-LD has more questions than the visible FAQ`);
    else {
      if (text(String(qn)) !== v.q) errors.push(`${name}: question ${i + 1} differs from the visible FAQ`);
      if (text(String(at)) !== v.a) errors.push(`${name}: answer ${i + 1} differs from the visible FAQ`);
    }
    qas++;
  });
  if (visible.length !== f.mainEntity.length) errors.push(`${name}: visible FAQ has ${visible.length} items, JSON-LD has ${f.mainEntity.length}`);
}
console.log(`Checked ${pages} pages; ${withFaq} have a FAQ; ${qas} Q&A pairs validated.`);
if (errors.length) { console.error('FAQ validation FAILED:\n - ' + errors.join('\n - ')); process.exit(1); }
console.log('FAQ JSON-LD OK: exactly one valid FAQPage block per FAQ page, matching the visible text.');
