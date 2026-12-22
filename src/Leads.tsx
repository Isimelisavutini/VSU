import { useEffect, useState } from 'react';
import { load, save } from './data';
import { LEAD_SEEDS, type LeadSeed } from './leadsData';
import { Edit } from './Structure';

const STATUSES = ['To contact', 'Contacted', 'Meeting set', 'Applied', 'Interested', 'Not now'];
const KINDS = ['Investor', 'Grant', 'Programme', 'Bank', 'Adviser'];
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
  const saved = load('bp_leads', [] as Lead[]).map((l) => ({ ...l, fit: l.fit ?? LEAD_SEEDS.find((s) => s.id === l.id)?.fit ?? 'Possible' }));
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
  const [kind, setKind] = useState('');
  const [fit, setFit] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => save('bp_leads', leads), [leads]);
  const set = (id: string, patch: Partial<Lead>) => setLeads((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const add = () => {
    const id = `${Date.now()}`;
    setQ(''); setKind(''); setFit(''); setStatus('');
    setLeads((xs) => [fresh({ id, name: 'New contact', kind: 'Investor', fit: 'Strong', why: 'Why they fit', next: 'First step', url: '' }), ...xs]);
    setOpen(id);
    toast('Contact added');
  };
  const words = q.trim().toLowerCase();
  const shown = leads
    .filter((l) => (!kind || l.kind === kind) && (!fit || l.fit === fit) && (!status || l.status === status) && (!words || `${l.name} ${l.why} ${l.next} ${l.notes}`.toLowerCase().includes(words)))
    .sort((a, b) => FITS.indexOf(a.fit) - FITS.indexOf(b.fit));
  const filter = (label: string, value: string, onChange: (v: string) => void, options: string[]) => (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={pick}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500 dark:text-slate-400">Organisations to look into, strongest fit first. None have been contacted from here, and being listed does not mean they are looking to invest. Buying a stake needs a company; grants do not take shares.</p>
      <div className="flex flex-wrap items-center gap-2 no-print">
        <input type="search" aria-label="Search contacts" placeholder="Search, e.g. flood or hotel" value={q} onChange={(e) => setQ(e.target.value)} className={`${pick} flex-1 min-w-[12rem]`} />
        {filter('All types', kind, setKind, KINDS)}
        {filter('Any fit', fit, setFit, FITS)}
        {filter('Any status', status, setStatus, STATUSES)}
        <button onClick={add} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"><i className="ph ph-plus-circle text-base" /> Add</button>
      </div>
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200" role="status">Showing {shown.length} of {leads.length}</p>
      <ul className={`${card} divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden`}>
        {shown.length === 0 && <li className="p-6 text-sm text-slate-500">No contacts match. Clear a filter or add one.</li>}
        {shown.map((l) => (
          <li key={l.id}>
            <button onClick={() => setOpen(open === l.id ? null : l.id)} aria-expanded={open === l.id} className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-slate-900 dark:text-white">{l.name}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">{l.kind} · {l.status}{l.due && ` · follow up ${l.due}`}</span>
              </span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ${FIT_TONE[l.fit] ?? ''}`}>{l.fit}</span>
              <i className={`ph ${open === l.id ? 'ph-caret-up' : 'ph-caret-down'} text-slate-400`} />
            </button>
            {open === l.id && (
              <div className="px-4 pb-5 pt-1 max-w-3xl">
                <Edit label="Name" value={l.name} onChange={(v) => set(l.id, { name: v })} className="text-base font-semibold text-slate-900 dark:text-white" />
                <Edit label="Why they fit" value={l.why} onChange={(v) => set(l.id, { why: v })} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
                <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">Next step</p>
                <Edit label="Next step" value={l.next} onChange={(v) => set(l.id, { next: v })} className="text-sm font-medium text-slate-800 dark:text-slate-100" />
                {safe(l.url) && <a href={l.url} target="_blank" rel="noreferrer" className="inline-block py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Source</a>}
                <div className="mt-1 flex flex-wrap gap-2">
                  <select aria-label="Status" value={l.status} onChange={(e) => set(l.id, { status: e.target.value })} className={pick}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                  <select aria-label="Type" value={l.kind} onChange={(e) => set(l.id, { kind: e.target.value })} className={pick}>{KINDS.map((s) => <option key={s}>{s}</option>)}</select>
                  <select aria-label="Fit" value={l.fit} onChange={(e) => set(l.id, { fit: e.target.value })} className={pick}>{FITS.map((s) => <option key={s}>{s}</option>)}</select>
                  <input type="date" aria-label="Follow-up date" title="Follow-up date" value={l.due} onChange={(e) => set(l.id, { due: e.target.value })} className={pick} />
                  <textarea rows={2} aria-label="Notes" placeholder="Notes: contact person, phone, what was said" value={l.notes} onChange={(e) => set(l.id, { notes: e.target.value })} className={`${pick} w-full`} />
                  <button onClick={() => { setLeads((xs) => xs.filter((x) => x.id !== l.id)); toast('Contact removed'); }} className="text-sm text-rose-600 dark:text-rose-400 py-2">Remove</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
