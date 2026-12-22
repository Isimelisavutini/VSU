import { useEffect, useState } from 'react';
import { load, save } from './data';
import { DEFAULT_SETUP } from './Shares';
import { Edit } from './Structure';

type Version = 'investor' | 'grant' | 'partner';
const VERSIONS: Record<Version, { tab: string; heading: string }> = {
  investor: { tab: 'For investors', heading: 'Investment Proposal' },
  grant: { tab: 'For grants', heading: 'Grant Proposal' },
  partner: { tab: 'For partners', heading: 'Partner Plan Proposal' },
};
interface Section { id: string; title: string; text: string; only?: Version; notPartner?: boolean }
interface Fund { id: string; area: string; pct: number }
interface Saved { text: Record<string, string>; preparedFor: string; date: string; contact: string; grantFJD: number; funds: Fund[] }

// Text in [square brackets] still has to be completed; the page counts and highlights it.
const SECTIONS: Section[] = [
  { id: 'summary', title: 'Summary', text: 'Virtual City is a 3D interactive map of Fiji that people explore on their phone like a game. It covers Suva and the towns of Viti Levu, and is growing to include resorts and the rest of the country.\n\nIt serves four groups at once: the public, who play, explore and plan trips; tourism operators, who showcase resorts and attractions; land and property bodies, who show plots and buildings in 3D; and town councils, who receive reports from residents with an exact location.' },
  { id: 'problem', notPartner: true, title: 'The problem', text: '• Locals, visitors, landowners and government have no shared, engaging 3D view of Fiji.\n• Tourism operators rely on flat photos and listings.\n• Land information is hard for ordinary people to picture.\n• Councils hear about potholes and blocked drains late, often without an exact location.\n• Towns such as Nadi face flooding, and residents need a clear way to see which areas are at risk.' },
  { id: 'product', title: 'The product', text: 'Working now:\n• 3D map of Suva and Viti Levu towns, running in a phone browser\n• Buildings shown at real locations, with a featured building showcase\n• Flood simulation for Viti Levu river towns, including Nadi, Ba, Nausori, Sigatoka and Rakiraki. It uses 25 Fiji Meteorological Service river stations and recorded floods from 2009 to 2024, and shows water depth, flow and the buildings and roads affected\n\nIn development or planned:\n• More towns, starting with Nasinu\n• Car racing, Google sign-in and playing together\n• Directions for real trips\n• Photo reporting to councils\n• Flood planning tools: evacuation areas, safe routes, and tsunami and storm surge scenarios\n• VR headset access for premium users' },
  { id: 'market', title: 'How Virtual City makes money', only: 'investor', text: '1. Businesses on the map: resorts, shops and restaurants pay for a branded place people can visit.\n2. Trip planner: commission when visitors book hotels and tours.\n3. Land and property: landowners, developers and agents pay to show plots and buildings in 3D, before they are built.\n4. Premium access: a monthly subscription, with flood and evacuation planning as the main reason for households, schools, resorts and businesses to pay.\n5. Councils, government, NGOs and regional bodies: monthly plans for photo reports, flood maps and awareness campaigns, with paid add-ons.\n6. Sponsors and advertising: branded cars, events and racing challenges.\n7. In-game purchases: cars and extras.\n8. Schools and training: licences for classroom and group use.\n\nPrices for each: [add prices]' },
  { id: 'access', notPartner: true, title: 'Free and premium access', text: 'Standard (free):\n• Explore the core map on a phone or computer\n• Basic trip planning\n• See where flooding happens, with live river levels and official warning levels\n• Report problems to the council\n\nPremium (paid):\n• Flood planning: test different rainfall, river and tide levels, check water depth street by street, and see buildings and roads at risk\n• Evacuation planning: mark safe areas, routes and assembly points, then save and share the plan\n• Tsunami and storm surge scenarios\n• Walk around the city in a VR headset\n• The full map and early access to new places\n• Detailed trip plans and offline maps\n• No advertising\n\nPremium also works on a phone or computer, so a headset is a benefit and not a requirement. The flood simulation works today; the evacuation tools, tsunami scenarios, VR and paid access are planned.\n\nWarnings and the basic flood view stay free because they affect public safety. Simulations support planning and do not replace official warnings or evacuation orders.\n\nPremium price: [price per month]' },
  { id: 'returns', title: 'What investors get', only: 'investor', text: '• Ownership: a share of the company that matches the amount invested\n• Growth: the share is worth more if the company grows in value\n• Dividends: a part of profits, when the company makes a profit and declares one\n• Exit: the chance to sell shares to other shareholders, a new investor or a buyer of the company\n\nSeveral income sources share one map, so each new town can be sold to businesses, visitors, landowners and councils.\n\nIncome forecast for years 1 to 3: [add forecast checked by an accountant]\n\nReturns are not guaranteed. This is an early-stage business and investors could lose the money they put in.' },
  { id: 'impact', title: 'Who benefits', only: 'grant', text: '• Residents: a free way to see flood-prone areas and report problems\n• Disaster and council officers: a 3D view for planning evacuation areas and routes\n• Town councils: reports with a photo and exact location\n• Small tourism businesses: a place to be found by visitors\n• Landowners: a clearer picture of their land\n• Young people: a Fiji-made technology project they can use and help build\n\nPeople expected to benefit in the first year: [number and how it was worked out]' },
  { id: 'pwhy', title: 'Why use Virtual City for awareness', only: 'partner', text: '• People explore a place instead of reading about it, which suits schools and young people.\n• Your message sits at the real location it is about, such as a reef, river, coast or village.\n• It works on the phones people already have.\n• Content can be updated during the year without printing again.' },
  { id: 'puse', title: 'What it could look like', only: 'partner', text: 'Example: ocean literacy\n• A coast and reef area that students explore as a guided trail\n• Stops with short facts, photos and video on marine life, traditional knowledge and ocean change\n• A quiz or challenge at each stop, with a school leaderboard\n• Later, a VR reef visit for classrooms and events\n\nExample: flood safety\n• Communities explore a real past flood in their own town, using the simulation that already works, and plan where to go\n\nThe same approach can cover climate, waste, health or culture. Your team supplies or approves all facts. Apart from the flood simulation, these features would be built for the partnership and are not available yet.' },
  { id: 'plans', title: 'Monthly plan', only: 'partner', text: 'Included every month:\n• One branded awareness area on the map, hosted and maintained\n• One content update a month\n• A monthly report on visits and quiz results, with no personal details of children\n• Support by email\n\nMonthly fee: FJD [monthly fee]\nOne-off set-up fee: FJD [set-up fee]\nMinimum term: [number of months]' },
  { id: 'addons', title: 'Paid add-ons', only: 'partner', text: 'Added only when you ask, and quoted before work starts:\n• Extra location or trail: FJD [price]\n• New quiz or game challenge: FJD [price]\n• VR experience: FJD [price]\n• Extra language, such as iTaukei or Fiji Hindi: FJD [price]\n• School visit, training or event support: FJD [price]\n• Extra content updates: FJD [price]' },
  { id: 'pstart', title: 'How we would start', only: 'partner', text: '1. A live demonstration and a talk about your goals\n2. A small pilot with one location and one or two schools\n3. A review of the results together\n4. The monthly plan begins, with add-ons as needed\n\nYour organisation keeps ownership of the content it supplies.' },
  { id: 'progress', title: 'Progress so far', text: '• Working product live and playable on a phone\n• Flood simulation built on official river data and recorded floods\n• Shown to the GIS team of a national land agency, which agreed to provide a real land plot as a sample\n• Talks under way or planned with investment, tourism, land and council bodies\n\nUsers, letters of support and customers: [add numbers and names you have permission to share]' },
  { id: 'plan', notPartner: true, title: 'Work plan', text: 'Months 1 to 3: add Nasinu, sign-in and playing together, and the first property and land showcases.\n\nMonths 4 to 6: trip directions, a council photo-reporting pilot, and the first flood and evacuation planning tools, tested with disaster and council officers.\n\nMonths 7 to 12: public launch, premium access with a first VR version, first paying customers, and more of Fiji on the map.' },
  { id: 'measure', title: 'How success is measured', only: 'grant', text: '• People using Virtual City each month: [target]\n• Reports sent to councils: [target]\n• Communities covered by the flood layer: [target]\n• Local businesses shown on the map: [target]\n\nProgress will be reported to the funder every three months.' },
  { id: 'team', title: 'Team and how it runs', text: 'Isimeli Savutini Gonerogo, founder, sets direction, meets partners and approves all work. He builds with professional AI tools, which keeps costs low, and brings in helpers for photos, testing and site visits.\n\nAccounts, tax and legal work go to outside professionals. A person checks finances, contracts, security and map accuracy before anything is released.' },
  { id: 'sustain', title: 'After the grant', only: 'grant', text: 'Virtual City will keep running on income from premium access, tourism and property showcases, council subscriptions and sponsors. The public map stays free to use.' },
  { id: 'terms', title: 'Investor terms to agree', only: 'investor', text: 'Company issuing the shares: [company name and registration number]\n\n• Ordinary shares, unless agreed otherwise\n• Updates every three months and yearly accounts\n• Votes on major decisions\n• Existing shareholders get the first chance to buy shares being sold\n\nFinal terms will be set out in a shareholders’ agreement prepared by a lawyer. This proposal is a summary for discussion, not a formal share offer.' },
  { id: 'risks', notPartner: true, title: 'Risks and how they are managed', text: '• Early stage: income is not yet proven, so spending is tied to milestones.\n• Data: official land and map data depends on partnerships, so public map data is used where it is allowed.\n• Global map products: Virtual City focuses on local detail, play and council reporting.\n• Small team: outside professionals and investment widen it over time.' },
  { id: 'next', notPartner: true, title: 'Next steps', text: '1. Live demonstration of Virtual City\n2. Questions and document review\n3. Written agreement\n4. Work begins on the plan above' },
];
const DEFAULTS: Saved = {
  text: {},
  preparedFor: '[name of investor, funder or partner]',
  date: 'December 2026',
  contact: 'Isimeli Savutini Gonerogo, Founder\nEmail: gonerogoisimeli@gmail.com\nPhone: [number]',
  grantFJD: 50000,
  funds: [
    { id: 'build', area: 'Product development', pct: 45 },
    { id: 'data', area: 'Map, land and flood data', pct: 15 },
    { id: 'market', area: 'Sales and marketing', pct: 15 },
    { id: 'host', area: 'Hosting and software', pct: 10 },
    { id: 'launch', area: 'Public launch and community', pct: 10 },
    { id: 'legal', area: 'Legal, accounting and company costs', pct: 5 },
  ],
};
const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const num = (n: number) => Math.round(n).toLocaleString('en-US');
const pc = (n: number) => `${Math.round(n * 100) / 100}%`;
const gaps = (t: string) => (t.match(/\[[^\]\n]+\]/g) ?? []).length;

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

