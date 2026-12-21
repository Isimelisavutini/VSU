export type Currency = 'USD' | 'FJD';
export type Billing = 'monthly' | 'annual' | 'one-off';

export interface Expense {
  id: string;
  name: string;
  category: string;
  amount: number;
  currency: Currency;
  billing: Billing;
  start: string; // YYYY-MM
  status: 'active' | 'planned' | 'cancelled';
  notes: string;
}

export interface RevenueStream {
  id: string;
  name: string;
  segment: string;
  price: number;
  currency: Currency;
  billing: Billing;
  customers: number; // customers reached at full ramp
  start: string; // YYYY-MM
  rampMonths: number;
  notes: string;
}

export const STAGES = ['To contact', 'Contacted', 'Demo done', 'Proposal sent', 'Won', 'Lost'] as const;
export type Stage = (typeof STAGES)[number];

export interface Contact {
  id: string;
  organisation: string;
  person: string;
  segment: string;
  stage: Stage;
  value: number;
  currency: Currency;
  nextStep: string;
  nextDate: string; // YYYY-MM-DD
  notes: string;
}

export interface Investor {
  id: string;
  name: string;
  shares: number;
  amount: number;
  currency: Currency;
  status: 'Lead' | 'Committed' | 'Paid' | 'Allotted';
  resident: 'Fiji resident' | 'Non-resident';
  allottedOn: string;
  certificateIssued: boolean;
  registerUpdated: boolean;
  rocNotified: boolean;
  notes: string;
}

export type ComplianceRule = 'aprf' | 'solvency' | 'annualReport' | 'agm';

export interface ComplianceItem {
  id: string;
  group: 'Set up the company' | 'Selling shares' | 'Every year' | 'When things change';
  title: string;
  detail: string;
  reference: string;
  rule?: ComplianceRule;
  due: string; // YYYY-MM-DD, used when there is no rule
  status: 'To do' | 'Done' | 'Not needed';
}

export interface PlanSection {
  id: string;
  title: string;
  prompt: string;
  body: string;
}

export interface Settings {
  companyName: string;
  baseCurrency: Currency;
  fjdPerUsd: number; // 0 = not set
  forecastStart: string; // YYYY-MM
  registeredOn: string; // YYYY-MM-DD
  financialYearEnd: string; // MM-DD
  totalShares: number;
  founderName: string;
  founderShares: number;
  targetRaise: number;
}

export interface VsuState {
  version: 1;
  settings: Settings;
  expenses: Expense[];
  streams: RevenueStream[];
  contacts: Contact[];
  investors: Investor[];
  compliance: ComplianceItem[];
  plan: PlanSection[];
}
