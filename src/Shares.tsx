import { useEffect, useState } from 'react';
import { load, save } from './data';

type ShareStatus = 'Proposed' | 'Interested' | 'Committed' | 'Paid' | 'Issued';
const STATUSES: ShareStatus[] = ['Proposed', 'Interested', 'Committed', 'Paid', 'Issued'];

export interface Investor {
  id: string;
  name: string;
  amountUSD: number; // what this investor pays
  email?: string;
  status: ShareStatus;
  notes: string;
}

export interface ShareSetup {
  totalShares: number;
  founderName: string;
  founderPct: number; // kept by the founder
  raiseUSD: number; // what the investors' share sells for in total
}

// People Isimeli is thinking of bringing on board. Each is added once; deleting one keeps it gone.
const PROPOSED: Investor[] = [
  { id: 'proposed-frank-hamagushi', name: 'Frank Hamagushi', email: 'frank.hamagushi@gmail.com', amountUSD: 0, status: 'Proposed', notes: 'Messenger. Talked about the energy crisis and how we can help with our product; plan to meet soon.' },
  { id: 'proposed-div-damodar', name: 'Div Damodar', email: 'damodardiv@gmail.com', amountUSD: 0, status: 'Proposed', notes: 'Viber. Called 21 Dec; sent him the Virtual City 3D video.' },
];

function loadInvestors(): Investor[] {
  const list = load('bp_investors', [] as Investor[]).map((i) => ({ ...i, amountUSD: Number(i.amountUSD) || 0 }));
  const seeded = load('bp_proposed_seeded', [] as string[]);
  const fresh = PROPOSED.filter((p) => !seeded.includes(p.id) && !list.some((i) => i.id === p.id));
  save('bp_proposed_seeded', [...seeded, ...PROPOSED.map((p) => p.id).filter((id) => !seeded.includes(id))]);
  return [...list, ...fresh];
}

export const DEFAULT_SETUP: ShareSetup = { totalShares: 1_000_000, founderName: 'Founder', founderPct: 70, raiseUSD: 500_000 };

const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const cell =
  'w-full bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 rounded-lg px-2 py-1 text-slate-900 dark:text-white outline-none';
const box =
  'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const int = (n: number) => Math.round(n).toLocaleString('en-US');
const pct = (n: number) => `${(Math.round(n * 100) / 100).toLocaleString('en-US')}%`;

