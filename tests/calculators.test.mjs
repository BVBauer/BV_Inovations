// Unit tests for the calculator math: `npm test` (plain node, no framework). Reads real data from src/data/tools.ts.
import assert from 'node:assert/strict';
import { TOOLS, toolById, planOf } from '../src/data/tools.ts';
import * as C from '../src/lib/calculators.ts';

let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const near = (a, b, e = 0.005) => assert.ok(Math.abs(a - b) <= e, `${a} !~ ${b}`);

// --- data consistency: numeric mirrors must match the verified display strings ---
t('numeric mirrors match the price strings in tools.ts', () => {
  const dollars = (s) => (s ? [...s.matchAll(/\$([\d,]+(?:\.\d+)?)/g)].map((m) => Number(m[1].replace(/,/g, ''))) : []);
  let checked = 0;
  for (const tool of TOOLS) for (const p of tool.plans) {
    if (p.monthlyUsd !== undefined) { assert.equal(dollars(p.monthly.value)[0], p.monthlyUsd, `${tool.id}/${p.name} monthly`); checked++; }
    if (p.yearlyUsd !== undefined) { assert.equal(dollars(p.yearly.value)[0], p.yearlyUsd, `${tool.id}/${p.name} yearly`); checked++; }
  }
  assert.ok(checked >= 20);
  assert.equal(planOf(toolById('fathom'), 'Team').minSeats, 2);
  assert.equal(planOf(toolById('fathom'), 'Business').minSeats, 2);
  assert.equal(planOf(toolById('otter'), 'Pro').firstYearPromoYearlyUsd, undefined); // no first-year annual promo shown on 2026-12-07
  assert.equal(planOf(toolById('otter'), 'Business').monthlyUsd, 30); // regular monthly (the $24 first-3-months offer is a promo)
  assert.equal(planOf(toolById('fireflies'), 'Enterprise').annualOnly, true);
});

