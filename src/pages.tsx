import { useMemo, useState } from 'react';
import type { Store } from './store';
import { STAGES, type ComplianceItem, type Contact, type Expense, type Investor, type RevenueStream, type Settings, type VsuState } from './types';
import { annualCost, capTable, daysUntil, dueDate, fmt, forecast, monthLabel, toBase, uid } from './calc';
import { Bars, EditableTable, Kpi, Section } from './ui';
import { seedState } from './seed';

const CURRENCIES = ['USD', 'FJD'] as const;
const BILLING = ['monthly', 'annual', 'one-off'] as const;
const CATEGORIES = ['AI tools', 'Design tools', 'Hosting & data', 'Legal & company', 'Business development', 'Marketing', 'Hardware', 'Staff & contractors', 'Other'] as const;

type P = { store: Store };
const today = () => new Date().toISOString().slice(0, 10);
const month = () => new Date().toISOString().slice(0, 7);

function patch<K extends keyof VsuState>(store: Store, key: K, value: VsuState[K]) {
  store.setState((s) => ({ ...s, [key]: value }));
}

/* ---------------- Dashboard ---------------- */
export function Dashboard({ store, go }: P & { go: (t: string) => void }) {
  const st = store.state;
  const s = st.settings;
  const rows = useMemo(() => forecast(st), [st]);
  const yearCost = st.expenses.reduce((t, e) => t + annualCost(e, s), 0);
  const yearRev = rows.reduce((t, r) => t + r.revenue, 0);
  const yearCosts = rows.reduce((t, r) => t + r.costs, 0);
  const cap = capTable(st);
  const byCat = new Map<string, number>();
  st.expenses.forEach((e) => byCat.set(e.category, (byCat.get(e.category) ?? 0) + annualCost(e, s)));
  const due = st.compliance
    .filter((k) => k.status === 'To do')
    .map((k) => ({ k, date: dueDate(k, s) }))
    .filter((x) => x.date)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
  const openDeals = st.contacts.filter((c) => c.stage !== 'Won' && c.stage !== 'Lost').length;
  const cur = s.baseCurrency;
  return (
    <>
      <div className="kpis">
        <Kpi label="Yearly costs (current plan)" value={fmt(yearCost, cur)} hint={`${fmt(yearCost / 12, cur)} a month on average`} />
        <Kpi label="Revenue, next 12 months" value={fmt(yearRev, cur)} hint="From the Revenue page" tone={yearRev > 0 ? 'good' : undefined} />
        <Kpi label="Profit, next 12 months" value={fmt(yearRev - yearCosts, cur)} tone={yearRev - yearCosts >= 0 ? 'good' : 'bad'} />
        <Kpi label="Raised so far" value={fmt(cap.raised, cur)} hint={s.targetRaise ? `of ${fmt(s.targetRaise, cur)} target` : 'Set a target on Investors'} />
        <Kpi label="Open deals" value={String(openDeals)} hint={`${st.contacts.filter((c) => c.stage === 'Won').length} won`} />
      </div>
      {!s.fjdPerUsd && [...st.expenses.map((e) => [e.currency, e.amount] as const), ...st.streams.map((r) => [r.currency, r.price] as const), ...st.investors.map((i) => [i.currency, i.amount] as const)]
        .some(([c, a]) => c !== s.baseCurrency && a > 0) && (
        <p className="notice">Some amounts are in {cur === 'USD' ? 'FJD' : 'USD'} and are left out of the totals. Set the FJD-per-USD rate in Settings to include them.</p>
      )}
      <div className="two">
        <Section title="Next 12 months" actions={<span className="legend"><i className="rev" />Revenue <i className="cost" />Costs</span>}>
          <Bars rows={rows.map((r) => ({ label: monthLabel(r.ym), a: r.revenue, b: r.costs }))} />
          <p className="muted small">Lowest cash point in the forecast: {fmt(Math.min(0, ...rows.map((r) => r.cumulative)), cur)}. That is roughly how much funding you need to get through the year.</p>
        </Section>
        <Section title="Where the money goes (per year)">
          <ul className="split">
            {[...byCat.entries()].sort((a, b) => b[1] - a[1]).map(([c, v]) => (
              <li key={c}><span>{c}</span><b>{fmt(v, cur)}</b><div className="meter"><div style={{ width: `${yearCost ? (v / yearCost) * 100 : 0}%` }} /></div></li>
            ))}
          </ul>
        </Section>
      </div>
      <div className="two">
        <Section title="Company compliance coming up" actions={<button className="link" onClick={() => go('roc')}>Open checklist</button>}>
          {due.length === 0 ? <p className="muted">Add your registration date and year end in Settings to work out deadlines.</p> : (
            <ul className="due">{due.map(({ k, date }) => {
              const d = daysUntil(date);
              return <li key={k.id} className={d < 0 ? 'bad' : d <= 30 ? 'warn' : ''}><span>{k.title}</span><b>{date}{d < 0 ? ' (overdue)' : d <= 30 ? ` (${d} days)` : ''}</b></li>;
            })}</ul>
          )}
        </Section>
        <Section title="Shareholding">
          <ShareBar store={store} />
        </Section>
      </div>
    </>
  );
}

