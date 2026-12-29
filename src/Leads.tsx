import { useEffect, useRef, useState } from 'react';
import { load, save } from './data';
import { CORRECTED, LEAD_SEEDS, type LeadSeed } from './leadsData';
import { PROFILES, WEST } from './profiles';
import { Edit } from './Structure';

const STATUSES = ['To contact', 'Contacted', 'Meeting set', 'Applied', 'Interested', 'Not now'];
const KINDS = ['Investor', 'Customer', 'Grant', 'Programme', 'Bank', 'Adviser'];
const FITS = ['Strong', 'Possible', 'Long shot'];
const FIT_TONE: Record<string, string> = {
  Strong: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Possible: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  'Long shot': 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};
interface Lead extends LeadSeed { status: string; due: string; notes: string }
const fresh = (s: LeadSeed): Lead => ({ ...s, status: 'To contact', due: '', notes: '' });

// Researched contacts are added once each; deleting one keeps it gone, and edits are kept.
function loadLeads(): Lead[] {
  const saved = load('bp_leads', [] as Lead[]).map((l) => ({ ...l, fit: l.fit ?? LEAD_SEEDS.find((s) => s.id === l.id)?.fit ?? 'Possible', why: CORRECTED[l.why] ?? l.why, next: CORRECTED[l.next] ?? l.next }));
  const seeded = new Set(load('bp_leads_seeded', [] as string[]));
  const added = LEAD_SEEDS.filter((s) => !seeded.has(s.id) && !saved.some((l) => l.id === s.id)).map(fresh);
  save('bp_leads_seeded', [...new Set([...seeded, ...LEAD_SEEDS.map((s) => s.id)])]);
  return [...saved, ...added];
}

const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const pick = 'rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-sm text-slate-800 dark:text-slate-200';
const safe = (u: string) => /^https?:\/\//i.test(u);

