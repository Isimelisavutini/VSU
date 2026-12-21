import type { VsuState } from './types';

const thisMonth = () => new Date().toISOString().slice(0, 7);
let n = 0;
const id = (p: string) => `${p}-${++n}`;

// Starting figures checked in December 2026. Prices are USD and exclude tax; edit freely.
export function seedState(): VsuState {
  const start = thisMonth();
  return {
    version: 1,
    settings: {
      companyName: 'Virtual City',
      baseCurrency: 'USD',
      fjdPerUsd: 0,
      forecastStart: start,
      registeredOn: '',
      financialYearEnd: '12-31',
      totalShares: 1_000_000,
      founderName: 'Founder',
      founderShares: 700_000,
      targetRaise: 0,
    },
    expenses: [
      { id: id('e'), name: 'Claude Max (5x)', category: 'AI tools', amount: 100, currency: 'USD', billing: 'monthly', start, status: 'active', notes: 'Paying now. Monthly billing only, no annual plan.' },
      { id: id('e'), name: 'ChatGPT Pro $100 tier (Codex)', category: 'AI tools', amount: 100, currency: 'USD', billing: 'monthly', start, status: 'active', notes: 'Paying now, for Codex. 5x Codex usage of Plus.' },
      { id: id('e'), name: 'Google AI Pro (Gemini)', category: 'AI tools', amount: 199.99, currency: 'USD', billing: 'annual', start, status: 'active', notes: 'Paying now. Annual plan; change to monthly if billed monthly.' },
      { id: id('e'), name: 'Figma (Full seat)', category: 'Design tools', amount: 16, currency: 'USD', billing: 'monthly', start, status: 'active', notes: 'Paying now. Design tool.' },
      { id: id('e'), name: 'GitHub Free', category: 'Hosting & data', amount: 0, currency: 'USD', billing: 'monthly', start, status: 'active', notes: 'Private repos get $12/month of Actions included. Keep iOS (macOS) builds to main and iOS branches.' },
      { id: id('e'), name: 'Vercel Pro (or Cloudflare Workers Paid $5)', category: 'Hosting & data', amount: 20, currency: 'USD', billing: 'monthly', start, status: 'planned', notes: 'Needed once Virtual City earns money; Hobby is non-commercial. Pro includes 1 TB transfer.' },
      { id: id('e'), name: 'Supabase Pro', category: 'Hosting & data', amount: 25, currency: 'USD', billing: 'monthly', start, status: 'planned', notes: 'Per organisation; includes $10 compute credit. Projects do not pause.' },
      { id: id('e'), name: 'Domain name', category: 'Hosting & data', amount: 0, currency: 'USD', billing: 'annual', start, status: 'planned', notes: 'Price to confirm.' },
      { id: id('e'), name: 'Company registration (ROC)', category: 'Legal & company', amount: 0, currency: 'FJD', billing: 'one-off', start, status: 'planned', notes: 'Fee to confirm with Registrar of Companies.' },
      { id: id('e'), name: 'Annual prescribed registration fee (APRF)', category: 'Legal & company', amount: 0, currency: 'FJD', billing: 'annual', start, status: 'planned', notes: 'Depends on company type and turnover.' },
      { id: id('e'), name: 'Accountant / company secretary', category: 'Legal & company', amount: 0, currency: 'FJD', billing: 'annual', start, status: 'planned', notes: '' },
      { id: id('e'), name: 'Apple Developer Program', category: 'Hosting & data', amount: 0, currency: 'USD', billing: 'annual', start, status: 'planned', notes: 'For the iOS app. Price to confirm.' },
      { id: id('e'), name: 'Travel & pitch meetings', category: 'Business development', amount: 0, currency: 'FJD', billing: 'monthly', start, status: 'planned', notes: '' },
      { id: id('e'), name: 'Public launch & marketing', category: 'Marketing', amount: 0, currency: 'FJD', billing: 'one-off', start, status: 'planned', notes: '' },
      { id: id('e'), name: 'Phone / test devices', category: 'Hardware', amount: 0, currency: 'FJD', billing: 'one-off', start, status: 'planned', notes: '' },
    ],
    streams: [
      { id: id('r'), name: 'Featured properties (real estate tours)', segment: 'Real estate', price: 0, currency: 'FJD', billing: 'annual', customers: 0, start, rampMonths: 6, notes: 'e.g. FHL Tower showcase.' },
      { id: id('r'), name: 'Land & GIS mapping services', segment: 'Land', price: 0, currency: 'FJD', billing: 'annual', customers: 0, start, rampMonths: 6, notes: 'Land plots, lease areas.' },
      { id: id('r'), name: 'Council civic reporting (potholes, flooding)', segment: 'Councils', price: 0, currency: 'FJD', billing: 'annual', customers: 0, start, rampMonths: 6, notes: '' },
      { id: id('r'), name: 'Tourism & resort listings', segment: 'Tourism', price: 0, currency: 'FJD', billing: 'annual', customers: 0, start, rampMonths: 6, notes: '' },
      { id: id('r'), name: 'Games & public app (racing, multiplayer)', segment: 'Public', price: 0, currency: 'FJD', billing: 'monthly', customers: 0, start, rampMonths: 12, notes: 'Subscriptions or in-app purchases.' },
    ],
    contacts: [
      { id: id('c'), organisation: 'Fijian Holdings Ltd', person: '', segment: 'Real estate', stage: 'To contact', value: 0, currency: 'FJD', nextStep: 'Pitch featured-property package', nextDate: '', notes: 'FHL Tower as showcase.' },
      { id: id('c'), organisation: 'TLTB', person: '', segment: 'Land', stage: 'Demo done', value: 0, currency: 'FJD', nextStep: 'Receive sample land plot; design plan', nextDate: '', notes: 'GIS team happy with demo.' },
      { id: id('c'), organisation: 'Ministry of Lands & Mineral Resources', person: '', segment: 'Land', stage: 'To contact', value: 0, currency: 'FJD', nextStep: 'Short meeting on data partnership', nextDate: '', notes: '' },
      { id: id('c'), organisation: 'TLFC (Ministry of iTaukei Affairs)', person: '', segment: 'Land', stage: 'Contacted', value: 0, currency: 'FJD', nextStep: 'Rebook visit with chairman', nextDate: '', notes: '' },
      { id: id('c'), organisation: 'Nasinu Town Council', person: '', segment: 'Councils', stage: 'To contact', value: 0, currency: 'FJD', nextStep: 'Pitch civic reporting', nextDate: '', notes: '' },
      { id: id('c'), organisation: 'Ministry of Tourism', person: '', segment: 'Tourism', stage: 'To contact', value: 0, currency: 'FJD', nextStep: 'Pitch resort listings', nextDate: '', notes: '' },
      { id: id('c'), organisation: 'YES program', person: '', segment: 'Funding', stage: 'To contact', value: 0, currency: 'FJD', nextStep: 'Prepare pitch', nextDate: '', notes: 'Angles: tourism, councils, land, games.' },
    ],
    investors: [],
    compliance: [
      // Set up
      { id: id('k'), group: 'Set up the company', title: 'Register the company with the Registrar of Companies', detail: 'Register online through the Digital Fiji / ROC portal as a private company.', reference: 'Companies Act 2015, s20–21', due: '', status: 'To do' },
      { id: id('k'), group: 'Set up the company', title: 'At least one director ordinarily resident in Fiji', detail: 'Record each director’s consent to act.', reference: 's91, s98', due: '', status: 'To do' },
      { id: id('k'), group: 'Set up the company', title: 'Appoint a company secretary', detail: 'A sole director cannot also be the secretary.', reference: 's92, s96', due: '', status: 'To do' },
      { id: id('k'), group: 'Set up the company', title: 'Registered office with a physical address', detail: '', reference: 's50', due: '', status: 'To do' },
      { id: id('k'), group: 'Set up the company', title: 'Display the certificate of registration', detail: '', reference: 's38', due: '', status: 'To do' },
      { id: id('k'), group: 'Set up the company', title: 'Set up the company registers', detail: 'Register of Members, and register of option holders if you give options.', reference: 's81–83', due: '', status: 'To do' },
      { id: id('k'), group: 'Set up the company', title: 'Tax registration (TIN, VAT if required) with FRCS', detail: 'Not an ROC item, but needed to trade.', reference: 'FRCS', due: '', status: 'To do' },
      // Shares
      { id: id('k'), group: 'Selling shares', title: 'Directors’ resolution to issue shares', detail: 'Record price per share, number of shares and who receives them.', reference: 'Constitution / board minutes', due: '', status: 'To do' },
      { id: id('k'), group: 'Selling shares', title: 'Issue share certificates', detail: 'Bearer shares are not allowed.', reference: 's195', due: '', status: 'To do' },
      { id: id('k'), group: 'Selling shares', title: 'Update the Register of Members', detail: 'Name, address, shares held, date entered.', reference: 's82', due: '', status: 'To do' },
      { id: id('k'), group: 'Selling shares', title: 'Notify the Registrar of the change to members and share structure', detail: 'Lodge the prescribed form. Confirm the deadline with the ROC.', reference: 's89, s90', due: '', status: 'To do' },
      { id: id('k'), group: 'Selling shares', title: 'Share transfers: use a proper instrument of transfer', detail: 'For later sales between shareholders.', reference: 's242; Regulations 2015 reg 10', due: '', status: 'To do' },
      { id: id('k'), group: 'Selling shares', title: 'Non-resident investors: Investment Fiji and Reserve Bank exchange control', detail: 'RBF Form 1.2 asks for the signed transfer documents, a Capital Gains Tax certificate and, above $1m, a valuation.', reference: 'Exchange Control Act', due: '', status: 'Not needed' },
      // Annual
      { id: id('k'), group: 'Every year', title: 'Pay the annual prescribed registration fee (APRF)', detail: 'Within 28 days after the anniversary of registration. Amount depends on type and turnover.', reference: 's24', rule: 'aprf', due: '', status: 'To do' },
      { id: id('k'), group: 'Every year', title: 'Directors pass the solvency resolution', detail: 'Within 2 months after year end, unless an annual report or proforma statements were lodged.', reference: 'Companies Act 2015', rule: 'solvency', due: '', status: 'To do' },
      { id: id('k'), group: 'Every year', title: 'Lodge proforma financial statements (if required)', detail: 'Medium private companies, or small ones controlled by a non-resident. Due 4 months after year end.', reference: 'Part 32, s389', rule: 'annualReport', due: '', status: 'Not needed' },
      { id: id('k'), group: 'Every year', title: 'Hold the AGM', detail: 'Each calendar year, within 6 months after year end. Single-member companies are exempt.', reference: 's169–171', rule: 'agm', due: '', status: 'To do' },
      // Changes
      { id: id('k'), group: 'When things change', title: 'Notify director / secretary changes', detail: '', reference: 's129', due: '', status: 'Not needed' },
      { id: id('k'), group: 'When things change', title: 'Notify change of registered office or place of business', detail: 'Place of business: within 14 days.', reference: 's50, s51', due: '', status: 'Not needed' },
    ],
    plan: [
      { id: 'problem', title: 'The problem', prompt: 'What is hard today for landowners, councils, property owners and tourists in Fiji?', body: '' },
      { id: 'solution', title: 'The solution', prompt: 'Virtual City: a 3D, phone-first map of Fiji. What does it do for each customer?', body: '' },
      { id: 'market', title: 'The market', prompt: 'Who pays? Real estate, land, councils, tourism, the public. How many of each in Fiji?', body: '' },
      { id: 'model', title: 'How we make money', prompt: 'Summarised from the Revenue page. Add anything not captured there.', body: '' },
      { id: 'traction', title: 'Traction', prompt: 'Demos, meetings and partners so far. The CRM page shows the pipeline.', body: '' },
      { id: 'team', title: 'The team', prompt: 'Who is building it, and the AI tools that let a small team move fast.', body: '' },
      { id: 'roadmap', title: 'Roadmap', prompt: 'Now (pitching), paid pilots, public rollout. What ships in each stage?', body: '' },
      { id: 'funds', title: 'Use of funds', prompt: 'Summarised from the Expenses page. What will the raise pay for, and for how long?', body: '' },
      { id: 'risks', title: 'Risks', prompt: 'Data access, competition, hosting costs as usage grows, and how you handle them.', body: '' },
    ],
  };
}
