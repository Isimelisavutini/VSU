# VSU — Virtual City business office

A small React app to run the business side of Virtual City:

| Page | What it does |
|---|---|
| Dashboard | Yearly costs, 12-month revenue and profit, cash low point, raise progress, upcoming company deadlines |
| Expenses | Every cost, grouped into budget areas (AI tools, hosting & data, legal & company…), monthly / annual / one-off |
| Revenue | Revenue streams with price, customers and ramp-up, plus a 12-month forecast |
| CRM | Customers and partners on a pipeline board (To contact → Won) |
| Business plan | Investor-style plan with numbers pulled from the other pages; prints to PDF |
| Investors | Share structure (founder 70%, 30% for sale by default), price per share, valuation, investor list with allotment steps |
| ROC checklist | Fiji Registrar of Companies items under the Companies Act 2015: set-up, selling shares, yearly deadlines (APRF, solvency resolution, AGM, proforma statements) |
| Settings | Company dates, currency and FJD/USD rate, backup and restore |

Starting figures are prices checked in December 2026 (USD, before tax). Amounts marked 0 still need a price.
The ROC checklist is a working aid, not legal advice; confirm with the Registrar or an accountant.

## Run it

```bash
npm install
npm run dev
```

## Saving data

Without any setup, data is saved in the browser (use **Settings → Download backup**).
**Do not put investor or contact data in this repository.**

To save online with Google sign-in, using the existing Supabase project:

1. Run `supabase/migrations/20261221_vsu_state.sql` in the Supabase SQL editor. It only adds the `vsu_state` table, with row-level security so each user sees only their own data.
2. In Supabase → Authentication → Providers, turn on Google (needs a Google OAuth client ID and secret), and add the VSU site URL to the redirect URLs.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel (or `.env.local`).

## Deploy

Vercel or Cloudflare Pages: build command `npm run build`, output folder `dist`.