function ShareBar({ store }: P) {
  const s = store.state.settings;
  const cap = capTable(store.state);
  const pct = (n: number) => (s.totalShares ? (n / s.totalShares) * 100 : 0);
  return (
    <>
      <div className="sharebar">
        <div className="founder" style={{ width: `${pct(s.founderShares)}%` }}>{pct(s.founderShares).toFixed(0)}%</div>
        <div className="sold" style={{ width: `${pct(cap.sold)}%` }}>{cap.sold ? `${pct(cap.sold).toFixed(1)}%` : ''}</div>
        <div className="unsold" style={{ width: `${pct(Math.max(0, cap.unsold))}%` }}>{cap.unsold > 0 ? `${pct(cap.unsold).toFixed(0)}%` : ''}</div>
      </div>
      <p className="small muted"><i className="dot founder" /> {s.founderName} · <i className="dot sold" /> investors · <i className="dot unsold" /> still for sale</p>
    </>
  );
}

/* ---------------- Expenses ---------------- */
export function Expenses({ store }: P) {
  const st = store.state;
  const s = st.settings;
  const total = st.expenses.reduce((t, e) => t + annualCost(e, s), 0);
  const recurring = (e: Expense) => (e.billing === 'one-off' ? 0 : annualCost(e, s));
  const monthly = st.expenses.reduce((t, e) => t + recurring(e), 0) / 12;
  const paying = st.expenses.filter((e) => e.status === 'active').reduce((t, e) => t + recurring(e), 0);
  return (
    <Section title="Expenses & budget" actions={<b>{fmt(monthly, s.baseCurrency)} / month · {fmt(total, s.baseCurrency)} / year</b>}>
      <p className="small"><b>Paying now:</b> {fmt(paying / 12, s.baseCurrency)} a month · {fmt(paying, s.baseCurrency)} a year</p>
      <p className="muted small">Each cost belongs to a budget area. Planned costs count in the forecast from their start month; mark a cost cancelled to leave it out.</p>
      <EditableTable<Expense>
        rows={st.expenses}
        onChange={(v) => patch(store, 'expenses', v)}
        addLabel="Add expense"
        onAdd={() => ({ id: uid(), name: '', category: 'Other', amount: 0, currency: s.baseCurrency, billing: 'monthly', start: month(), status: 'planned', notes: '' })}
        extraLabel="Per month · per year"
        extra={(e) => `${e.billing === 'one-off' ? '–' : fmt(annualCost(e, s) / 12, s.baseCurrency)} · ${fmt(annualCost(e, s), s.baseCurrency)}`}
        cols={[
          { key: 'name', label: 'Item', width: '22%' },
          { key: 'category', label: 'Budget area', type: 'select', options: CATEGORIES },
          { key: 'amount', label: 'Amount', type: 'number', width: '90px' },
          { key: 'currency', label: 'Cur.', type: 'select', options: CURRENCIES },
          { key: 'billing', label: 'Billed', type: 'select', options: BILLING },
          { key: 'start', label: 'From', type: 'month' },
          { key: 'status', label: 'Status', type: 'select', options: ['active', 'planned', 'cancelled'] },
          { key: 'notes', label: 'Notes', type: 'long', width: '22%' },
        ]}
      />
    </Section>
  );
}

