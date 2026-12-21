export type Billing = 'monthly' | 'annual';
export type Currency = 'USD' | 'FJD' | 'AUD';
export type Rates = Record<Currency, number>;

export interface Expense {
  id: string;
  name: string;
  category: string;
  priceUSD: number;
  billing: Billing;
}

export interface Plan {
  exec: string;
  services: string;
  market: string;
  revenue: string;
  action: string;
}

export const DEFAULT_EXPENSES: Expense[] = [
  { id: '1', name: 'Claude Max', category: 'AI & Coding', priceUSD: 100, billing: 'monthly' },
  { id: '2', name: 'Codex', category: 'AI & Coding', priceUSD: 100, billing: 'monthly' },
  { id: '3', name: 'Gemini Pro', category: 'AI & Coding', priceUSD: 40, billing: 'monthly' },
  { id: '4', name: 'Figma', category: 'Design', priceUSD: 16, billing: 'monthly' },
  { id: '5', name: 'Vercel', category: 'Hosting/Cloud', priceUSD: 30, billing: 'monthly' },
  { id: '6', name: 'Docker Hub', category: 'Hosting/Cloud', priceUSD: 20, billing: 'monthly' },
  { id: '7', name: 'MacBook M5 Pro Max (Laptop)', category: 'Equipment & Hardware', priceUSD: 4500, billing: 'annual' },
  { id: '8', name: 'Cameras & Full Kit (Virtual City)', category: 'Equipment & Hardware', priceUSD: 6000, billing: 'annual' },
];

export const CATEGORIES = ['AI & Coding', 'Design', 'Hosting/Cloud', 'Equipment & Hardware', 'Marketing', 'Operations', 'Other'];

export const CAT_COLORS: Record<string, string> = {
  'AI & Coding': '#6366f1',
  Design: '#ec4899',
  'Hosting/Cloud': '#0ea5e9',
  'Equipment & Hardware': '#14b8a6',
  Marketing: '#f59e0b',
  Operations: '#10b981',
  Other: '#64748b',
};

export const QUICK_ADDS: { label: string; name: string; category: string; priceUSD: number; billing: Billing }[] = [
  { label: '+ Domain ($15/yr)', name: 'Domain Name', category: 'Hosting/Cloud', priceUSD: 15, billing: 'annual' },
  { label: '+ API Buffer ($25/mo)', name: 'API Usage Buffer', category: 'AI & Coding', priceUSD: 25, billing: 'monthly' },
  { label: '+ Accounting ($50/mo)', name: 'Legal / Accounting', category: 'Operations', priceUSD: 50, billing: 'monthly' },
  { label: '+ Ads ($100/mo)', name: 'Marketing & Ads', category: 'Marketing', priceUSD: 100, billing: 'monthly' },
  { label: '+ MacBook M5 Pro Max ($4,500/yr)', name: 'MacBook M5 Pro Max', category: 'Equipment & Hardware', priceUSD: 4500, billing: 'annual' },
  { label: '+ Camera Kit ($6,000/yr)', name: 'Cameras & Full Kit (Virtual City)', category: 'Equipment & Hardware', priceUSD: 6000, billing: 'annual' },
];

export const DEFAULT_RATES: Rates = { USD: 1, FJD: 2.25, AUD: 1.52 };

export const DEFAULT_PLAN: Plan = {
  exec: 'An agile, AI-accelerated digital studio leveraging top-tier coding, design, and cloud infrastructure to deliver high-impact web apps, automation, and UI/UX solutions at a fraction of traditional agency overhead.',
  services: '• Custom Web App & MVP Development\n• AI Workflow & Automation Consulting\n• UI/UX Design Systems in Figma\n• Hosting, Deployment & Maintenance Retainers',
  market: 'Startups, founders, and SMBs looking for rapid prototyping, reliable full-stack delivery, and modern product design without hiring a full-time engineering team.',
  revenue: '• Fixed-Price MVP Builds ($2,500 - $8,000)\n• Monthly Design/Dev Retainers ($1,000 - $3,000/mo)\n• Hosting & Support Care Plans ($150 - $500/mo)',
  action:
    'Days 1–30 (Foundation): Finalize offer packaging, set up portfolio site on Vercel, create case studies in Figma, and streamline AI coding workflows.\n\nDays 31–60 (Acquisition): Reach out to 50 warm leads/founders, publish 3 build-in-public demos, and close first 2 anchor clients to surpass the $286/mo baseline.\n\nDays 61–90 (Scale): Convert initial builds into monthly retainers, automate onboarding, and reinvest profits into targeted marketing.',
};

export const PLAN_SECTIONS: { key: keyof Plan; title: string; icon: string; tone: string; rows: number; wide?: boolean }[] = [
  { key: 'exec', title: 'Executive Summary', icon: 'ph-compass', tone: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400', rows: 5 },
  { key: 'services', title: 'Services & Products', icon: 'ph-package', tone: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400', rows: 5 },
  { key: 'market', title: 'Target Market', icon: 'ph-users-three', tone: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400', rows: 5 },
  { key: 'revenue', title: 'Revenue Model & Pricing', icon: 'ph-currency-circle-dollar', tone: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400', rows: 5 },
  { key: 'action', title: '90-Day Action Plan', icon: 'ph-rocket-launch', tone: 'bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400', rows: 6, wide: true },
];

/* ---------- maths & formatting ---------- */
export const monthlyEquivUSD = (e: Expense) => {
  const v = Number(e.priceUSD) || 0;
  return e.billing === 'annual' ? v / 12 : v;
};

export function totals(expenses: Expense[]) {
  let monthlyUSD = 0;
  const catMap: Record<string, number> = {};
  for (const e of expenses) {
    const m = monthlyEquivUSD(e);
    monthlyUSD += m;
    catMap[e.category] = (catMap[e.category] || 0) + m;
  }
  const cats = Object.entries(catMap)
    .map(([category, value]) => ({ category, value }))
    .sort((a, b) => b.value - a.value);
  return { monthlyUSD, annualUSD: monthlyUSD * 12, cats };
}

export const symbol = (c: Currency) => (c === 'FJD' ? 'FJ$' : c === 'AUD' ? 'A$' : '$');
const num = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Format an amount already in the chosen currency. */
export const money = (amount: number, c: Currency) => `${symbol(c)}${num(amount)}`;
/** Convert a USD amount to the chosen currency and format it. */
export const usd = (amountUSD: number, c: Currency, rates: Rates, withCode = false) =>
  `${money(amountUSD * (rates[c] || 1), c)}${withCode ? ` ${c}` : ''}`;

/* ---------- local storage ---------- */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}