export default function Proposal({ toast }: { toast: (m: string) => void }) {
  const [version, setVersion] = useState<Version>(() => {
    const v = localStorage.getItem('bp_proposal_version');
    return v === 'grant' || v === 'partner' ? v : 'investor';
  });
  const [d, setD] = useState<Saved>(() => ({ ...DEFAULTS, ...load('bp_proposal', DEFAULTS) }));
  useEffect(() => save('bp_proposal', d), [d]);
  useEffect(() => save('bp_proposal_version', version), [version]);
  const investor = version === 'investor';
  const partner = version === 'partner';
  const patch = (p: Partial<Saved>) => setD((x) => ({ ...x, ...p }));
  const textOf = (s: Section) => d.text[s.id] ?? s.text;

  // The offer always follows the Shares page.
  const setup = { ...DEFAULT_SETUP, ...load('bp_share_setup', DEFAULT_SETUP) };
  const sale = 100 - setup.founderPct;
  const ask = investor ? `USD ${num(setup.raiseUSD)}` : `FJD ${num(d.grantFJD)}`;
  const total = investor ? setup.raiseUSD : d.grantFJD;
  const cur = investor ? 'USD' : 'FJD';
  const offer = investor
    ? `• Raising: ${ask}\n• Shares offered: ${pc(sale)} of the company\n• Founder keeps: ${pc(setup.founderPct)}\n• Company value at this price: ${sale > 0 ? `USD ${num(setup.raiseUSD / (sale / 100))}` : 'not set'}\n• Each 1% costs: ${sale > 0 ? `USD ${num(setup.raiseUSD / sale)}` : 'not set'}\n\nEach investor chooses how much to put in and receives a matching share.`
    : `• Amount requested: ${ask}\n• Period: 12 months\n• No shares are given in return for a grant.`;
  const pctTotal = d.funds.reduce((t, f) => t + (Number(f.pct) || 0), 0);
  const fundsText = d.funds.map((f) => `• ${f.area}: ${pc(f.pct)} (${cur} ${num((total * f.pct) / 100)})`).join('\n');

  const sections = SECTIONS.filter((s) => (s.only ? s.only === version : !(partner && s.notPartner)));
  const at = sections.findIndex((s) => s.id === 'team');
  const doc = [
    ...sections.slice(0, at).map((s) => ({ id: s.id, title: s.title, text: textOf(s), section: s as Section | null })),
    ...(partner ? [] : [
    { id: 'offer', title: investor ? 'The offer' : 'Funding requested', text: offer, section: null },
    { id: 'funds', title: 'How the money will be used', text: fundsText, section: null },
    ]),
    ...sections.slice(at).map((s) => ({ id: s.id, title: s.title, text: textOf(s), section: s as Section | null })),
  ];
  const heading = VERSIONS[version].heading;
  const open = [{ title: 'Prepared for', text: d.preparedFor }, ...doc, { title: 'Contact', text: d.contact }].filter((s) => gaps(s.text) > 0);
  const blanks = open.reduce((t, s) => t + gaps(s.text), 0);
  const full = `Virtual City\n${heading}\n\nPrepared for: ${d.preparedFor}\nDate: ${d.date}\n\n${doc.map((s, i) => `${i + 1}. ${s.title}\n${s.text}`).join('\n\n')}\n\nContact\n${d.contact}\n`;

  const body = 'text-[15px] leading-relaxed text-slate-700 dark:text-slate-300';
  const btn = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium';

  return (
    <>
      <div className="no-print space-y-5 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1" role="group" aria-label="Proposal version">
            {(Object.keys(VERSIONS) as Version[]).map((v) => (
              <button key={v} onClick={() => setVersion(v)} aria-pressed={version === v}
                className={`px-3 py-1.5 rounded-md text-sm font-medium ${version === v ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>
                {VERSIONS[v].tab}
              </button>
            ))}
          </div>
          <button onClick={() => window.print()} className={`${btn} bg-indigo-600 hover:bg-indigo-700 text-white`}><i className="ph ph-file-pdf text-base" /> Save as PDF</button>
          <button onClick={() => copyText(full).then(() => toast('Proposal copied'))} className={`${btn} border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200`}><i className="ph ph-copy text-base" /> Copy all</button>
        </div>

        <div className={`rounded-2xl p-4 text-sm leading-relaxed ${blanks ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-200' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-900 dark:text-emerald-200'}`} role="status">
          {blanks ? <><strong>{blanks} {blanks === 1 ? 'blank' : 'blanks'} to fill before sending:</strong> {open.map((s) => s.title).join(', ')}. Look for the text in [square brackets].</> : <strong>All blanks are filled. Read it through once before sending.</strong>}
          {investor && <p className="mt-1">Set up the company before offering these shares; a sole trader cannot issue them.</p>}
        </div>

        <article className={`${card} p-5 sm:p-8`}>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">Virtual City</p>
          <p className="text-lg text-slate-600 dark:text-slate-300">{heading}</p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Prepared for</p><Edit label="Prepared for" value={d.preparedFor} onChange={(v) => patch({ preparedFor: v })} className={body} /></div>
            <div><p className="text-xs font-medium text-slate-500 dark:text-slate-400">Date</p><Edit label="Date" value={d.date} onChange={(v) => patch({ date: v })} className={body} /></div>
          </div>
          {doc.map((s, i) => (
            <section key={s.id} className="mt-8">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{i + 1}. {s.title}</h3>
                <button onClick={() => copyText(s.text).then(() => toast(`${s.title} copied`))} aria-label={`Copy ${s.title}`} title="Copy this section" className="p-2 rounded-lg text-slate-400 hover:text-indigo-600"><i className="ph ph-copy text-base" /></button>
              </div>
              {s.section && <Edit label={s.title} value={s.text} onChange={(v) => patch({ text: { ...d.text, [s.id]: v } })} className={body} />}
              {s.id === 'offer' && (
                <>
                  <p className={`${body} whitespace-pre-line mt-1`}>{offer}</p>
                  {investor ? <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">These figures come from the Shares page. Change them there.</p> : (
                    <label className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">Amount requested (FJD)
                      <input type="number" min={0} step={1000} value={d.grantFJD || ''} onChange={(e) => patch({ grantFJD: Math.max(0, Number(e.target.value) || 0) })} className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-white" />
                    </label>
                  )}
                </>
              )}
              {s.id === 'funds' && (
                <div className="mt-2">
                  {d.funds.map((f) => (
                    <div key={f.id} className="flex items-center gap-3 py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span className={`${body} flex-1 min-w-0`}>{f.area}</span>
                      <span className="flex items-center gap-1 text-sm text-slate-500"><input type="number" min={0} max={100} aria-label={`${f.area} percent`} value={f.pct || ''} onChange={(e) => patch({ funds: d.funds.map((x) => (x.id === f.id ? { ...x, pct: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } : x)) })} className="w-16 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 text-right text-slate-900 dark:text-white" />%</span>
                      <span className="w-24 text-right text-sm tabular-nums text-slate-700 dark:text-slate-200">{cur} {num((total * f.pct) / 100)}</span>
                    </div>
                  ))}
                  <p className={`mt-2 text-sm font-medium ${Math.abs(pctTotal - 100) < 0.01 ? 'text-slate-500 dark:text-slate-400' : 'text-rose-600 dark:text-rose-400'}`}>Total {pc(pctTotal)}{Math.abs(pctTotal - 100) < 0.01 ? '. Suggested split; adjust to your real plan.' : '. It must add up to 100%.'}</p>
                </div>
              )}
            </section>
          ))}
          <section className="mt-8">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Contact</h3>
            <Edit label="Contact" value={d.contact} onChange={(v) => patch({ contact: v })} className={body} />
          </section>
        </article>
      </div>

      {/* Clean copy used for the PDF */}
      <article className="print-only text-[11pt] leading-relaxed text-black">
        <h1 className="text-[24pt] font-bold leading-tight">Virtual City</h1>
        <p className="text-[15pt]">{heading}</p>
        <p className="mt-3">Prepared for: {d.preparedFor}<br />Date: {d.date}</p>
        {doc.map((s, i) => (
          <section key={s.id} className="mt-5">
            <h2 className="text-[13pt] font-bold" style={{ breakAfter: 'avoid' }}>{i + 1}. {s.title}</h2>
            {s.text.split('\n').map((l, k) => (l.trim() ? <p key={k} className={/^(•|\d+\.)/.test(l) ? 'pl-4 -indent-4 ml-1' : ''}>{l}</p> : <p key={k} className="h-2" />))}
          </section>
        ))}
        <section className="mt-5" style={{ breakInside: 'avoid' }}>
          <h2 className="text-[13pt] font-bold">Contact</h2>
          <p className="whitespace-pre-line">{d.contact}</p>
        </section>
      </article>
    </>
  );
}
