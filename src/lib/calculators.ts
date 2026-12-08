/**
 * Pure calculator logic shared by the build (default render) and the browser (live updates).
 * No dependencies and no data leaves the page. Every price and cap comes in as an argument read from
 * src/data/tools.ts by the page — nothing is hard-coded here except the 4.33 weeks-per-month convention.
 * (Type-only imports so this file can be unit-tested with plain node: `npm test`.)
 */
import type { Plan, FreeCaps } from '../data/tools';

/** A month is treated as 4.33 weeks everywhere on this site's calculators. */
export const WEEKS_PER_MONTH = 4.33;

// ---------- formatting ----------
export const fmtUsd = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
export const fmtUsd2 = (n: number) => `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtNum = (n: number, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString('en-US', { maximumFractionDigits: d });
export const fmtPct = (n: number | null) => (n === null ? 'n/a' : `${Math.round(n).toLocaleString('en-US')}%`);
export function fmtMinutes(m: number): string {
  if (m >= 60 && m % 60 === 0) return `${m / 60}-hour`;
  return `${m}-minute`;
}

// ---------- Meeting ROI ----------
export type Billing = 'monthly' | 'annual';
export interface RoiInput {
  teamSize: number; meetingsPerWeek: number; meetingMinutes: number; noteMinutes: number;
  savedPct: number; hourlyCost: number; billing: Billing;
}
/** Example assumptions (NOT benchmarks) so the page shows something on first load. */
export const ROI_DEFAULTS: RoiInput = { teamSize: 5, meetingsPerWeek: 8, meetingMinutes: 45, noteMinutes: 10, savedPct: 75, hourlyCost: 50, billing: 'monthly' };

export interface Savings { weeklyHours: number; monthlyHours: number; weeklyUsd: number; monthlyUsd: number }
export function calcSavings(i: RoiInput): Savings {
  const weeklyHours = (i.teamSize * i.meetingsPerWeek * i.noteMinutes * (i.savedPct / 100)) / 60;
  const monthlyHours = weeklyHours * WEEKS_PER_MONTH;
  return { weeklyHours, monthlyHours, weeklyUsd: weeklyHours * i.hourlyCost, monthlyUsd: monthlyHours * i.hourlyCost };
}

export type LengthStatus = 'ok' | 'too-short' | 'unconfirmed';
export interface Quote {
  planName: string;
  seats: number;             // seats billed (team size, raised to the plan's minimum)
  perSeat: number;           // USD per seat per month actually used
  monthlyCost: number;       // seats × perSeat, rounded to cents
  billingUsed: Billing;      // 'annual' when annual billing was chosen OR the plan is annual-only
  annualOnlyForced: boolean; // monthly billing requested but the plan is annual-only
  promo: boolean;            // the price used is a promotion
  minSeatsApplied: boolean;
  exceedsMaxSeats: boolean;
  length: LengthStatus;
  maxMeetingMinutes?: number;
  notes: string[];
}
export const hasPrice = (p: Plan) => p.monthlyUsd !== undefined || p.yearlyUsd !== undefined;

/** Quote one plan for a team. Returns null when the plan has no price for the chosen billing. */
export function quotePlan(plan: Plan, i: Pick<RoiInput, 'teamSize' | 'billing' | 'meetingMinutes'>): Quote | null {
  let perSeat: number | undefined; let billingUsed: Billing = i.billing; let annualOnlyForced = false;
  if (i.billing === 'monthly') {
    if (plan.monthlyUsd !== undefined) perSeat = plan.monthlyUsd;
    else if (plan.annualOnly && plan.yearlyUsd !== undefined) { perSeat = plan.yearlyUsd; billingUsed = 'annual'; annualOnlyForced = true; }
  } else {
    perSeat = plan.yearlyUsd;
  }
  if (perSeat === undefined) return null;
  const minSeats = plan.minSeats ?? 0;
  const seats = Math.max(i.teamSize, minSeats);
  const promo = false; // quotes always use regular prices; vendor promotions are described in notes only
  const notes: string[] = [];
  if (annualOnlyForced) notes.push('Annual billing only — this is the annual-billing price per seat per month, billed yearly.');
  if (seats > i.teamSize) notes.push(`Minimum ${minSeats} seats required, so you are billed for ${minSeats}.`);
  const figNote = billingUsed === 'monthly' ? plan.monthly.note : plan.yearly.note;
  if (figNote) notes.push(figNote);
  const exceedsMaxSeats = plan.maxSeats !== undefined && i.teamSize > plan.maxSeats;
  if (exceedsMaxSeats) notes.push(`This plan lists up to ${plan.maxSeats} members; your team is larger.`);
  const length: LengthStatus = plan.unlimitedMeetingLength ? 'ok' : plan.maxMeetingMinutes === undefined ? 'unconfirmed' : i.meetingMinutes <= plan.maxMeetingMinutes ? 'ok' : 'too-short';
  if (length === 'too-short') notes.push(`Its ${fmtMinutes(plan.maxMeetingMinutes as number)} per-meeting limit is shorter than your average meeting.`);
  if (length === 'unconfirmed') notes.push('Per-meeting length limit not confirmed for this plan.');
  return {
    planName: plan.name, seats, perSeat, monthlyCost: Math.round(seats * perSeat * 100) / 100, billingUsed, annualOnlyForced,
    promo, minSeatsApplied: seats > i.teamSize, exceedsMaxSeats, length,
    ...(plan.maxMeetingMinutes !== undefined ? { maxMeetingMinutes: plan.maxMeetingMinutes } : {}), notes,
  };
}

export const AUTO = 'auto';
export interface VendorResult { quote: Quote; auto: boolean; netMonthly: number; roiPct: number | null }

/** Pick a tier: `choice` = a plan name, or AUTO = cheapest priced tier whose confirmed meeting limit covers your meetings. */
export function quoteVendor(plans: Plan[], i: RoiInput, savings: Savings, choice: string = AUTO): VendorResult | null {
  const quotes = plans.filter(hasPrice).map((p) => quotePlan(p, i)).filter((q): q is Quote => q !== null);
  if (!quotes.length) return null;
  const byCost = (a: Quote, b: Quote) => a.monthlyCost - b.monthlyCost;
  const explicit = choice !== AUTO ? quotes.find((q) => q.planName === choice) : undefined;
  const auto = !explicit;
  let picked: Quote;
  if (explicit) picked = explicit;
  else {
    const ok = quotes.filter((q) => q.length !== 'too-short');
    picked = ok.length
      ? ok.slice().sort(byCost)[0]
      : quotes.slice().sort((a, b) => (b.maxMeetingMinutes ?? 0) - (a.maxMeetingMinutes ?? 0))[0];
  }
  const quote = picked;
  const netMonthly = savings.monthlyUsd - quote.monthlyCost;
  return { quote, auto, netMonthly, roiPct: quote.monthlyCost > 0 ? (netMonthly / quote.monthlyCost) * 100 : null };
}

// ---------- Free tier checker ----------
export interface FreeInput { meetingsPerWeek: number; meetingMinutes: number; aiMeetings: number | null; uploads: number | null }
export const FREE_DEFAULTS = { meetingsPerWeek: 6, meetingMinutes: 45 };
export type FreeStatus = 'fits' | 'hits' | 'unconfirmed';
export interface FreeCheck { status: FreeStatus; hits: string[]; unconfirmed: string[]; notes: string[] }

export function checkFree(c: FreeCaps, i: FreeInput): FreeCheck {
  const hits: string[] = []; const notes: string[] = []; const unconfirmed = [...c.unconfirmed];
  const perMonth = i.meetingsPerWeek * WEEKS_PER_MONTH;
  const minutesPerMonth = perMonth * i.meetingMinutes;
  const n1 = (n: number) => fmtNum(n, 1);

  if (typeof c.maxMeetingMinutes === 'number' && i.meetingMinutes > c.maxMeetingMinutes)
    hits.push(`${fmtMinutes(c.maxMeetingMinutes)} per-meeting limit: your average meeting is ${i.meetingMinutes} minutes.`);
  if (c.monthlyMinutes !== undefined && minutesPerMonth > c.monthlyMinutes)
    hits.push(`${c.monthlyMinutes} minutes a month: you would use about ${fmtNum(minutesPerMonth, 0)}.`);
  if (c.meetingsPerMonth !== undefined && perMonth > c.meetingsPerMonth)
    hits.push(`${c.meetingsPerMonth} meetings a month: you would hold about ${n1(perMonth)}.`);
  if (c.conversationsKept !== undefined) {
    if (perMonth > c.conversationsKept) hits.push(`Only the last ${c.conversationsKept} conversations are kept: you would record about ${n1(perMonth)} a month.`);
    else notes.push(`Only the last ${c.conversationsKept} conversations are kept, so older ones roll off.`);
  }
  if (c.storageMinutes !== undefined) {
    if (minutesPerMonth > c.storageMinutes) hits.push(`${c.storageMinutes} minutes of storage (per team): you would record about ${fmtNum(minutesPerMonth, 0)} minutes a month.`);
    else if (minutesPerMonth > 0) notes.push(`${c.storageMinutes} minutes of storage per team is a total, not monthly: at about ${fmtNum(minutesPerMonth, 0)} minutes a month it would fill in roughly ${fmtNum(c.storageMinutes / minutesPerMonth, 1)} months if nothing is deleted (the page doesn't say whether deleting frees space).`);
  }
  if (c.aiNotesMeetings !== undefined) {
    if (i.aiMeetings !== null && i.aiMeetings > c.aiNotesMeetings) hits.push(`AI notes for ${c.aiNotesMeetings} meetings: you need about ${n1(i.aiMeetings)} (the page doesn't say whether the 10 is per month or in total).`);
    else notes.push(`AI notes are limited to ${c.aiNotesMeetings} meetings (period not stated).`);
  }
  if (c.aiCredits !== undefined) {
    if (i.aiMeetings !== null && i.aiMeetings > c.aiCredits) hits.push(`${c.aiCredits} AI credits: you need AI summaries for about ${n1(i.aiMeetings)} meetings (credit use per summary isn't stated).`);
    else if (i.aiMeetings !== null) unconfirmed.push('how many AI credits one summary uses');
    else notes.push(`${c.aiCredits} AI credits (how many one summary uses is not confirmed).`);
  }
  if (c.uploadsTotal !== undefined) {
    if (i.uploads !== null && i.uploads > c.uploadsTotal) hits.push(`${c.uploadsTotal} uploads/imports: you need ${fmtNum(i.uploads, 0)}.`);
    else notes.push(`${c.uploadsTotal} uploads/imports allowed (treated as a total).`);
  }
  if (c.weeklyRecordings !== undefined && i.meetingsPerWeek > c.weeklyRecordings)
    hits.push(`${c.weeklyRecordings} web recordings a week: you would hold about ${n1(i.meetingsPerWeek)}.`);
  if (c.retentionMonths !== undefined) notes.push(`Recordings are kept up to ${c.retentionMonths} months.`);
  if (c.extraNotes) notes.push(...c.extraNotes);
  const status: FreeStatus = hits.length ? 'hits' : unconfirmed.length ? 'unconfirmed' : 'fits';
  return { status, hits, unconfirmed, notes };
}
export const FREE_LABEL: Record<FreeStatus, string> = { fits: 'Fits', hits: 'Hits a cap', unconfirmed: 'Not confirmed' };

