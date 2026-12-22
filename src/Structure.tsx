import { useEffect, useState } from 'react';
import { load, monthlyEquivUSD, save, type Expense } from './data';

interface Role {
  id: string;
  name: string;
  title: string;
  duties: string;
  icon: string;
  tone: string;
  expense?: string; // matching item in the expenses table
}

interface Block {
  id: string;
  title: string;
  text: string;
}

export interface StructureData {
  roles: Role[];
  week: Block[];
  reviews: Block[];
  rules: string;
  stages: Block[];
}

const DEFAULT_STRUCTURE: StructureData = {
  roles: [
    {
      id: 'founder',
      name: 'Isimeli',
      title: 'Founder: decides and approves',
      duties: '• Sets the priorities for the week\n• Meets investors, partners and customers\n• Approves all spending, emails and releases\n• Signs contracts and looks after the shares',
      icon: 'ph-user',
      tone: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400',
    },
    {
      id: 'claude',
      name: 'Claude',
      title: 'Lead builder and business assistant',
      duties: '• Plans and builds the main features\n• Writes proposals, plans and draft emails\n• Prepares the weekly business briefing\n• Keeps VSU up to date',
      icon: 'ph-code',
      tone: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
      expense: 'Claude Max',
    },
    {
      id: 'codex',
      name: 'Codex',
      title: 'Second builder and code checker',
      duties: '• Takes separate, well-defined build tasks\n• Reviews and tests what Claude builds\n• Fixes bugs and failed checks on GitHub',
      icon: 'ph-check-circle',
      tone: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
      expense: 'Codex',
    },
    {
      id: 'gemini',
      name: 'Gemini Pro',
      title: 'Research and second opinion',
      duties: '• Researches the market, places and customers\n• Goes through photos, video and long documents\n• Gives a second opinion on big decisions',
      icon: 'ph-magnifying-glass',
      tone: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
      expense: 'Gemini Pro',
    },
    {
      id: 'accounts',
      name: 'Accounts and tax',
      title: 'Outsourced: bookkeeper plus chartered accountant',
      duties: '• Bookkeeper (can be a freelancer): records, invoices and monthly bank reconciliation\n• Chartered accountant: checks the books, year-end accounts and tax reconciliation\n• Tax returns: use an accountant who is also an FRCS-registered tax agent\n• Payroll and FNPF once there are staff',
      icon: 'ph-calculator',
      tone: 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
    },
    {
      id: 'legal',
      name: 'Lawyer',
      title: 'Outsourced, per job',
      duties: '• Shareholders’ agreement and share offer\n• Customer and partner contracts\n• Privacy and use of map data',
      icon: 'ph-scales',
      tone: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    },
    {
      id: 'helpers',
      name: 'Helpers',
      title: 'People, when needed',
      duties: '• Take photos and video on site\n• Test Virtual City on their own phones\n• Visit places to check the map is right',
      icon: 'ph-users-three',
      tone: 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400',
    },
  ],
  week: [
    { id: 'mon', title: 'Monday: plan', text: 'Read the briefing. Pick the top three jobs and give each one to Claude, Codex or Gemini Pro.' },
    { id: 'mid', title: 'Tuesday to Thursday: build and meet', text: 'AI builds and researches while you see investors, partners and customers. Check the work once a day.' },
    { id: 'fri', title: 'Friday: check and release', text: 'Test on your phone, approve what goes live, follow up investors and update expenses.' },
  ],
  reviews: [
    { id: 'money', title: 'Money and tax', text: 'Who: accountant\nWhen: books every month, and every return before it is lodged' },
    { id: 'shares', title: 'Shares and contracts', text: 'Who: lawyer, then you\nWhen: before any investor pays or anyone signs' },
    { id: 'pitch', title: 'Figures shown to investors', text: 'Who: accountant and you\nWhen: before a proposal or forecast is sent' },
    { id: 'security', title: 'Logins, payments and customer data', text: 'Who: an experienced developer (freelance)\nWhen: before launch and after big changes' },
    { id: 'map', title: 'Map and land accuracy', text: 'Who: a local helper, or the partner who owns the data\nWhen: before a place is shown to a customer' },
    { id: 'public', title: 'Anything sent or published', text: 'Who: you\nWhen: every time' },
  ],
  rules:
    '• One job, one owner. Claude and Codex never work on the same part at the same time.\n• The one that built it does not check it.\n• Nothing is sent, paid for or released without your approval.\n• Every job is written down in GitHub, so any of the three can pick it up.\n• Keep passwords and customer details out of AI chats and out of the code.',
  stages: [
    { id: 'now', title: 'Now: you and AI', text: 'You run everything with Claude, Codex and Gemini Pro, plus a few helpers.' },
    { id: 'first', title: 'First paying customers', text: 'Bring in a part-time person for sales and customer visits, and move the accountant to a monthly arrangement.' },
    { id: 'funded', title: 'After investment', text: 'Hire a developer to own the code with AI, and someone for photos and mapping.' },
  ],
};

