import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Chart from './Chart';
import Shares from './Shares';
import Registration from './Registration';
import Proposal from './Proposal';
import Leads from './Leads';
import Structure, { structureMarkdown } from './Structure';
import {
  CATEGORIES,
  CAT_COLORS,
  DEFAULT_EXPENSES,
  DEFAULT_PLAN,
  DEFAULT_RATES,
  PLAN_SECTIONS,
  QUICK_ADDS,
  load,
  money,
  monthlyEquivUSD,
  save,
  symbol,
  totals,
  usd,
  type Billing,
  type Currency,
  type Expense,
  type Plan,
  type Rates,
} from './data';

type Tab = 'expenses' | 'plan' | 'breakeven' | 'shares' | 'structure' | 'registration' | 'leads' | 'proposal';
const CURRENCIES: Currency[] = ['USD', 'FJD', 'AUD'];
const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const field =
  'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all';
const bigInput =
  'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-lg font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none';
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => load('bp_expenses', DEFAULT_EXPENSES));
  const [rates, setRates] = useState<Rates>(() => ({ ...DEFAULT_RATES, ...load('bp_rates', DEFAULT_RATES) }));
  const [plan, setPlan] = useState<Plan>(() => ({ ...DEFAULT_PLAN, ...load('bp_plan', DEFAULT_PLAN) }));
  const [notes, setNotes] = useState(() => localStorage.getItem('bp_notes') ?? '');
  const [title, setTitle] = useState(() => localStorage.getItem('bp_title') || 'My AI-Powered Studio Business Plan');
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [currency, setCurrency] = useState<Currency>('USD');
  const [tab, setTab] = useState<Tab>('expenses');
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('bp_sidebar') === 'collapsed');
  useEffect(() => save('bp_sidebar', collapsed ? 'collapsed' : 'open'), [collapsed]);
  // One button: on phones it opens the drawer, on wide screens it minimises or opens the sidebar.
  const toggleNav = () => (window.matchMedia('(min-width: 1024px)').matches ? setCollapsed((c) => !c) : setNavOpen(true));
  const [chartType, setChartType] = useState<'donut' | 'bar'>('donut');
  const [ratesOpen, setRatesOpen] = useState(false);
  const [be, setBe] = useState({ price: 500, variable: 25, goal: 3000 });
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  // Persist like the original planner: everything lives in this browser.
  useEffect(() => save('bp_expenses', expenses), [expenses]);
  useEffect(() => save('bp_rates', rates), [rates]);
  useEffect(() => save('bp_plan', plan), [plan]);
  useEffect(() => save('bp_notes', notes), [notes]);
  useEffect(() => save('bp_title', title), [title]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    save('bp_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const { monthlyUSD, annualUSD, cats } = useMemo(() => totals(expenses), [expenses]);
  const fmt = useCallback((amountUSD: number) => usd(amountUSD, currency, rates), [currency, rates]);
  const sym = symbol(currency);

  // Break-even (inputs are in the chosen currency, like the original)
  const margin = Math.max(be.price - be.variable, 0);
  const monthlyCurr = monthlyUSD * (rates[currency] || 1);
  const beUnits = margin > 0 ? Math.ceil(monthlyCurr / margin) : 0;
  const goalUnits = margin > 0 ? Math.ceil((monthlyCurr + be.goal) / margin) : 0;

  const top = cats[0];
  const chartData = useMemo(() => cats.filter((c) => c.value > 0), [cats]);

  /* ---------- expense actions ---------- */
  const update = (id: string, patch: Partial<Expense>) => setExpenses((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => {
    setExpenses((xs) => xs.filter((x) => x.id !== id));
    showToast('Expense removed');
  };
  const add = (e: Omit<Expense, 'id'>, msg: string) => {
    setExpenses((xs) => [...xs, { ...e, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }]);
    showToast(msg);
  };

  const exportMarkdown = async () => {
    let md = `# ${title}\n\n`;
    md += `**Currency:** ${currency} | **Monthly Total:** ${usd(monthlyUSD, currency, rates, true)} | **Annual Projected:** ${usd(annualUSD, currency, rates, true)}\n\n`;
    md += `## Monthly Expenses\n| Item | Category | Price (USD) | Billing | Monthly Equiv. (${currency}) | Yearly Total (${currency}) |\n|---|---|---|---|---|---|\n`;
    for (const e of expenses) {
      const m = monthlyEquivUSD(e);
      md += `| ${e.name} | ${e.category} | $${e.priceUSD} | ${e.billing} | ${fmt(m)} | ${fmt(m * 12)} |\n`;
    }
    md += `| **Total** | | | | **${fmt(monthlyUSD)}** | **${fmt(annualUSD)}** |\n`;
    if (notes) md += `\n**Expense Notes:**\n${notes}\n`;
    for (const s of PLAN_SECTIONS) md += `\n## ${s.title}\n${plan[s.key]}\n`;
    md += structureMarkdown();
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = md;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast('Business plan copied as Markdown!');
  };

  const goTo = (t: Tab) => {
    setTab(t);
    setNavOpen(false);
  };
  const segBtn = (on: boolean) =>
    on
      ? 'px-2.5 py-1 text-xs font-semibold rounded-md transition-all bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
      : 'px-2.5 py-1 text-xs font-semibold rounded-md transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';

  return (
    <>
      {/* Toast */}
      <div
        className={`fixed bottom-5 right-5 z-50 transition-all duration-300 pointer-events-none no-print ${toast ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}
        role="status"
        aria-live="polite"
      >
        <div className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <i className="ph ph-check-circle text-emerald-400 dark:text-emerald-600 text-lg" />
          <span>{toast ?? ''}</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 no-print">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={toggleNav}
              className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label={collapsed ? 'Open sidebar' : 'Minimise sidebar'}
              title={collapsed ? 'Open sidebar' : 'Minimise sidebar'}
            >
              <i className="ph ph-sidebar-simple text-xl" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm">
              <i className="ph ph-briefcase text-xl" />
            </div>
            <div className="min-w-0">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="Business name"
                title="Click to edit business name"
                className="font-semibold text-base sm:text-lg bg-transparent border-0 focus:ring-0 p-0 w-full truncate text-slate-900 dark:text-white cursor-text outline-none"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">Interactive Expense &amp; Strategy Workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
              {CURRENCIES.map((c) => (
                <button key={c} onClick={() => setCurrency(c)} className={segBtn(currency === c)}>
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={() => setRatesOpen(true)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              title="Edit exchange rates"
              aria-label="Edit exchange rates"
            >
              <i className="ph ph-sliders-horizontal text-lg" />
            </button>
            <button
              onClick={() => setDark((d) => !d)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              title="Toggle dark/light mode"
              aria-label="Toggle dark or light mode"
            >
              <i className={`ph ${dark ? 'ph-sun' : 'ph-moon'} text-lg`} />
            </button>
            <button
              onClick={exportMarkdown}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
            >
              <i className="ph ph-copy text-sm" />
              <span>Copy MD</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
            >
              <i className="ph ph-printer text-sm" />
              <span className="hidden sm:inline">Print / PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Print-only header */}
      <div className={`${tab === 'proposal' ? 'hidden' : 'print-only'} max-w-7xl mx-auto px-4 pt-6 pb-4 border-b border-slate-300`}>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600 mt-1">
          Currency: {currency} | Monthly Total: {usd(monthlyUSD, currency, rates, true)} | Annual Projected: {usd(annualUSD, currency, rates, true)}
        </p>
      </div>

      <div className="flex flex-1 min-h-0">
        <Sidebar
          tab={tab}
          onSelect={goTo}
          open={navOpen}
          onClose={() => setNavOpen(false)}
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
          monthly={fmt(monthlyUSD)}
          annual={fmt(annualUSD)}
          currency={currency}
          items={expenses.length}
        />
      <main className="flex-1 min-w-0 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <h2 className="no-print text-xl font-semibold text-slate-900 dark:text-white">{NAV.find((n) => n.id === tab)?.label}</h2>
        {['expenses', 'plan', 'breakeven'].includes(tab) && (<>
        {/* KPIs */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-break-inside-avoid">
          <Kpi label="Monthly Baseline" icon="ph-calendar-blank" tone="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
            value={fmt(monthlyUSD)} unit={`${currency} / mo`} sub={`${plural(expenses.length, 'active recurring item')}`} />
          <Kpi label="Annual Projected" icon="ph-trend-up" tone="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
            value={fmt(annualUSD)} unit={`${currency} / yr`} sub={currency === 'USD' ? 'Base currency: USD' : `Rate: 1 USD ≈ ${rates[currency]} ${currency}`} />
          <div className={`${card} p-5`}>
            <KpiHead label="Top Category" icon="ph-cpu" tone="bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" />
            <div className="mt-3">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate block">{top && monthlyUSD > 0 ? top.category : 'None'}</span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {top && monthlyUSD > 0 ? `${fmt(top.value)} / mo (${Math.round((top.value / monthlyUSD) * 100)}%)` : `${money(0, currency)} / mo (0%)`}
            </p>
          </div>
          <Kpi label="Break-Even Target" icon="ph-target" tone="bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
            value={String(beUnits)} unit="client / sale" sub={`At ${sym}${be.price.toLocaleString()} avg. price`} />
        </section>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2 items-center print-break-inside-avoid">
          {cats.map(({ category, value }) => (
            <div key={category} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CAT_COLORS[category] || '#64748b' }} />
              <span className="text-slate-700 dark:text-slate-200">{category}</span>
              <span className="text-slate-500 dark:text-slate-400">
                {fmt(value)} ({monthlyUSD > 0 ? Math.round((value / monthlyUSD) * 100) : 0}%)
              </span>
            </div>
          ))}
        </div>
        </>)}

        {/* TAB 1: Expenses */}
        {tab === 'expenses' && (
          <div className="space-y-6">
            <div className="space-y-6">
              <div className={`${card} overflow-hidden flex flex-col`}>
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">Monthly Stack &amp; Expenses</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Edit items directly or add new tools, APIs, legal, or marketing costs.</p>
                  </div>
                  <button
                    onClick={() => add({ name: 'New Expense', category: 'Other', priceUSD: 20, billing: 'monthly' }, 'Expense row added')}
                    className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition-colors"
                  >
                    <i className="ph ph-plus-circle text-base" /> Add Expense
                  </button>
                </div>

                <div className="overflow-x-auto flex-1">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Item / Tool</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4 w-32">Price (USD)</th>
                        <th className="py-3 px-4 w-32">Billing</th>
                        <th className="py-3 px-4 text-right">Monthly Equiv.</th>
                        <th className="py-3 px-4 text-right">Yearly Total</th>
                        <th className="py-3 px-4 w-12 no-print"><span className="sr-only">Delete</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {expenses.map((e) => {
                        const m = monthlyEquivUSD(e);
                        return (
                          <tr key={e.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-2.5 px-4">
                              <input
                                type="text"
                                value={e.name}
                                aria-label="Item name"
                                onChange={(ev) => update(e.id, { name: ev.target.value })}
                                className="min-w-[11rem] w-full bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 rounded-lg px-2 py-1 font-medium text-slate-900 dark:text-white outline-none"
                              />
                            </td>
                            <td className="py-2.5 px-4">
                              <select
                                value={e.category}
                                aria-label="Category"
                                onChange={(ev) => update(e.id, { category: ev.target.value })}
                                className="bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 outline-none dark:bg-slate-900"
                              >
                                {(CATEGORIES.includes(e.category) ? CATEGORIES : [...CATEGORIES, e.category]).map((c) => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-4">
                              <div className="flex items-center">
                                <span className="text-slate-400 text-xs mr-1">$</span>
                                <NumberField
                                  value={e.priceUSD}
                                  onCommit={(v) => update(e.id, { priceUSD: v })}
                                  label="Price in USD"
                                  className="w-20 bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 rounded-lg px-1.5 py-1 text-slate-900 dark:text-white outline-none font-medium"
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-4">
                              <select
                                value={e.billing}
                                aria-label="Billing"
                                onChange={(ev) => update(e.id, { billing: ev.target.value as Billing })}
                                className="bg-slate-100 dark:bg-slate-800 border-0 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                              >
                                <option value="monthly">Monthly</option>
                                <option value="annual">Annual</option>
                              </select>
                            </td>
                            <td className="py-2.5 px-4 text-right font-semibold text-slate-900 dark:text-white whitespace-nowrap">{fmt(m)}</td>
                            <td className="py-2.5 px-4 text-right font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{fmt(m * 12)}</td>
                            <td className="py-2.5 px-4 text-right no-print">
                              <button
                                onClick={() => remove(e.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                                title="Delete"
                                aria-label={`Delete ${e.name}`}
                              >
                                <i className="ph ph-trash text-base" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-50 dark:bg-slate-800/60 border-t-2 border-slate-200 dark:border-slate-700 text-sm font-semibold">
                      <tr>
                        <td colSpan={4} className="py-3 px-4 text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider">Total ({currency})</td>
                        <td className="py-3 px-4 text-right text-slate-900 dark:text-white whitespace-nowrap">{fmt(monthlyUSD)}</td>
                        <td className="py-3 px-4 text-right text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{fmt(annualUSD)}</td>
                        <td className="no-print" />
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 no-print">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-2">Quick Add:</span>
                  <div className="inline-flex flex-wrap gap-1.5 mt-1.5 sm:mt-0">
                    {QUICK_ADDS.map((q) => (
                      <button
                        key={q.label}
                        onClick={() => add({ name: q.name, category: q.category, priceUSD: q.priceUSD, billing: q.billing }, `Added ${q.name}`)}
                        className="px-2.5 py-1 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-colors"
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div className={`${card} p-5 flex flex-col print-break-inside-avoid`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">Spend Breakdown</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">By category (monthly equivalent)</p>
                  </div>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg no-print">
                    {(['donut', 'bar'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setChartType(t)}
                        className={`px-2 py-1 text-xs rounded-md font-medium ${chartType === t ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
                      >
                        {t === 'donut' ? 'Donut' : 'Bar'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className={chartType === 'donut' ? 'md:w-80 shrink-0' : 'md:flex-1 min-w-0'}>
                  <Chart data={chartData} type={chartType} dark={dark} total={fmt(monthlyUSD)} fmt={fmt} />
                </div>
                <div className="flex-1 min-w-0 space-y-2 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6 text-sm">
                  {chartData.map((d) => (
                    <div key={d.category} className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CAT_COLORS[d.category] || '#64748b' }} />
                        <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{d.category}</span>
                      </div>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        {fmt(d.value)} ({monthlyUSD > 0 ? Math.round((d.value / monthlyUSD) * 100) : 0}%)
                      </span>
                    </div>
                  ))}
                </div>
                </div>
              </div>
            </div>

            <div className={`${card} p-5 print-break-inside-avoid`}>
              <label htmlFor="expense-notes" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                <i className="ph ph-note-pencil mr-1" /> Notes on Expenses &amp; Stack
              </label>
              <textarea
                id="expense-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about annual discounts, shared seats, upcoming renewals, or budget limits..."
                className={field}
              />
            </div>
          </div>
        )}

        {/* TAB 2: Business plan */}
        {tab === 'plan' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {PLAN_SECTIONS.map((s) => (
              <div key={s.key} className={`${s.wide ? 'lg:col-span-2 ' : ''}${card} p-5 print-break-inside-avoid`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`p-1.5 rounded-lg ${s.tone}`}>
                    <i className={`ph ${s.icon} text-lg`} />
                  </span>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                </div>
                <textarea
                  rows={s.rows}
                  value={plan[s.key]}
                  aria-label={s.title}
                  onChange={(e) => setPlan((p) => ({ ...p, [s.key]: e.target.value }))}
                  className={`${field} leading-relaxed`}
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Break-even */}
        {tab === 'breakeven' && (
          <div className={`${card} p-6 print-break-inside-avoid`}>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Break-Even Calculator</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              See how many clients, projects, or subscriptions you need each month to cover your{' '}
              <strong className="text-slate-900 dark:text-white">{usd(monthlyUSD, currency, rates, true)}</strong> monthly baseline.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <BeInput label={`Average Price / Retainer (${currency})`} value={be.price} step={10} min={1} onChange={(v) => setBe((b) => ({ ...b, price: v }))} />
              <BeInput label={`Variable Cost / Fees per Sale (${currency})`} value={be.variable} step={5} min={0} onChange={(v) => setBe((b) => ({ ...b, variable: v }))} />
              <BeInput label={`Desired Monthly Profit (${currency})`} value={be.goal} step={100} min={0} onChange={(v) => setBe((b) => ({ ...b, goal: v }))} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contribution Margin</span>
                <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{money(margin, currency)}</div>
                <p className="text-xs text-slate-500 mt-1">Net revenue per sale</p>
              </div>
              <div className="p-5 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/60">
                <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">To Break Even</span>
                <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300 mt-2">{plural(beUnits, 'client')}</div>
                <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80 mt-1">Covers {fmt(monthlyUSD)}/mo overhead</p>
              </div>
              <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/60">
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">To Hit Profit Goal</span>
                <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-2">{plural(goalUnits, 'client')}</div>
                <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-1">Covers overhead + {sym}{be.goal.toLocaleString()} goal</p>
              </div>
            </div>
          </div>
        )}
        {/* Structure */}
        {tab === 'structure' && <Structure expenses={expenses} fmt={fmt} />}
        {tab === 'proposal' && <Proposal toast={showToast} />}
        {tab === 'registration' && <Registration />}
        {tab === 'leads' && <Leads toast={showToast} />}
        {/* Shares */}
        {tab === 'shares' && <Shares fmt={fmt} currency={currency} toast={showToast} />}
      </main>
      </div>

      {/* Exchange rates modal */}
      {ratesOpen && (
        <RatesModal
          rates={rates}
          onClose={() => setRatesOpen(false)}
          onSave={(r) => {
            setRates(r);
            setRatesOpen(false);
            showToast('Exchange rates updated');
          }}
        />
      )}
    </>
  );
}

/* ---------- sidebar ---------- */

const NAV: { id: Tab; label: string; icon: string; hint: string }[] = [
  { id: 'expenses', label: 'Expenses & Breakdown', icon: 'ph-receipt', hint: 'Stack, totals and chart' },
  { id: 'plan', label: 'Business Plan Workspace', icon: 'ph-file-text', hint: 'Summary, market, 90 days' },
  { id: 'proposal', label: 'Business Proposal', icon: 'ph-presentation-chart', hint: 'Investors, grants and partners' },
  { id: 'structure', label: 'Structure', icon: 'ph-tree-structure', hint: 'Who does what, week by week' },
  { id: 'breakeven', label: 'Break-Even Calculator', icon: 'ph-calculator', hint: 'Clients needed each month' },
  { id: 'shares', label: 'Shares', icon: 'ph-chart-pie-slice', hint: 'What you keep, what investors get' },
  { id: 'leads', label: 'Potential Investors', icon: 'ph-handshake', hint: 'Investors, grants, programmes' },
  { id: 'registration', label: 'Business Registration', icon: 'ph-stamp', hint: 'ROC, tax and bank account' },
];

function Sidebar({
  tab,
  onSelect,
  open,
  onClose,
  collapsed,
  onToggle,
  monthly,
  annual,
  currency,
  items,
}: {
  tab: Tab;
  onSelect: (t: Tab) => void;
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggle: () => void;
  monthly: string;
  annual: string;
  currency: Currency;
  items: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // "mini" only applies on wide screens; the phone drawer always shows labels.
  const mini = collapsed;
  const hideWhenMini = mini ? 'lg:hidden' : '';

  return (
    <>
      {/* Backdrop on phones */}
      <div
        className={`lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity no-print ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`no-print fixed lg:sticky top-0 lg:top-16 z-50 lg:z-20 h-screen lg:h-[calc(100vh-4rem)] w-64 ${mini ? 'lg:w-[4.5rem]' : 'lg:w-64'} shrink-0 flex flex-col
          bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-[transform,width] duration-200
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        aria-label="Sections"
      >
        <div className="lg:hidden h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <span className="font-semibold text-slate-900 dark:text-white">Menu</span>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close menu">
            <i className="ph ph-x text-xl" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className={`px-3 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${hideWhenMini}`}>Workspace</p>
          {NAV.map((n) => {
            const on = tab === n.id;
            return (
              <button
                key={n.id}
                onClick={() => onSelect(n.id)}
                aria-current={on ? 'page' : undefined}
                title={mini ? n.label : undefined}
                aria-label={n.label}
                className={`w-full flex items-start gap-3 px-3 py-2.5 ${mini ? 'lg:justify-center' : ''} rounded-xl text-left transition-colors ${
                  on
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <i className={`ph ${n.icon} text-lg mt-0.5 ${on ? '' : 'text-slate-400 dark:text-slate-500'}`} />
                <span className={`min-w-0 ${hideWhenMini}`}>
                  <span className="block text-sm font-medium">{n.label}</span>
                  <span className={`block text-xs ${on ? 'text-indigo-600/80 dark:text-indigo-400/80' : 'text-slate-400 dark:text-slate-500'}`}>{n.hint}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className={`rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs ${hideWhenMini}`}>
            <p className="font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[11px]">Running costs ({currency})</p>
            <div className="mt-2 flex justify-between"><span className="text-slate-500 dark:text-slate-400">Monthly</span><span className="font-semibold text-slate-900 dark:text-white tabular-nums">{monthly}</span></div>
            <div className="mt-1 flex justify-between"><span className="text-slate-500 dark:text-slate-400">Yearly</span><span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">{annual}</span></div>
            <p className="mt-2 text-slate-400 dark:text-slate-500">{items} item{items === 1 ? '' : 's'} in the stack</p>
          </div>
          <button
            onClick={onToggle}
            className={`hidden lg:flex w-full items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 ${mini ? 'justify-center' : ''}`}
            title={mini ? 'Open sidebar' : 'Minimise sidebar'}
            aria-label={mini ? 'Open sidebar' : 'Minimise sidebar'}
          >
            <i className={`ph ${mini ? 'ph-caret-double-right' : 'ph-caret-double-left'} text-lg`} />
            {!mini && <span>Minimise</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ---------- small components ---------- */

function KpiHead({ label, icon, tone }: { label: string; icon: string; tone: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span>
      <span className={`p-1.5 rounded-lg ${tone}`}>
        <i className={`ph ${icon} text-base`} />
      </span>
    </div>
  );
}

function Kpi({ label, icon, tone, value, unit, sub }: { label: string; icon: string; tone: string; value: string; unit: string; sub: string }) {
  return (
    <div className={`${card} p-5`}>
      <KpiHead label={label} icon={icon} tone={tone} />
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{value}</span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{unit}</span>
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>
    </div>
  );
}

/** A number box that lets you clear it while typing and saves a valid number. */
function NumberField({ value, onCommit, className, label, id, step = 1, min = 0 }: { value: number; onCommit: (v: number) => void; className: string; label: string; id?: string; step?: number; min?: number }) {
  const [text, setText] = useState(String(value));
  // Follow outside changes without fighting the user's half-typed input (e.g. "1.").
  useEffect(() => setText((t) => (parseFloat(t) === value ? t : String(value))), [value]);
  return (
    <input
      type="number"
      id={id}
      min={min}
      step={step}
      aria-label={id ? undefined : label}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = parseFloat(e.target.value);
        if (!Number.isNaN(n)) onCommit(n);
      }}
      onBlur={() => {
        const n = parseFloat(text);
        const v = Number.isNaN(n) ? 0 : n;
        onCommit(v);
        setText(String(v));
      }}
      className={className}
    />
  );
}

function BeInput({ label, value, step, min, onChange }: { label: string; value: number; step: number; min: number; onChange: (v: number) => void }) {
  const id = label.replace(/\W+/g, '-').toLowerCase();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
        {label}
      </label>
      <NumberField id={id} value={value} onCommit={onChange} className={bigInput} label={label} step={step} min={min} />
    </div>
  );
}

function RatesModal({ rates, onClose, onSave }: { rates: Rates; onClose: () => void; onSave: (r: Rates) => void }) {
  const [fjd, setFjd] = useState(String(rates.FJD));
  const [aud, setAud] = useState(String(rates.AUD));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const input = 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm';
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 no-print" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="rates-title" className={`${card} shadow-xl max-w-sm w-full p-6`} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 id="rates-title" className="font-semibold text-base text-slate-900 dark:text-white">Exchange Rates (Approx.)</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close">
            <i className="ph ph-x text-xl" />
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Base prices are stored in USD. Adjust the approximate conversion rates below:</p>
        <div className="space-y-3">
          <div>
            <label htmlFor="rate-fjd" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">1 USD to FJD (Fijian Dollar)</label>
            <input id="rate-fjd" type="number" step="0.01" value={fjd} onChange={(e) => setFjd(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="rate-aud" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">1 USD to AUD (Australian Dollar)</label>
            <input id="rate-aud" type="number" step="0.01" value={aud} onChange={(e) => setAud(e.target.value)} className={input} />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={() => onSave({ USD: 1, FJD: parseFloat(fjd) || 2.25, AUD: parseFloat(aud) || 1.52 })}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
          >
            Save Rates
          </button>
        </div>
      </div>
    </div>
  );
}
