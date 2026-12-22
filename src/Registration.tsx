import { useEffect, useState } from 'react';
import { load, save } from './data';
import { Edit } from './Structure';

interface Task { id: string; title: string; detail: string; link?: { label: string; url: string } }
interface Progress { done?: boolean; due?: string; notes?: string }

const ROC = 'https://roc.digital.gov.fj/RocEServices/BusinessMenu';
const MOJ = 'https://www.justice.gov.fj/company/';
const HFC = 'https://www.hfc.com.fj/wp-content/uploads/2026/03/Business-Account-Opening-Requirement-2026_1.pdf';

// Checked 22 Dec 2026 against the linked pages; company steps checked 23 Dec 2026.
const GROUPS: { title: string; tasks: Task[] }[] = [
  {
    title: '1. Before you apply',
    tasks: [
      { id: 'structure', title: 'Confirm sole trader is right for now', detail: 'A sole trader has no shares, so the 70/30 share offer needs a company. Ask the accountant or lawyer about starting as a sole trader and moving to a company before an investor pays.' },
      { id: 'old', title: 'Check for an earlier registration', detail: 'Ask the Registrar whether Virtual City was registered before, in whose name, and whether it can be renewed or needs a new application.', link: { label: 'ROC re-registration', url: 'https://roc.digital.gov.fj/RocEServices/ReregistrationDetails' } },
      { id: 'name', title: 'Check the name is free', detail: 'Search the first choice above, then the backups. The Registrar can refuse a name that is identical to another or judged undesirable, so also ask whether “Fiji” in the name needs approval.', link: { label: 'ROC business names', url: ROC } },
    ],
  },
  {
    title: '2. Register the business name',
    tasks: [
      { id: 'docs', title: 'Gather your documents', detail: '• Photo ID\n• TIN card or TIN letter\n• Birth certificate (in case it is asked for)\n• Email address and business address\n• Old registration certificate, if there is one' },
      { id: 'apply', title: 'Lodge form A12', detail: 'Application for registration of a business name, online or at the ROC office. Listed fee: FJD 11.25 to 112.50; confirm the individual rate. Apply within 28 days of starting to trade under the name.', link: { label: 'Apply at ROC', url: ROC } },
      { id: 'cert', title: 'Save the certificate', detail: 'Display it at your main place of business. Put the expiry date in the notes and set a renewal reminder.' },
    ],
  },
  {
    title: '3. Tax (FRCS)',
    tasks: [
      { id: 'frcs', title: 'Register as a sole trader with FRCS', detail: 'Log in to the taxpayer portal (TPOS) with your own TIN and add the business. Have the ROC certificate ready.', link: { label: 'FRCS registration', url: 'https://frcs.org.fj/?p=2888' } },
      { id: 'btin', title: 'Get the business TIN letter', detail: 'Banks can ask for this separately from your personal TIN letter.' },
      { id: 'vat', title: 'Check VAT', detail: 'Registration is compulsory once yearly turnover passes FJD 100,000.', link: { label: 'FRCS VAT', url: 'https://frcs.org.fj/?p=28316' } },
    ],
  },
  {
    title: '4. Business bank account',
    tasks: [
      { id: 'bankdocs', title: 'Prepare the bank documents', detail: '• Business name registration certificate\n• Business TIN letter\n• Personal TIN letter or joint card\n• Photo ID\n• Birth certificate, passport or citizenship certificate\n• Proof of home address, such as a utility bill under 90 days old\n• Proof of business address\n• Last 6 months of bank statements\n• Signed letter saying who can operate the account' },
      { id: 'bankpick', title: 'Compare banks and confirm their list', detail: 'Requirements differ by bank. HFC lists a FJD 1,000 minimum opening balance and a FJD 35 search fee. Ask BSP, ANZ, Westpac and BRED for their sole trader checklist.', link: { label: 'HFC checklist', url: HFC } },
      { id: 'bankopen', title: 'Open the account', detail: 'Keep all Virtual City money in this account and out of your personal one.' },
    ],
  },
  {
    title: '5. Keep it current',
    tasks: [{ id: 'changes', title: 'Report changes within 28 days', detail: 'Tell the Registrar if your registered details change or you stop using the name. Late fees can apply.', link: { label: 'ROC business names', url: ROC } }],
  },
  {
    title: '6. Company (Pte Ltd), before any shares are issued',
    tasks: [
      { id: 'coname', title: 'Choose the company name', detail: 'A private company name ends in “Pte Limited” or “Pte Ltd”. It must not be identical to a registered name. The name search is free.', link: { label: 'Ministry of Justice: company registration', url: MOJ } },
      { id: 'copeople', title: 'Confirm directors, shareholders and addresses', detail: '• At least 1 director who lives in Fiji\n• At least 1 shareholder\n• Date and place of birth of each officeholder\n• Street address for the registered office and the main place of business\n• A foreign shareholder also needs a Foreign Investment Registration Certificate from Investment Fiji' },
      { id: 'codocs', title: 'Gather company documents', detail: '• National ID or birth certificate for each director and shareholder (passport for foreigners)\n• TIN letter or card for each\n• Your own articles of association, only if not using the standard ones' },
      { id: 'coapply', title: 'Lodge the company application (form A2)', detail: 'Lodge through the digitalFIJI app. Listed lodgement fee: FJD 45. The certificate of incorporation is issued electronically.', link: { label: 'How to apply', url: MOJ } },
      { id: 'cotax', title: 'Register the company with FRCS and FNPF', detail: 'Get a company (non-individual) TIN. Register as an employer if the company pays wages.', link: { label: 'FRCS registration', url: 'https://frcs.org.fj/?p=2888' } },
      { id: 'coshares', title: 'Have a lawyer handle the shares', detail: 'A private company may not invite the public to buy shares, so do not advertise the share offer publicly. Get a shareholders’ agreement, file annual returns and pay the yearly fee.' },
    ],
  },
];
const ALL = GROUPS.flatMap((g) => g.tasks);