const loadStructure = (): StructureData => ({ ...DEFAULT_STRUCTURE, ...load('bp_structure', DEFAULT_STRUCTURE) });

export function structureMarkdown() {
  const s = loadStructure();
  const blocks = (xs: Block[]) => xs.map((b) => `**${b.title}**\n${b.text}\n`).join('\n');
  return (
    `\n## Operating Structure\n` +
    s.roles.map((r) => `### ${r.name}: ${r.title}\n${r.duties}\n`).join('\n') +
    `\n### Weekly Rhythm\n${blocks(s.week)}\n### Human Review Points\n${blocks(s.reviews)}\n### Working Rules\n${s.rules}\n\n### How the Team Grows\n${blocks(s.stages)}`
  );
}

const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const line =
  'w-full bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:border-indigo-500 rounded-lg px-2 py-1 -mx-2 outline-none';

/** Text you can edit in place; the box always grows to show all of it. */
export function Edit({ value, onChange, label, className = '' }: { value: string; onChange: (v: string) => void; label: string; className?: string }) {
  const text = `${line} col-start-1 row-start-1 whitespace-pre-wrap break-words ${className}`;
  return (
    <div className="grid min-w-0">
      <span aria-hidden="true" className={`${text} invisible`}>{`${value} `}</span>
      <textarea rows={1} value={value} aria-label={label} onChange={(e) => onChange(e.target.value)} className={`${text} resize-none overflow-hidden`} />
    </div>
  );
}

export default function Structure({ expenses, fmt }: { expenses: Expense[]; fmt: (usd: number) => string }) {
  const [data, setData] = useState<StructureData>(loadStructure);
  useEffect(() => save('bp_structure', data), [data]);

  const setRole = (id: string, patch: Partial<Role>) => setData((d) => ({ ...d, roles: d.roles.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
  const setBlock = (key: 'week' | 'stages' | 'reviews', id: string, patch: Partial<Block>) =>
    setData((d) => ({ ...d, [key]: d[key].map((b) => (b.id === id ? { ...b, ...patch } : b)) }));
  const cost = (name?: string) => {
    const e = name && expenses.find((x) => x.name.trim().toLowerCase() === name.toLowerCase());
    return e ? `${fmt(monthlyEquivUSD(e))} / mo` : null;
  };

  const body = 'text-sm leading-relaxed text-slate-600 dark:text-slate-300';
  const heading = 'text-sm font-semibold text-slate-900 dark:text-white';
  const [founder, ...team] = data.roles;

  const roleCard = (r: Role) => (
    <div key={r.id} className={`${card} p-5 print-break-inside-avoid`}>
      <div className="flex items-center gap-3 mb-2">
        <span className={`p-2 rounded-lg shrink-0 ${r.tone}`}>
          <i className={`ph ${r.icon} text-lg`} />
        </span>
        <div className="flex-1 min-w-0">
          <Edit label="Name" value={r.name} onChange={(v) => setRole(r.id, { name: v })} className="text-base font-semibold text-slate-900 dark:text-white" />
        </div>
        {cost(r.expense) && <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">{cost(r.expense)}</span>}
      </div>
      <Edit label={`${r.name} role`} value={r.title} onChange={(v) => setRole(r.id, { title: v })} className={heading} />
      <Edit label={`${r.name} duties`} value={r.duties} onChange={(v) => setRole(r.id, { duties: v })} className={body} />
    </div>
  );

  const blockList = (key: 'week' | 'stages' | 'reviews') => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-3">
      {data[key].map((b) => (
        <div key={b.id} className="min-w-0">
          <Edit label="Heading" value={b.title} onChange={(v) => setBlock(key, b.id, { title: v })} className={heading} />
          <Edit label={b.title} value={b.text} onChange={(v) => setBlock(key, b.id, { text: v })} className={body} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-500 dark:text-slate-400">Proposed way to run the business. Tap any text to change it.</p>
      {roleCard(founder)}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{team.map(roleCard)}</div>
      <section className={`${card} p-5 print-break-inside-avoid`}>
        <h3 className="font-semibold text-slate-900 dark:text-white">Your week</h3>
        {blockList('week')}
      </section>
      <section className={`${card} p-5 print-break-inside-avoid`}>
        <h3 className="font-semibold text-slate-900 dark:text-white">Where a human must review</h3>
        {blockList('reviews')}
      </section>
      <section className={`${card} p-5 print-break-inside-avoid`}>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Working rules</h3>
        <Edit label="Working rules" value={data.rules} onChange={(v) => setData((d) => ({ ...d, rules: v }))} className={body} />
      </section>
      <section className={`${card} p-5 print-break-inside-avoid`}>
        <h3 className="font-semibold text-slate-900 dark:text-white">How the team grows</h3>
        {blockList('stages')}
      </section>
    </div>
  );
}
