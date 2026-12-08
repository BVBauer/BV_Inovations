/**
 * Search-snippet helpers used by BaseLayout for EVERY page (including routine-made ones):
 * <title> is kept to ~60 characters and <meta name="description"> to ~155 so Google shows them whole.
 * The visible H1 and lede keep the full wording; og:title keeps the full title.
 */
export const TITLE_MAX = 60;
export const DESC_MAX = 155;

export function fitTitle(t: string, max = TITLE_MAX): string {
  const clean = t.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const steps = [
    (s: string) => s.replace('Which Is Better', 'Verdict'),
    (s: string) => s.replace(/ \(Free( Tool)?\)$/, ''),
    (s: string) => s.replace(', Features & Verdict', ' & Verdict'),
    (s: string) => s.replace(/ \(20\d\d\)$/, ''),
  ];
  let s = clean;
  for (const f of steps) { s = f(s); if (s.length <= max) return s; }
  return s.slice(0, max).replace(/\s+\S*$/, '');
}

export function fitDescription(d: string, max = DESC_MAX): string {
  const clean = d.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const end = (s: string) => s.replace(/[\s,;:—–-]+$/, '').replace(/([^.!?])$/, '$1.');
  for (const sep of [' — ', '; ']) {
    const i = clean.indexOf(sep);
    if (i >= 80 && i < max) return end(clean.slice(0, i));
  }
  const cut = clean.slice(0, max);
  const c = cut.lastIndexOf(', ');
  if (c >= 90) return end(cut.slice(0, c));
  return cut.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:]+$/, '') + '…';
}