const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const small = 'text-xs font-medium text-slate-500 dark:text-slate-400';

export default function Registration() {
  const [names, setNames] = useState(() => load('bp_reg_names', { first: 'Virtual City Fiji', backups: 'Virtual City Viti\nVirtual City Pacific' }));
  const [progress, setProgress] = useState<Record<string, Progress>>(() => load('bp_reg_progress', {} as Record<string, Progress>));
  useEffect(() => save('bp_reg_names', names), [names]);
  useEffect(() => save('bp_reg_progress', progress), [progress]);
  const set = (id: string, patch: Progress) => setProgress((p) => ({ ...p, [id]: { ...p[id], ...patch } }));
  const done = ALL.filter((t) => progress[t.id]?.done).length;
  const next = ALL.find((t) => !progress[t.id]?.done);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 p-5 text-sm leading-relaxed text-amber-900 dark:text-amber-200">
        <strong>A sole trader cannot sell shares.</strong> You are the business, and you are personally responsible for its debts. Do not take investor money for the 30% until a company is set up. The company steps are in section 6.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className={`${card} p-5`}>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Proposed business name</h3>
          <p className={small}>First choice</p>
          <Edit label="First choice name" value={names.first} onChange={(v) => setNames((n) => ({ ...n, first: v }))} className="text-xl font-bold text-indigo-600 dark:text-indigo-400" />
          <p className={`${small} mt-3`}>Backups</p>
          <Edit label="Backup names" value={names.backups} onChange={(v) => setNames((n) => ({ ...n, backups: v }))} className="text-sm leading-relaxed text-slate-700 dark:text-slate-300" />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">Not yet checked on the ROC register.</p>
        </section>
        <section className={`${card} p-5`}>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Progress</h3>
          <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{done} of {ALL.length} done</p>
          <div className="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(done / ALL.length) * 100}%` }} />
          </div>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{next ? <>Next: <strong>{next.title}</strong></> : 'All steps are done.'}</p>
        </section>
      </div>
      {GROUPS.map((g) => (
        <section key={g.title} className={`${card} p-5`}>
          <h3 className="font-semibold text-slate-900 dark:text-white">{g.title}</h3>
          <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
            {g.tasks.map((t) => {
              const p = progress[t.id] ?? {};
              return (
                <li key={t.id} className="py-4 flex gap-3 print-break-inside-avoid">
                  <input type="checkbox" id={`reg-${t.id}`} checked={!!p.done} onChange={(e) => set(t.id, { done: e.target.checked })} className="mt-0.5 w-5 h-5 shrink-0 accent-indigo-600" />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`reg-${t.id}`} className={`text-sm font-semibold cursor-pointer ${p.done ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>{t.title}</label>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">{t.detail}</p>
                    {t.link && <a href={t.link.url} target="_blank" rel="noreferrer" className="inline-block py-1 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">{t.link.label}</a>}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <label className={`${small} flex items-center gap-2`}>Follow up
                        <input type="date" value={p.due ?? ''} onChange={(e) => set(t.id, { due: e.target.value })} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-slate-800 dark:text-slate-200" />
                      </label>
                      <input aria-label={`Notes: ${t.title}`} placeholder="Notes" value={p.notes ?? ''} onChange={(e) => set(t.id, { notes: e.target.value })} className="flex-1 min-w-[10rem] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-sm text-slate-800 dark:text-slate-200" />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