/* ---------------- Revenue ---------------- */
export function Revenue({ store }: P) {
  const st = store.state;
  const s = st.settings;
  const rows = useMemo(() => forecast(st), [st]);
  return (
    <>
      <Section title="Revenue streams">
        <p className="muted small">Set a price, how it is billed, how many customers you expect, and how many months it takes to reach them. Annual prices are spread across the months.</p>
        <EditableTable<RevenueStream>
          rows={st.streams}
          onChange={(v) => patch(store, 'streams', v)}
          addLabel="Add revenue stream"
          onAdd={() => ({ id: uid(), name: '', segment: '', price: 0, currency: s.baseCurrency, billing: 'annual', customers: 0, start: month(), rampMonths: 6, notes: '' })}
          cols={[
            { key: 'name', label: 'Stream', width: '24%' },
            { key: 'segment', label: 'Segment' },
            { key: 'price', label: 'Price', type: 'number', width: '90px' },
            { key: 'currency', label: 'Cur.', type: 'select', options: CURRENCIES },
            { key: 'billing', label: 'Billed', type: 'select', options: BILLING },
            { key: 'customers', label: 'Customers', type: 'number', width: '80px' },
            { key: 'start', label: 'From', type: 'month' },
            { key: 'rampMonths', label: 'Ramp (months)', type: 'number', width: '70px' },
            { key: 'notes', label: 'Notes', type: 'long' },
          ]}
        />
      </Section>
      <Section title="12-month forecast">
        <div className="table-wrap">
          <table className="grid static">
            <thead><tr><th>Month</th>{rows.map((r) => <th key={r.ym} className="num">{monthLabel(r.ym)}</th>)}</tr></thead>
            <tbody>
              {(['revenue', 'costs', 'profit', 'cumulative'] as const).map((k) => (
                <tr key={k}><th>{k === 'cumulative' ? 'Cash position' : k[0].toUpperCase() + k.slice(1)}</th>
                  {rows.map((r) => <td key={r.ym} className={`num ${r[k] < 0 ? 'neg' : ''}`}>{fmt(r[k], s.baseCurrency)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}

/* ---------------- CRM ---------------- */
export function Crm({ store }: P) {
  const st = store.state;
  const s = st.settings;
  const [view, setView] = useState<'board' | 'table'>('board');
  const move = (c: Contact, dir: 1 | -1) => {
    const i = STAGES.indexOf(c.stage) + dir;
    if (i < 0 || i >= STAGES.length) return;
    patch(store, 'contacts', st.contacts.map((x) => (x.id === c.id ? { ...x, stage: STAGES[i] } : x)));
  };
  const pipeline = st.contacts.filter((c) => c.stage !== 'Lost').reduce((t, c) => t + toBase(c.value, c.currency, s), 0);
  return (
    <Section title="Customers & partners" actions={
      <span className="row-gap"><b>Pipeline {fmt(pipeline, s.baseCurrency)}</b>
        <button className={view === 'board' ? 'tab on' : 'tab'} onClick={() => setView('board')}>Board</button>
        <button className={view === 'table' ? 'tab on' : 'tab'} onClick={() => setView('table')}>Edit all</button></span>}>
      {view === 'board' ? (
        <div className="board">
          {STAGES.map((stage) => (
            <div className="lane" key={stage}>
              <h3>{stage} <span>{st.contacts.filter((c) => c.stage === stage).length}</span></h3>
              {st.contacts.filter((c) => c.stage === stage).map((c) => (
                <div className="deal" key={c.id}>
                  <b>{c.organisation || 'Unnamed'}</b>
                  {c.person && <div className="small">{c.person}</div>}
                  {c.nextStep && <div className="small muted">Next: {c.nextStep}{c.nextDate ? ` · ${c.nextDate}` : ''}</div>}
                  {c.value > 0 && <div className="small">{fmt(c.value, c.currency)}</div>}
                  <div className="deal-moves">
                    <button className="icon" disabled={stage === STAGES[0]} onClick={() => move(c, -1)} title="Move back">‹</button>
                    <button className="icon" disabled={stage === STAGES[STAGES.length - 1]} onClick={() => move(c, 1)} title="Move forward">›</button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <EditableTable<Contact>
          rows={st.contacts}
          onChange={(v) => patch(store, 'contacts', v)}
          addLabel="Add contact"
          onAdd={() => ({ id: uid(), organisation: '', person: '', segment: '', stage: 'To contact', value: 0, currency: s.baseCurrency, nextStep: '', nextDate: '', notes: '' })}
          cols={[
            { key: 'organisation', label: 'Organisation', width: '18%' },
            { key: 'person', label: 'Person' },
            { key: 'segment', label: 'Segment' },
            { key: 'stage', label: 'Stage', type: 'select', options: STAGES },
            { key: 'value', label: 'Deal value', type: 'number', width: '90px' },
            { key: 'currency', label: 'Cur.', type: 'select', options: CURRENCIES },
            { key: 'nextStep', label: 'Next step' },
            { key: 'nextDate', label: 'By', type: 'date' },
            { key: 'notes', label: 'Notes', type: 'long' },
          ]}
        />
      )}
    </Section>
  );
}

/* ---------------- Business plan ---------------- */
export function Plan({ store }: P) {
  const st = store.state;
  const s = st.settings;
  const rows = forecast(st);
  const yearCost = st.expenses.reduce((t, e) => t + annualCost(e, s), 0);
  const yearRev = rows.reduce((t, r) => t + r.revenue, 0);
  const cap = capTable(st);
  const set = (id: string, body: string) => patch(store, 'plan', st.plan.map((p) => (p.id === id ? { ...p, body } : p)));
  const auto: Record<string, string> = {
    model: st.streams.filter((r) => r.price > 0).map((r) => `• ${r.name}: ${fmt(r.price, r.currency)} ${r.billing}, ${r.customers} customers`).join('\n') || 'Add prices on the Revenue page.',
    funds: `Yearly running costs: ${fmt(yearCost, s.baseCurrency)}. Forecast revenue (12 months): ${fmt(yearRev, s.baseCurrency)}.`,
    traction: STAGES.map((g) => `${g}: ${st.contacts.filter((c) => c.stage === g).length}`).join(' · '),
  };
  return (
    <div className="plan">
      <div className="plan-head card">
        <h1>{s.companyName} — Business plan</h1>
        <p className="muted">
          Raising {s.targetRaise ? fmt(s.targetRaise, s.baseCurrency) : '(set target)'} for {(cap.poolPct * 100).toFixed(0)}% of the company
          {cap.valuation ? `, a ${fmt(cap.valuation, s.baseCurrency)} valuation after the raise` : ''}.
        </p>
        <button className="noprint" onClick={() => window.print()}>Print / save as PDF</button>
      </div>
      {st.plan.map((p) => (
        <Section key={p.id} title={p.title}>
          {auto[p.id] && <pre className="auto">{auto[p.id]}</pre>}
          <textarea className="prose" placeholder={p.prompt} value={p.body} onChange={(e) => set(p.id, e.target.value)} rows={Math.max(3, p.body.split('\n').length + 1)} />
          {p.body && <div className="print-only prose-print">{p.body}</div>}
        </Section>
      ))}
    </div>
  );
}

/* ---------------- Investors ---------------- */
export function Investors({ store }: P) {
  const st = store.state;
  const s = st.settings;
  const cap = capTable(st);
  const setS = (k: keyof Settings, v: number | string) => store.setState((x) => ({ ...x, settings: { ...x.settings, [k]: v } }));
  const warnings: string[] = [];
  if (cap.sold > cap.pool) warnings.push(`Investors hold ${cap.sold.toLocaleString()} shares but only ${cap.pool.toLocaleString()} are for sale.`);
  st.investors.forEach((i) => {
    if (i.status === 'Allotted' && !i.registerUpdated) warnings.push(`${i.name || 'An investor'}: update the Register of Members.`);
    if (i.status === 'Allotted' && !i.rocNotified) warnings.push(`${i.name || 'An investor'}: notify the Registrar of the change in members.`);
    if (i.status === 'Allotted' && !i.certificateIssued) warnings.push(`${i.name || 'An investor'}: issue a share certificate.`);
    if (i.resident === 'Non-resident' && i.status !== 'Lead') warnings.push(`${i.name || 'An investor'} is a non-resident: check Investment Fiji and Reserve Bank exchange control approval.`);
  });
  return (
    <>
      <Section title="Share structure">
        <div className="form">
          <label>Total shares<input type="number" value={s.totalShares} onChange={(e) => setS('totalShares', Number(e.target.value))} /></label>
          <label>Founder name<input value={s.founderName} onChange={(e) => setS('founderName', e.target.value)} /></label>
          <label>Founder shares<input type="number" value={s.founderShares} onChange={(e) => setS('founderShares', Number(e.target.value))} /></label>
          <label>Target raise ({s.baseCurrency})<input type="number" value={s.targetRaise} onChange={(e) => setS('targetRaise', Number(e.target.value))} /></label>
        </div>
        <ShareBar store={store} />
        <div className="kpis">
          <Kpi label="Founder keeps" value={`${s.totalShares ? ((s.founderShares / s.totalShares) * 100).toFixed(1) : 0}%`} />
          <Kpi label="Shares for sale" value={cap.pool.toLocaleString()} hint={`${(cap.poolPct * 100).toFixed(1)}% of the company`} />
          <Kpi label="Price per share" value={cap.pricePerShare ? fmt(cap.pricePerShare, s.baseCurrency) : '—'} hint="Target raise ÷ shares for sale" />
          <Kpi label="Valuation after raise" value={cap.valuation ? fmt(cap.valuation, s.baseCurrency) : '—'} />
          <Kpi label="Committed / paid" value={`${fmt(cap.committed, s.baseCurrency)} / ${fmt(cap.raised, s.baseCurrency)}`} />
        </div>
      </Section>
      {warnings.length > 0 && <div className="notice"><b>Before you finish each sale:</b><ul>{warnings.map((w, i) => <li key={i}>{w}</li>)}</ul></div>}
      <Section title="Investors">
        <EditableTable<Investor>
          rows={st.investors}
          onChange={(v) => patch(store, 'investors', v)}
          addLabel="Add investor"
          onAdd={() => ({ id: uid(), name: '', shares: 0, amount: 0, currency: s.baseCurrency, status: 'Lead', resident: 'Fiji resident', allottedOn: '', certificateIssued: false, registerUpdated: false, rocNotified: false, notes: '' })}
          extraLabel="Holding"
          extra={(i) => `${s.totalShares ? ((i.shares / s.totalShares) * 100).toFixed(2) : 0}%`}
          cols={[
            { key: 'name', label: 'Investor', width: '16%' },
            { key: 'shares', label: 'Shares', type: 'number', width: '90px' },
            { key: 'amount', label: 'Amount', type: 'number', width: '90px' },
            { key: 'currency', label: 'Cur.', type: 'select', options: CURRENCIES },
            { key: 'status', label: 'Status', type: 'select', options: ['Lead', 'Committed', 'Paid', 'Allotted'] },
            { key: 'resident', label: 'Residency', type: 'select', options: ['Fiji resident', 'Non-resident'] },
            { key: 'allottedOn', label: 'Allotted', type: 'date' },
            { key: 'certificateIssued', label: 'Cert.', type: 'check' },
            { key: 'registerUpdated', label: 'Register', type: 'check' },
            { key: 'rocNotified', label: 'ROC told', type: 'check' },
            { key: 'notes', label: 'Notes', type: 'long' },
          ]}
        />
      </Section>
    </>
  );
}

/* ---------------- Registrar of Companies checklist ---------------- */
export function Compliance({ store }: P) {
  const st = store.state;
  const s = st.settings;
  const groups = ['Set up the company', 'Selling shares', 'Every year', 'When things change'] as const;
  const update = (id: string, p: Partial<ComplianceItem>) => patch(store, 'compliance', st.compliance.map((k) => (k.id === id ? { ...k, ...p } : k)));
  const add = (group: ComplianceItem['group']) => patch(store, 'compliance', [...st.compliance, { id: uid(), group, title: 'New item', detail: '', reference: '', due: '', status: 'To do' }]);
  const done = st.compliance.filter((k) => k.status === 'Done').length;
  const todo = st.compliance.filter((k) => k.status === 'To do').length;
  return (
    <>
      <p className="notice">A working checklist from the Companies Act 2015 and Registrar of Companies guidance. It is not legal advice: confirm fees, forms and deadlines with the ROC or your accountant before lodging.</p>
      <Section title="Registrar of Companies checklist" actions={<b>{done} done · {todo} to do</b>}>
        {!s.registeredOn && <p className="muted small">Add the company registration date in Settings to work out the APRF deadline.</p>}
        {groups.map((g) => (
          <div key={g} className="kgroup">
            <h3>{g} <button className="link" onClick={() => add(g)}>+ add</button></h3>
            {st.compliance.filter((k) => k.group === g).map((k) => {
              const date = dueDate(k, s);
              const d = daysUntil(date);
              const tone = k.status === 'To do' && date ? (d < 0 ? 'bad' : d <= 30 ? 'warn' : '') : '';
              return (
                <div key={k.id} className={`kitem ${k.status === 'Done' ? 'done' : ''} ${k.status === 'Not needed' ? 'na' : ''}`}>
                  <select aria-label="Status" value={k.status} onChange={(e) => update(k.id, { status: e.target.value as ComplianceItem['status'] })}>
                    <option>To do</option><option>Done</option><option>Not needed</option>
                  </select>
                  <div className="kbody">
                    <input className="ktitle" aria-label="Item" value={k.title} onChange={(e) => update(k.id, { title: e.target.value })} />
                    <input className="kdetail" aria-label="Detail" value={k.detail} placeholder="Details" onChange={(e) => update(k.id, { detail: e.target.value })} />
                    <span className="small muted">{k.reference}</span>
                  </div>
                  <div className={`kdue ${tone}`}>
                    {k.rule ? <span title="Worked out from Settings">{date || 'set dates'}</span>
                      : <input type="date" aria-label="Due" value={k.due} onChange={(e) => update(k.id, { due: e.target.value })} />}
                    {tone === 'bad' && <div className="small">overdue</div>}
                    {tone === 'warn' && <div className="small">{d} days</div>}
                  </div>
                  <button className="icon" title="Remove" onClick={() => patch(store, 'compliance', st.compliance.filter((x) => x.id !== k.id))}>×</button>
                </div>
              );
            })}
          </div>
        ))}
      </Section>
    </>
  );
}

/* ---------------- Settings ---------------- */
export function SettingsPage({ store }: P) {
  const s = store.state.settings;
  const setS = (k: keyof Settings, v: string | number) => store.setState((x) => ({ ...x, settings: { ...x.settings, [k]: v } }));
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(store.state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vsu-backup-${today()}.json`;
    a.click();
  };
  const importJson = (f: File) => f.text().then((t) => {
    try { const v = JSON.parse(t); if (v.version === 1) store.replaceState(v); else alert('Not a VSU backup.'); } catch { alert('Could not read that file.'); }
  });
  return (
    <>
      <Section title="Company">
        <div className="form">
          <label>Company name<input value={s.companyName} onChange={(e) => setS('companyName', e.target.value)} /></label>
          <label>Registered with ROC on<input type="date" value={s.registeredOn} onChange={(e) => setS('registeredOn', e.target.value)} /></label>
          <label>Financial year ends (MM-DD)<input value={s.financialYearEnd} placeholder="12-31" onChange={(e) => setS('financialYearEnd', e.target.value)} /></label>
        </div>
      </Section>
      <Section title="Money">
        <div className="form">
          <label>Show totals in<select value={s.baseCurrency} onChange={(e) => setS('baseCurrency', e.target.value)}><option>USD</option><option>FJD</option></select></label>
          <label>FJD per 1 USD<input type="number" step="0.0001" value={s.fjdPerUsd || ''} placeholder="enter today's rate" onChange={(e) => setS('fjdPerUsd', Number(e.target.value))} /></label>
          <label>Forecast starts<input type="month" value={s.forecastStart} onChange={(e) => setS('forecastStart', e.target.value)} /></label>
        </div>
      </Section>
      <Section title="Your data">
        <p className="muted small">{store.cloud ? (store.session ? `Signed in as ${store.session.user.email}. Changes save to Supabase.` : 'Sign in with Google to save to Supabase. Until then, changes stay in this browser.') : 'Saved in this browser only. Add Supabase keys to save online (see README).'}</p>
        <div className="row-gap">
          <button onClick={exportJson}>Download backup</button>
          <label className="button">Restore backup<input hidden type="file" accept="application/json" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} /></label>
          <button className="danger" onClick={() => confirm('Reset everything to the starting figures?') && store.replaceState(seedState())}>Reset</button>
        </div>
      </Section>
    </>
  );
}