export default function Shares({ fmt, currency, toast }: { fmt: (usd: number) => string; currency: string; toast: (m: string) => void }) {
  const [setup, setSetup] = useState<ShareSetup>(() => ({ ...DEFAULT_SETUP, ...load('bp_share_setup', DEFAULT_SETUP) }));
  const [investors, setInvestors] = useState<Investor[]>(loadInvestors);
  useEffect(() => save('bp_share_setup', setup), [setup]);
  useEffect(() => save('bp_investors', investors), [investors]);

  const total = Math.max(setup.totalShares, 0);
  const founderShares = Math.round((total * Math.min(Math.max(setup.founderPct, 0), 100)) / 100);
  const forSale = total - founderShares;
  const price = forSale > 0 ? setup.raiseUSD / forSale : 0; // per share
  const raiseTarget = setup.raiseUSD;
  // Investors choose how much to put in; their shares follow from the price.
  const sharesFor = (amount: number) => (price > 0 ? amount / price : 0);
  const pledged = investors.reduce((t, i) => t + (Number(i.amountUSD) || 0), 0);
  const leftToRaise = raiseTarget - pledged;
  const over = leftToRaise < 0;
  const allocated = sharesFor(pledged);
  const remaining = forSale - allocated;
  const raised = investors.filter((i) => i.status === 'Paid' || i.status === 'Issued').reduce((t, i) => t + i.amountUSD, 0);
  const share = (n: number) => (total > 0 ? (n / total) * 100 : 0);

  const update = (id: string, patch: Partial<Investor>) => setInvestors((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const addInvestor = () => {
    setInvestors((xs) => [...xs, { id: `${Date.now()}`, name: 'New investor', amountUSD: 0, email: '', status: 'Proposed', notes: '' }]);
    toast('Investor added');
  };
  const removeInvestor = (id: string) => {
    setInvestors((xs) => xs.filter((x) => x.id !== id));
    toast('Investor removed');
  };

  // Ownership bar: founder, each investor, then what's still for sale
  const palette = ['#0ea5e9', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6', '#14b8a6', '#ef4444', '#64748b'];
  const segments = [
    { label: setup.founderName || 'Founder', shares: founderShares, color: '#6366f1' },
    ...investors.filter((i) => i.amountUSD > 0).map((i, k) => ({ label: i.name || 'Investor', shares: sharesFor(i.amountUSD), color: palette[k % palette.length] })),
    ...(remaining > 0 ? [{ label: 'Still for sale', shares: remaining, color: '#cbd5e1' }] : []),
  ];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="You keep" value={pct(setup.founderPct)} sub={`${int(founderShares)} shares`} />
        <Stat label="For investors" value={pct(100 - setup.founderPct)} sub={`${int(forSale)} shares`} />
        <Stat label="Pledged so far" value={fmt(pledged)} sub={`${fmt(raised)} actually received`} />
        <Stat label="Still to raise" value={fmt(Math.max(leftToRaise, 0))} sub={over ? `Over the ${fmt(raiseTarget)} by ${fmt(-leftToRaise)}` : `${pct(share(Math.max(remaining, 0)))} of the company left`} warn={over} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Setup */}
        <div className={`${card} p-5 space-y-4`}>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Share setup</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">What you keep and what the investors' part sells for. Each investor's share follows from what they pay.</p>
          </div>
          <Field label="Founder name">
            <input className={box} value={setup.founderName} onChange={(e) => setSetup((s) => ({ ...s, founderName: e.target.value }))} />
          </Field>
          <Field label="Total shares">
            <Num className={box} value={setup.totalShares} step={1000} onCommit={(v) => setSetup((s) => ({ ...s, totalShares: Math.round(v) }))} />
          </Field>
          <Field label="You keep (%)">
            <Num className={box} value={setup.founderPct} step={1} max={100} onCommit={(v) => setSetup((s) => ({ ...s, founderPct: Math.min(v, 100) }))} />
          </Field>
          <Field label={`Investors' ${pct(100 - setup.founderPct)} sells for (USD)`}>
            <Num className={box} value={setup.raiseUSD} step={10000} onCommit={(v) => setSetup((s) => ({ ...s, raiseUSD: v }))} />
          </Field>
          {price > 0 && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1">
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Price per share</span><strong className="text-slate-900 dark:text-white tabular-nums">{fmt(price)}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Each 1% costs</span><strong className="text-slate-900 dark:text-white tabular-nums">{fmt(price * total / 100)}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Company value</span><strong className="text-slate-900 dark:text-white tabular-nums">{fmt(price * total)}</strong></div>
              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Your {pct(setup.founderPct)} is worth</span><strong className="text-indigo-600 dark:text-indigo-400 tabular-nums">{fmt(price * founderShares)}</strong></div>
              <p className="pt-1 text-slate-400 dark:text-slate-500">Shown in {currency}.</p>
            </div>
          )}
        </div>

        {/* Ownership */}
        <div className={`lg:col-span-2 ${card} p-5`}>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Who owns what</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Ownership after these investors buy in.</p>
          <div className="mt-4 h-4 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800" role="img" aria-label="Ownership split">
            {segments.map((s, k) => (
              <div key={k} style={{ width: `${share(s.shares)}%`, backgroundColor: s.color }} title={`${s.label}: ${pct(share(s.shares))}`} />
            ))}
          </div>
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {segments.map((s, k) => (
              <li key={k} className="py-2 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="truncate text-slate-700 dark:text-slate-200 font-medium">{s.label}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                  {int(s.shares)} shares · <strong className="text-slate-900 dark:text-white">{pct(share(s.shares))}</strong>
                </span>
              </li>
            ))}
          </ul>
          {over && (
            <p className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
              Investors have pledged more than {fmt(raiseTarget)}, so they'd own more than the {pct(100 - setup.founderPct)} for sale. Lower an amount or change the split.
            </p>
          )}
        </div>
      </div>

      {/* Investors */}
      <div className={`${card} overflow-hidden`}>
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Investors</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Enter what each investor pays. Their percentage is worked out from {fmt(raiseTarget)} for {pct(100 - setup.founderPct)}. Status runs Proposed, Interested, Committed, Paid, Issued.</p>
          </div>
          <button onClick={addInvestor} className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm">
            <i className="ph ph-plus-circle text-base" /> Add investor
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4 w-40">Pays (USD)</th>
                <th className="py-3 px-4 text-right">Gets</th>
                <th className="py-3 px-4 text-right">Shares</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 w-12 no-print"><span className="sr-only">Delete</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {investors.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-slate-400 text-sm">No investors yet. Add one to see how the split changes.</td>
                </tr>
              )}
              {investors.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-4"><input aria-label="Investor name" className={`${cell} font-medium min-w-[9rem]`} value={i.name} onChange={(e) => update(i.id, { name: e.target.value })} /></td>
                  <td className="py-2.5 px-4"><input aria-label="Email" type="email" className={`${cell} text-xs min-w-[12rem]`} value={i.email ?? ''} placeholder="name@example.com" onChange={(e) => update(i.id, { email: e.target.value })} /></td>
                  <td className="py-2.5 px-4"><div className="flex items-center"><span className="text-slate-400 text-xs mr-1">$</span><Num label="Amount paid in USD" className={`${cell} min-w-[7.5rem]`} value={i.amountUSD} step={10000} onCommit={(v) => update(i.id, { amountUSD: v })} /></div></td>
                  <td className="py-2.5 px-4 text-right font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{pct(share(sharesFor(i.amountUSD)))}</td>
                  <td className="py-2.5 px-4 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">{int(sharesFor(i.amountUSD))}</td>
                  <td className="py-2.5 px-4">
                    <select aria-label="Status" value={i.status} onChange={(e) => update(i.id, { status: e.target.value as ShareStatus })}
                      className="bg-slate-100 dark:bg-slate-800 border-0 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 outline-none cursor-pointer">
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="py-2.5 px-4"><input aria-label="Notes" className={`${cell} text-xs min-w-[16rem]`} value={i.notes} placeholder="e.g. paid by transfer" onChange={(e) => update(i.id, { notes: e.target.value })} /></td>
                  <td className="py-2.5 px-4 text-right no-print">
                    <button onClick={() => removeInvestor(i.id)} aria-label={`Remove ${i.name}`} title="Remove"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20">
                      <i className="ph ph-trash text-base" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            {investors.length > 0 && (
              <tfoot className="bg-slate-50 dark:bg-slate-800/60 border-t-2 border-slate-200 dark:border-slate-700 text-sm font-semibold">
                <tr>
                  <td colSpan={2} className="py-3 px-4 text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">Total</td>
                  <td className="py-3 px-4 tabular-nums">{fmt(pledged)}</td>
                  <td className="py-3 px-4 text-right text-indigo-600 dark:text-indigo-400">{pct(share(allocated))}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{int(allocated)}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, warn }: { label: string; value: string; sub: string; warn?: boolean }) {
  return (
    <div className={`${card} p-5`}>
      <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span>
      <div className={`mt-3 text-2xl sm:text-3xl font-bold ${warn ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>{value}</div>
      <p className={`mt-1 text-xs ${warn ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>{sub}</p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

function Num({ value, onCommit, className, step = 1, max, label }: { value: number; onCommit: (v: number) => void; className: string; step?: number; max?: number; label?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText((t) => (parseFloat(t) === value ? t : String(value))), [value]);
  return (
    <input
      type="number"
      min={0}
      max={max}
      step={step}
      aria-label={label}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = parseFloat(e.target.value);
        if (!Number.isNaN(n) && n >= 0) onCommit(n);
      }}
      onBlur={() => {
        const n = parseFloat(text);
        const v = Number.isNaN(n) || n < 0 ? 0 : n;
        onCommit(v);
        setText(String(v));
      }}
      className={className}
    />
  );
}