export default function Leads({ toast }: { toast: (m: string) => void }) {
  const [leads, setLeads] = useState<Lead[]>(loadLeads);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('Investor');
  const [fit, setFit] = useState('');
  const [west, setWest] = useState(false);
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => save('bp_leads', leads), [leads]);
  const set = (id: string, patch: Partial<Lead>) => setLeads((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const add = () => {
    const id = `${Date.now()}`;
    setQ(''); setWest(false); setKind(''); setFit(''); setStatus('');
    setLeads((xs) => [fresh({ id, name: 'New contact', kind: 'Investor', fit: 'Strong', why: 'Why they fit', next: 'First step', url: '' }), ...xs]);
    show(id);
    toast('Contact added');
  };
  const words = q.trim().toLowerCase();
  const shown = leads
    .filter((l) => (!west || WEST.includes(l.id)) && (!kind || l.kind === kind) && (!fit || l.fit === fit) && (!status || l.status === status) && (!words || `${l.name} ${l.why} ${l.next} ${l.notes}`.toLowerCase().includes(words)))
    .sort((a, b) => west ? WEST.indexOf(a.id) - WEST.indexOf(b.id) : FITS.indexOf(a.fit) - FITS.indexOf(b.fit) || Number(b.id in PROFILES) - Number(a.id in PROFILES));
  const filter = (label: string, value: string, onChange: (v: string) => void, options: string[]) => (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={pick}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  const back = useRef<HTMLButtonElement>(null);
  const cameFrom = useRef<{ id: string; y: number } | null>(null);
  const show = (id: string) => { cameFrom.current = { id, y: window.scrollY }; history.pushState({ lead: id }, ''); setOpen(id); };
  const close = () => (history.state?.lead ? history.back() : setOpen(null));
  useEffect(() => {
    const onPop = () => setOpen(history.state?.lead ?? null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (open) { window.scrollTo(0, 0); back.current?.focus({ preventScroll: true }); return; }
    if (!cameFrom.current) return;
    window.scrollTo(0, cameFrom.current.y);
    document.getElementById(`lead-${cameFrom.current.id}`)?.focus({ preventScroll: true });
  }, [open]);

  const l = leads.find((x) => x.id === open);
  if (l) {
    const p = PROFILES[l.id];
    const facts: [string, string][] = p ? [['What they do', p.does], ['Money', p.money], ['What they are doing now', p.now], ['Why Virtual City fits', p.fit], ['How to pitch', p.pitch], ['Watch out for', p.watch]] : [];
    return (
      <div className="space-y-5 max-w-3xl">
        <button ref={back} onClick={close} className="inline-flex items-center gap-1.5 min-h-[44px] pr-3 text-sm font-medium text-indigo-600 dark:text-indigo-400"><i className="ph ph-arrow-left text-base" /> All contacts</button>
        <article className={`${card} p-5 sm:p-6`}>
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <Edit label="Name" value={l.name} onChange={(v) => set(l.id, { name: v })} className="text-xl font-semibold text-slate-900 dark:text-white" />
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{l.kind}</p>
            </div>
            <span className={`px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ${FIT_TONE[l.fit] ?? ''}`}>{l.fit}</span>
          </div>
          {p && (
            <section aria-label="Assessment" className="mt-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Assessment</p>
              <dl className="mt-2 grid grid-cols-2 gap-3">
                {[['Chance of investing', p.invest], ['Chance of being a customer', p.buy]].map(([k, v]) => (
                  <div key={k}><dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt><dd className="text-lg font-semibold text-slate-900 dark:text-white">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{p.verdict}</p>
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">Who to meet</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{p.meet}</p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Our judgement from public information in December 2026. They have not been asked.</p>
            </section>
          )}
          {p ? (
            <dl className="mt-5 space-y-4">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm font-semibold text-slate-900 dark:text-white">{k}</dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="mt-5">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Why they fit</p>
              <Edit label="Why they fit" value={l.why} onChange={(v) => set(l.id, { why: v })} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Short profile. This one has not been researched in depth yet.</p>
            </div>
          )}
          <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">Next step</p>
          <Edit label="Next step" value={l.next} onChange={(v) => set(l.id, { next: v })} className="text-sm text-slate-600 dark:text-slate-300" />
          <div className="mt-3 flex flex-wrap gap-x-4">
            {(p ? p.sources : safe(l.url) ? [['Source', l.url]] : []).map(([name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer" className="py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">{name}</a>)}
          </div>
        </article>
        <section className={`${card} p-5 sm:p-6`}>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Your progress</h3>
          <div className="flex flex-wrap gap-2">
            <select aria-label="Status" value={l.status} onChange={(e) => set(l.id, { status: e.target.value })} className={pick}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <select aria-label="Type" value={l.kind} onChange={(e) => set(l.id, { kind: e.target.value })} className={pick}>{KINDS.map((s) => <option key={s}>{s}</option>)}</select>
            <select aria-label="Fit" value={l.fit} onChange={(e) => set(l.id, { fit: e.target.value })} className={pick}>{FITS.map((s) => <option key={s}>{s}</option>)}</select>
            <input type="date" aria-label="Follow-up date" title="Follow-up date" value={l.due} onChange={(e) => set(l.id, { due: e.target.value })} className={pick} />
            <textarea rows={3} aria-label="Notes" placeholder="Notes: contact person, phone, what was said" value={l.notes} onChange={(e) => set(l.id, { notes: e.target.value })} className={`${pick} w-full`} />
            <button onClick={() => { setLeads((xs) => xs.filter((x) => x.id !== l.id)); close(); toast('Contact removed'); }} className="text-sm text-rose-600 dark:text-rose-400 py-2">Remove</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500 dark:text-slate-400">Organisations to look into, strongest fit first. None have been contacted from here, and being listed does not mean they are looking to invest. Buying a stake needs a company; grants do not take shares.</p>
      <div role="group" aria-label="Area" className="flex gap-2 no-print">
        {[false, true].map((w) => (
          <button key={String(w)} aria-pressed={west === w} onClick={() => { setWest(w); setKind(w ? '' : 'Investor'); setFit(''); setStatus(''); setQ(''); }} className={`min-h-[44px] px-4 rounded-lg text-sm font-medium border ${west === w ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}>{w ? 'Lautoka and Nadi' : 'All areas'}</button>
        ))}
      </div>
      {west && <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-3xl">Best leads first. Nadi has more money moving than Lautoka right now. Most of these are likelier to pay for a showcase than to buy shares, so win a customer first and use it to raise investment.</p>}
      <div className="flex flex-wrap items-center gap-2 no-print">
        <input type="search" aria-label="Search contacts" placeholder="Search, e.g. flood or hotel" value={q} onChange={(e) => setQ(e.target.value)} className={`${pick} flex-1 min-w-[12rem]`} />
        {filter('All types', kind, setKind, KINDS)}
        {filter('Any fit', fit, setFit, FITS)}
        {filter('Any status', status, setStatus, STATUSES)}
        <button onClick={add} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"><i className="ph ph-plus-circle text-base" /> Add</button>
      </div>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200" role="status">Showing {shown.length} of {leads.length}</p>
      {shown.length === 0 && <p className={`${card} p-6 text-sm text-slate-500`}>No contacts match. Clear a filter or add one.</p>}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((l) => (
          <li key={l.id} className="flex">
            <button id={`lead-${l.id}`} onClick={() => show(l.id)} className={`${card} w-full text-left p-4 flex flex-col gap-2 hover:border-indigo-400 dark:hover:border-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 transition-colors`}>
              <span className="flex items-start gap-2">
                <span className="flex-1 min-w-0 text-base font-semibold text-slate-900 dark:text-white">{l.name}</span>
                <span className={`px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ${FIT_TONE[l.fit] ?? ''}`}>{l.fit}</span>
              </span>
              <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">{PROFILES[l.id]?.does ?? l.why}</span>
              {PROFILES[l.id] && <span className="text-sm text-slate-700 dark:text-slate-200">Chance of investing: <strong className="font-semibold">{PROFILES[l.id].invest}</strong></span>}
              <span className="mt-auto pt-1 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{l.kind} · {l.status}{l.due && ` · follow up ${l.due}`}</span>
                <span className="font-medium text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{PROFILES[l.id] ? 'Full profile' : 'Open'}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
