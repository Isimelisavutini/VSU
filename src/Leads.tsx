import { useEffect, useState } from 'react';
import { load, save } from './data';
import { Edit } from './Structure';

const STATUSES = ['To contact', 'Contacted', 'Meeting set', 'Applied', 'Interested', 'Not now'];
const KINDS = ['Investor', 'Grant', 'Programme'];
interface Lead { id: string; name: string; kind: string; why: string; next: string; url: string; status: string; due: string; notes: string }

const lead = (id: string, name: string, kind: string, why: string, next: string, url: string): Lead => ({ id, name, kind, why, next, url, status: 'To contact', due: '', notes: '' });
// Researched 22 Dec 2026 from the linked pages. Best fit first.
const DEFAULT_LEADS: Lead[] = [
  lead('ficl', 'Fiji Investment Corporation (FICL)', 'Investor', 'Partnered with Australia’s Market Development Facility in July 2026 to help more small Fiji businesses get loans and investment.', 'Ask what stage and size of business they back.', 'https://www.fbcnews.com.fj/news/plan-to-help-businesses-secure-finance/'),
  lead('yes', 'Young Entrepreneurship Scheme (YES)', 'Grant', 'Government grant of up to FJD 50,000 for innovative ideas. For Fijian citizens living in Fiji, aged 18 to 40. It has funded app development before.', 'Check you meet the age rule and whether applications are open.', 'https://www.mcttt.gov.fj/division/msme-fiji/young-entrepreneurship-scheme/'),
  lead('fih', 'Fiji Innovation Hub', 'Programme', 'Run with the Reserve Bank of Fiji. Gives startups coaching, mentors and introductions, and picked the local teams for the 2026 Startup World Cup.', 'Ask when the second Activator intake and the next Startup World Cup open.', 'https://fijiinnovationhub.com/fiji-innovation-activator-2026/'),
  lead('bluecircle', 'Sustainable Pacific Blue Circle Fund', 'Grant', 'EU, UNCDF and UNDP programme launched in Suva in May 2026 for small businesses in blue economy, green economy and climate resilience. Your flood layer is the way in.', 'Ask whether a flood and climate mapping tool qualifies, and what funding it offers.', 'https://www.uncdf.org/article/9215/sustainable-pacific-blue-circle-fund-launched-to-strengthen-sustainable-businesses-across-the-pacific'),
  lead('fhl', 'Fijian Holdings (FHL)', 'Investor', 'iTaukei-owned investment company with holdings in tourism, property and media. Owns FHL Tower, which is already your showcase.', 'Pitch as a customer first, then raise investment.', 'https://www.businessadvantagepng.com/fijian-holdings-fijis-indigenous-investor/'),
  lead('tourism', 'Tourism Micro and Small Enterprise Fund', 'Grant', 'Ministry of Tourism pilot grant of up to FJD 25,000 for Fijian-owned tourism businesses. The 2026–27 round closed on 30 September 2026.', 'Ask about the next round and whether a visitor map qualifies.', 'https://www.resortsupportfiji.com/news/'),
  lead('blp', 'Business Link Pacific', 'Grant', 'New Zealand-funded. Small grants, plus a fund that matches what you put in. Its site says no new applications are being taken right now.', 'Contact Business Assistance Fiji and ask to be told when it reopens.', 'https://businesslinkpacific.com/grants'),
  lead('pdep', 'Pacific Digital Economy Programme (UNDP and UNCDF)', 'Programme', 'Funded by the EU, Australia and New Zealand, and pays for the Fiji Innovation Hub. Its page shows December 2026, so check whether it is continuing.', 'Ask what follows the programme in 2027.', 'https://www.undp.org/pacific/projects/pacific-digital-economy-programme'),
  lead('matanataki', 'Matanataki Pacific Fund 1', 'Investor', 'Won US$15 million from the Green Climate Fund in October 2026. Backs waste, farming, fisheries and low-impact tourism in Fiji, Tonga and Vanuatu. A long shot unless you lead with reefs or low-impact tourism.', 'Ask whether tourism technology fits.', 'https://www.greenclimate.fund/portfolio/projects/fp319'),
];

const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const pick = 'rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-sm text-slate-800 dark:text-slate-200';
const safe = (u: string) => /^https?:\/\//i.test(u);

export default function Leads({ toast }: { toast: (m: string) => void }) {
  const [leads, setLeads] = useState<Lead[]>(() => load('bp_leads', DEFAULT_LEADS));
  const [kind, setKind] = useState('All');
  useEffect(() => save('bp_leads', leads), [leads]);
  const set = (id: string, patch: Partial<Lead>) => setLeads((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const add = () => {
    setKind('All');
    setLeads((xs) => [lead(`${Date.now()}`, 'New contact', 'Investor', 'Why they fit', 'First step', ''), ...xs]);
    toast('Contact added');
  };
  const shown = leads.filter((l) => kind === 'All' || l.kind === kind);

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500 dark:text-slate-400">People and organisations to look into, best fit first. None have been contacted from here. Investors buy a stake, which needs a company; grants do not take shares.</p>
      <div className="flex flex-wrap items-center gap-2 no-print">
        {['All', ...KINDS].map((k) => (
          <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k}
            className={`px-3 py-2 rounded-lg text-sm font-medium ${kind === k ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {k === 'All' ? 'All' : `${k}s`}
          </button>
        ))}
        <button onClick={add} className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
          <i className="ph ph-plus-circle text-base" /> Add
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {shown.map((l) => (
          <article key={l.id} className={`${card} p-5 flex flex-col print-break-inside-avoid`}>
            <div className="flex items-start gap-2">
              <div className="flex-1 min-w-0"><Edit label="Name" value={l.name} onChange={(v) => set(l.id, { name: v })} className="text-base font-semibold text-slate-900 dark:text-white" /></div>
              <button aria-label={`Remove ${l.name}`} title="Remove" onClick={() => { setLeads((xs) => xs.filter((x) => x.id !== l.id)); toast('Contact removed'); }} className="no-print p-1.5 rounded-lg text-slate-400 hover:text-rose-600"><i className="ph ph-trash text-base" /></button>
            </div>
            <Edit label={`Why ${l.name}`} value={l.why} onChange={(v) => set(l.id, { why: v })} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">Next step</p>
            <Edit label={`Next step for ${l.name}`} value={l.next} onChange={(v) => set(l.id, { next: v })} className="text-sm font-medium text-slate-800 dark:text-slate-100" />
            {safe(l.url) && <a href={l.url} target="_blank" rel="noreferrer" className="self-start py-1 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Source</a>}
            <div className="mt-auto pt-3 flex flex-wrap gap-2">
              <select aria-label={`Type of ${l.name}`} value={l.kind} onChange={(e) => set(l.id, { kind: e.target.value })} className={pick}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
              <select aria-label={`Status of ${l.name}`} value={l.status} onChange={(e) => set(l.id, { status: e.target.value })} className={pick}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              <input type="date" aria-label={`Follow up ${l.name}`} title="Follow-up date" value={l.due} onChange={(e) => set(l.id, { due: e.target.value })} className={pick} />
              <input aria-label={`Notes on ${l.name}`} placeholder="Notes: contact person, phone, what was said" value={l.notes} onChange={(e) => set(l.id, { notes: e.target.value })} className={`${pick} w-full`} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