// --- ROI ---
const base = { ...C.ROI_DEFAULTS };
t('savings: 5 people x 8 meetings x 10 min x 75% = 5 h/week, 21.65 h/month, $250/week, $1,082.50/month', () => {
  const s = C.calcSavings(base);
  near(s.weeklyHours, 5); near(s.monthlyHours, 21.65); near(s.weeklyUsd, 250); near(s.monthlyUsd, 1082.5);
});
t('Fireflies Pro, monthly, 5 seats = $90', () => {
  const q = C.quotePlan(planOf(toolById('fireflies'), 'Pro'), base);
  assert.equal(q.monthlyCost, 90); assert.equal(q.seats, 5);
});
t('Fireflies Pro, annual, 5 seats = $50', () => {
  assert.equal(C.quotePlan(planOf(toolById('fireflies'), 'Pro'), { ...base, billing: 'annual' }).monthlyCost, 50);
});
t('Fathom Team enforces the 2-seat minimum for a 1-person team', () => {
  const q = C.quotePlan(planOf(toolById('fathom'), 'Team'), { ...base, teamSize: 1 });
  assert.equal(q.seats, 2); assert.equal(q.monthlyCost, 38); assert.ok(q.minSeatsApplied);
  const q2 = C.quotePlan(planOf(toolById('fathom'), 'Business'), { ...base, teamSize: 1, billing: 'annual' });
  assert.equal(q2.monthlyCost, 50);
});
t('annual-only plans: monthly billing shows the annual price and says so', () => {
  const q = C.quotePlan(planOf(toolById('fireflies'), 'Enterprise'), base);
  assert.equal(q.billingUsed, 'annual'); assert.ok(q.annualOnlyForced); assert.equal(q.monthlyCost, 195);
  assert.ok(q.notes.some((x) => /Annual billing only/.test(x)));
  assert.equal(C.quotePlan(planOf(toolById('fathom'), 'Enterprise'), { ...base, billing: 'annual' }).monthlyCost, 175);
});
t('Otter uses regular prices: annual $8.33 / $19.99 are regular, with no annual promo', () => {
  const pro = planOf(toolById('otter'), 'Pro');
  const a = C.quotePlan(pro, { ...base, billing: 'annual' });
  assert.ok(!a.promo); assert.equal(a.monthlyCost, 41.65); assert.ok(!a.notes.some((x) => /\$4\.17|Cyber Monday banner \(/.test(x)) && a.notes.some((x) => /Regular annual price/.test(x)));
  const m = C.quotePlan(pro, base);
  assert.ok(!m.promo); assert.equal(m.monthlyCost, 84.95);
  assert.equal(C.quotePlan(planOf(toolById('otter'), 'Business'), { ...base, billing: 'annual' }).monthlyCost, 99.95);
});
t('Otter Business monthly is the regular $30 and the first-3-months $24 offer is only a note', () => {
  const q = C.quotePlan(planOf(toolById('otter'), 'Business'), base);
  assert.equal(q.monthlyCost, 150); assert.ok(q.notes.some((x) => /20% off for 3 months/.test(x)));
});
t('Otter has no price for Enterprise/Student in the calculator; Otter Business flags >25 members', () => {
  const q = C.quotePlan(planOf(toolById('otter'), 'Business'), { ...base, teamSize: 30 });
  assert.ok(q.exceedsMaxSeats);
  assert.ok(!C.hasPrice(planOf(toolById('otter'), 'Enterprise')));
});
t('auto tier: cheapest tier whose confirmed limit covers the meeting length', () => {
  const s = C.calcSavings(base);
  assert.equal(C.quoteVendor(toolById('otter').plans, base, s).quote.planName, 'Pro'); // 45 min <= 90
  const long = { ...base, meetingMinutes: 120 };
  assert.equal(C.quoteVendor(toolById('otter').plans, long, C.calcSavings(long)).quote.planName, 'Business'); // Pro caps at 90
  const longer = { ...base, meetingMinutes: 200 };
  assert.equal(C.quoteVendor(toolById('fireflies').plans, longer, C.calcSavings(longer)).quote.planName, 'Enterprise'); // Pro 2h and Business 3h caps (verified 2026-12-06) are too short; Enterprise allows 4h
});
t('explicit tier choice is respected; net ROI math', () => {
  const s = C.calcSavings(base);
  const r = C.quoteVendor(toolById('fireflies').plans, base, s, 'Business');
  assert.equal(r.quote.planName, 'Business'); assert.ok(!r.auto);
  assert.equal(r.quote.monthlyCost, 145); near(r.netMonthly, 1082.5 - 145); near(r.roiPct, ((1082.5 - 145) / 145) * 100, 0.01);
});
t('unknown tier name falls back to auto', () => {
  const s = C.calcSavings(base);
  assert.ok(C.quoteVendor(toolById('tldv').plans, base, s, 'Nope').auto);
});

// --- Free tier checker ---
const free = (id, i) => C.checkFree(toolById(id).freeCaps, { aiMeetings: null, uploads: null, ...i });
const std = { meetingsPerWeek: 6, meetingMinutes: 45 };
t('Read.ai: 6 meetings/week hits the 5 meetings/month cap; 1 meeting/week fits-unconfirmed', () => {
  const r = free('readai', std); assert.equal(r.status, 'hits'); assert.ok(r.hits.some((h) => /5 meetings a month/.test(h)));
  assert.equal(free('readai', { meetingsPerWeek: 1, meetingMinutes: 45 }).status, 'unconfirmed'); // AI caps/storage unconfirmed
  assert.equal(free('readai', { meetingsPerWeek: 1, meetingMinutes: 90 }).status, 'hits'); // 1-hour limit
});
t('Otter Basic: 30-minute cap, 300 min/month, 3 imports', () => {
  assert.ok(free('otter', std).hits.some((h) => /30-minute/.test(h)));
  const r = free('otter', { meetingsPerWeek: 4, meetingMinutes: 25, uploads: 4 });
  assert.ok(r.hits.some((h) => /3 uploads/.test(h))); assert.ok(r.hits.some((h) => /300 minutes a month/.test(h)));
  assert.equal(free('otter', { meetingsPerWeek: 2, meetingMinutes: 20 }).status, 'fits'); // 173 min/month, 8.66 meetings
});
t('Fireflies Free: 2-hour limit, 400 min storage, 20 AI credits (use per summary unconfirmed)', () => {
  assert.equal(free('fireflies', { meetingsPerWeek: 2, meetingMinutes: 30 }).status, 'fits');
  assert.ok(free('fireflies', { meetingsPerWeek: 2, meetingMinutes: 130 }).hits.some((h) => /2-hour/.test(h)));
  assert.ok(free('fireflies', std).hits.some((h) => /400 minutes of storage/.test(h))); // 6*4.33*45 = 1169 > 400
  assert.ok(free('fireflies', { meetingsPerWeek: 2, meetingMinutes: 30, aiMeetings: 25 }).hits.some((h) => /20 AI credits/.test(h)));
  assert.equal(free('fireflies', { meetingsPerWeek: 2, meetingMinutes: 30, aiMeetings: 5 }).status, 'unconfirmed');
});
t('tl;dv Free: 3-hour limit, AI notes for 10 meetings, 5 uploads, 3-month retention', () => {
  assert.equal(free('tldv', std).status, 'fits');
  assert.ok(free('tldv', { ...std, meetingMinutes: 200 }).hits.some((h) => /3-hour/.test(h)));
  assert.ok(free('tldv', { ...std, aiMeetings: 12 }).hits.some((h) => /AI notes for 10/.test(h)));
  assert.ok(free('tldv', { ...std, uploads: 6 }).hits.some((h) => /5 uploads/.test(h)));
  assert.ok(free('tldv', std).notes.some((x) => /3 months/.test(x)));
});
t('Fathom Free has no meeting-length cap: it fits, with the template/Ask Fathom caveat as a note', () => {
  const r = free('fathom', { meetingsPerWeek: 1, meetingMinutes: 600 });
  assert.equal(r.status, 'fits'); assert.equal(r.hits.length, 0); assert.deepEqual(r.unconfirmed, []);
  assert.ok(r.notes.some((x) => /first 5 calls a month/.test(x)));
});
t('tl;dv Free: 40 web recordings a week cap', () => {
  assert.ok(free('tldv', { meetingsPerWeek: 45, meetingMinutes: 30 }).hits.some((h) => /40 web recordings a week/.test(h)));
  assert.ok(!free('tldv', std).hits.some((h) => /web recordings/.test(h)));
});
t('Fireflies Free notes the Auto-Join requirement', () => {
  assert.ok(free('fireflies', { meetingsPerWeek: 2, meetingMinutes: 30 }).notes.some((x) => /Auto-Join/.test(x)));
});
t('Fathom paid plans have no meeting-length cap, so the length check passes', () => {
  const q = C.quotePlan(planOf(toolById('fathom'), 'Team'), { ...base, meetingMinutes: 600 });
  assert.equal(q.length, 'ok'); assert.ok(!q.notes.some((x) => /not confirmed/.test(x)));
});
t('a month is 4.33 weeks', () => { assert.equal(C.WEEKS_PER_MONTH, 4.33); });

// --- notetaker picker ---
const pickData = TOOLS.map((x) => ({ id: x.id, name: x.name, freeCaps: x.freeCaps, plans: x.plans }));
t('picker ranks every tool by monthly cost, free fits first', () => {
  const r = C.pickNotetakers(pickData, C.PICK_DEFAULTS);
  assert.equal(r.length, TOOLS.length);
  const costs = r.map((x) => x.monthlyCost ?? Infinity);
  assert.deepEqual(costs, [...costs].sort((a, b) => a - b));
  for (const x of r) if (x.route === 'free') { assert.equal(x.free.status, 'fits'); assert.equal(x.monthlyCost, 0); }
});
t('picker paid route = cheapest priced plan that covers the meeting length', () => {
  const i = { ...C.PICK_DEFAULTS, pref: 'paid', teamSize: 3, meetingMinutes: 150, billing: 'annual' };
  for (const x of C.pickNotetakers(pickData, i)) {
    assert.notEqual(x.route, 'free');
    const tool = toolById(x.id);
    const ok = tool.plans.filter(C.hasPrice).map((p) => C.quotePlan(p, i)).filter((q) => q && q.length === 'ok' && !q.exceedsMaxSeats);
    if (!ok.length) { assert.equal(x.route, 'none'); continue; }
    assert.equal(x.monthlyCost, Math.min(...ok.map((q) => q.monthlyCost)));
    assert.ok(x.paid.length === 'ok');
  }
});
t('picker: a free plan whose per-meeting cap is too short is never the free route', () => {
  const i = { ...C.PICK_DEFAULTS, meetingMinutes: 600 };
  for (const x of C.pickNotetakers(pickData, i)) {
    const cap = toolById(x.id).freeCaps?.maxMeetingMinutes;
    if (typeof cap === 'number' && cap < 600) assert.notEqual(x.route, 'free');
  }
});
t('picker cells: free rows cost $0, paid rows show the plan and per-seat price', () => {
  const i = { ...C.PICK_DEFAULTS, pref: 'paid' };
  for (const x of C.pickNotetakers(pickData, i)) {
    const c = C.pickCells(x, i);
    if (x.route === 'paid') { assert.ok(c.main.startsWith(x.paid.planName)); assert.ok(c.cost.endsWith('/mo')); }
  }
  for (const x of C.pickNotetakers(pickData, C.PICK_DEFAULTS)) if (x.route === 'free') assert.equal(C.pickCells(x, C.PICK_DEFAULTS).cost, '$0');
});

console.log(`\n${n} tests passed`);