// ---------- display helpers (used by the build render and the browser update so they never disagree) ----------
export interface VendorCells { tier: string; seats: string; perSeat: string; cost: string; net: string; roi: string; notes: string[]; promo: boolean }
export function vendorCells(r: VendorResult | null): VendorCells {
  if (!r) return { tier: 'No priced plan', seats: '—', perSeat: '—', cost: '—', net: '—', roi: '—', notes: [], promo: false };
  const q = r.quote;
  const billed = q.billingUsed === 'annual' ? 'billed annually' : 'billed monthly';
  return {
    tier: `${q.planName}${r.auto ? ' (auto)' : ''}`,
    seats: String(q.seats),
    perSeat: `${fmtUsd2(q.perSeat)} per seat/month, ${billed}${q.promo ? ' — promo' : ''}`,
    cost: fmtUsd2(q.monthlyCost),
    net: fmtUsd(r.netMonthly),
    roi: fmtPct(r.roiPct),
    notes: q.notes,
    promo: q.promo,
  };
}

// ---------- Notetaker picker (homepage "Find your notetaker in 30 seconds") ----------
// Ranks every tool by the cheapest way to cover the visitor's usage: the free plan when it fits (and the visitor
// accepts a free plan), otherwise the cheapest priced plan whose CONFIRMED per-meeting limit covers their meetings
// and whose member cap fits the team. Uses only tools.ts figures via checkFree/quotePlan (regular prices, no promos).
export type PickPref = 'free-ok' | 'paid';
export interface PickInput { teamSize: number; meetingsPerWeek: number; meetingMinutes: number; billing: Billing; pref: PickPref }
/** Example assumptions (NOT benchmarks) for the first render. */
export const PICK_DEFAULTS: PickInput = { teamSize: 1, meetingsPerWeek: 6, meetingMinutes: 45, billing: 'monthly', pref: 'free-ok' };
export interface PickTool { id: string; name: string; freeCaps?: FreeCaps; plans: Plan[] }
export interface PickResult { id: string; name: string; freePlanName: string | null; free: FreeCheck | null; paid: Quote | null; route: 'free' | 'paid' | 'none'; monthlyCost: number | null }

