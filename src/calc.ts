import type { ComplianceItem, Currency, Expense, RevenueStream, Settings, VsuState } from './types';

export function toBase(amount: number, cur: Currency, s: Settings): number {
  if (cur === s.baseCurrency || !amount) return amount;
  if (!s.fjdPerUsd) return 0; // rate not set: left out of totals (dashboard warns)
  return cur === 'USD' ? amount * s.fjdPerUsd : amount / s.fjdPerUsd;
}

export function fmt(v: number, cur: Currency): string {
  if (!Number.isFinite(v)) return 'set rate';
  const a = Math.abs(v);
  return `${v < 0 ? '−' : ''}${cur === 'USD' ? 'US$' : 'FJ$'}${a.toLocaleString(undefined, { maximumFractionDigits: a % 1 ? 2 : 0 })}`;
}

export const monthIndex = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return y * 12 + (m - 1);
};
export const ymFromIndex = (i: number) => `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
export const monthLabel = (ym: string) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString(undefined, { month: 'short', year: '2-digit' });

export function annualCost(e: Expense, s: Settings): number {
  if (e.status === 'cancelled') return 0;
  const a = toBase(e.amount, e.currency, s);
  return e.billing === 'monthly' ? a * 12 : a;
}

export function expenseInMonth(e: Expense, m: number, s: Settings): number {
  if (e.status === 'cancelled' || !e.start) return 0;
  const st = monthIndex(e.start);
  if (m < st) return 0;
  const a = toBase(e.amount, e.currency, s);
  if (e.billing === 'monthly') return a;
  if (e.billing === 'annual') return (m - st) % 12 === 0 ? a : 0;
  return m === st ? a : 0;
}

function customersAt(r: RevenueStream, m: number): number {
  if (!r.start) return 0;
  const st = monthIndex(r.start);
  if (m < st) return 0;
  const ramp = Math.max(1, r.rampMonths || 1);
  return r.customers * Math.min(1, (m - st + 1) / ramp);
}

export function revenueInMonth(r: RevenueStream, m: number, s: Settings): number {
  const p = toBase(r.price, r.currency, s);
  const c = customersAt(r, m);
  if (r.billing === 'monthly') return p * c;
  if (r.billing === 'annual') return (p / 12) * c; // recognised monthly
  return p * (c - customersAt(r, m - 1)); // one-off on new customers
}

export interface MonthRow { ym: string; revenue: number; costs: number; profit: number; cumulative: number }

export function forecast(st: VsuState, months = 12): MonthRow[] {
  const s = st.settings;
  const start = monthIndex(s.forecastStart);
  let cum = 0;
  return Array.from({ length: months }, (_, i) => {
    const m = start + i;
    const revenue = st.streams.reduce((t, r) => t + revenueInMonth(r, m, s), 0);
    const costs = st.expenses.reduce((t, e) => t + expenseInMonth(e, m, s), 0);
    cum += revenue - costs;
    return { ym: ymFromIndex(m), revenue, costs, profit: revenue - costs, cumulative: cum };
  });
}

function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function addMonths(d: Date, n: number) { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; }
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Next due date for a compliance item, worked out from settings where the rule allows. */
export function dueDate(k: ComplianceItem, s: Settings, today = new Date()): string {
  if (!k.rule) return k.due;
  if (k.rule === 'aprf') {
    if (!s.registeredOn) return '';
    const reg = new Date(`${s.registeredOn}T00:00:00`);
    let y = today.getFullYear();
    let d = addDays(new Date(y, reg.getMonth(), reg.getDate()), 28);
    if (d < today) d = addDays(new Date(++y, reg.getMonth(), reg.getDate()), 28);
    return iso(d);
  }
  const [mm, dd] = s.financialYearEnd.split('-').map(Number);
  if (!mm || !dd) return '';
  let fye = new Date(today.getFullYear() - 1, mm - 1, dd);
  const offset = k.rule === 'solvency' ? 2 : k.rule === 'annualReport' ? 4 : 6;
  let d = addMonths(fye, offset);
  if (d < today) { fye = new Date(today.getFullYear(), mm - 1, dd); d = addMonths(fye, offset); }
  return iso(d);
}

export function daysUntil(date: string, today = new Date()): number {
  if (!date) return Infinity;
  const t = new Date(today.toISOString().slice(0, 10) + 'T00:00:00');
  return Math.round((new Date(date + 'T00:00:00').getTime() - t.getTime()) / 86_400_000);
}

export function capTable(st: VsuState) {
  const s = st.settings;
  const pool = Math.max(0, s.totalShares - s.founderShares);
  const sold = st.investors.reduce((t, i) => t + (i.shares || 0), 0);
  const pricePerShare = pool > 0 && s.targetRaise > 0 ? s.targetRaise / pool : 0;
  const poolPct = s.totalShares ? pool / s.totalShares : 0;
  const valuation = poolPct > 0 && s.targetRaise > 0 ? s.targetRaise / poolPct : 0;
  const raised = st.investors
    .filter((i) => i.status === 'Paid' || i.status === 'Allotted')
    .reduce((t, i) => t + toBase(i.amount, i.currency, s), 0);
  const committed = st.investors
    .filter((i) => i.status !== 'Lead')
    .reduce((t, i) => t + toBase(i.amount, i.currency, s), 0);
  return { pool, sold, unsold: pool - sold, pricePerShare, valuation, raised, committed, poolPct };
}

export const uid = () => Math.random().toString(36).slice(2, 10);