export function pickNotetakers(tools: PickTool[], i: PickInput): PickResult[] {
  const out = tools.map((t): PickResult => {
    const free = t.freeCaps ? checkFree(t.freeCaps, { meetingsPerWeek: i.meetingsPerWeek, meetingMinutes: i.meetingMinutes, aiMeetings: null, uploads: null }) : null;
    const paid = t.plans.filter(hasPrice).map((p) => quotePlan(p, i))
      .filter((q): q is Quote => q !== null && q.length === 'ok' && !q.exceedsMaxSeats)
      .sort((a, b) => a.monthlyCost - b.monthlyCost)[0] ?? null;
    const route = i.pref === 'free-ok' && free?.status === 'fits' ? 'free' : paid ? 'paid' : 'none';
    return { id: t.id, name: t.name, freePlanName: t.freeCaps?.planName ?? null, free, paid, route, monthlyCost: route === 'free' ? 0 : paid ? paid.monthlyCost : null };
  });
  const cost = (r: PickResult) => r.monthlyCost ?? Number.POSITIVE_INFINITY;
  return out.sort((a, b) => cost(a) - cost(b) || a.name.localeCompare(b.name));
}

export interface PickCells { cost: string; main: string; sub: string }
/** Display text for one picker row (used by the build render and the browser update so they never disagree). */
export function pickCells(r: PickResult, i: PickInput): PickCells {
  const s = (n: number) => (n === 1 ? '' : 's');
  const freeLine = (): string => {
    if (!r.free) return '';
    if (r.free.status === 'hits') return `Free plan: ${r.free.hits[0]}`;
    if (r.free.status === 'unconfirmed') return `Free plan: not confirmed (${r.free.unconfirmed[0]}).`;
    return r.route === 'free' ? '' : 'Its free plan would also fit your usage.';
  };
  const paidExtras = (q: Quote) => [q.annualOnlyForced ? 'Annual billing only.' : '', q.minSeatsApplied ? `Minimum ${q.seats} seats.` : ''].filter(Boolean).join(' ');
  if (r.route === 'free') {
    const up = r.paid ? `Cheapest paid upgrade that covers your meetings: ${r.paid.planName}, ${fmtUsd2(r.paid.monthlyCost)} a month.` : '';
    return { cost: '$0', main: `${r.freePlanName ?? 'Free'} plan fits your usage`, sub: [up, 'Free plans are per user.'].filter(Boolean).join(' ') };
  }
  if (r.route === 'paid' && r.paid) {
    const q = r.paid;
    return {
      cost: `${fmtUsd2(q.monthlyCost)}/mo`,
      main: `${q.planName}: ${q.seats} seat${s(q.seats)} × ${fmtUsd2(q.perSeat)}, billed ${q.billingUsed === 'annual' ? 'annually' : 'monthly'}`,
      sub: [paidExtras(q), freeLine()].filter(Boolean).join(' '),
    };
  }
  return { cost: '—', main: `No priced plan with a confirmed limit covers ${i.meetingMinutes}-minute meetings for ${i.teamSize} ${i.teamSize === 1 ? 'person' : 'people'}`, sub: freeLine() };
}
