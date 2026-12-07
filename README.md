# Floorline Ledger

An independent Indian commercial real estate workspace built with React, Vite, and Supabase. Fictional examples span Bengaluru, Mumbai, Hyderabad, Delhi NCR, Pune, and Chennai.

- **Overview** shows tracked area, available space, gross deal value, and stage-weighted deal value. City filters apply across the workspace.
- **Properties and deal pipeline** track inventory by micro-market, shortlist space by area and rent budget, and move deals using drag-and-drop or a stage selector.
- **Leasing** links leases to properties and occupiers flags upcoming expiries, and calculates monthly rent with CAM, deposit, and year-two rent after escalation.
- **Relationships and assignments** connect counterparties with mandates and follow-up work.
- **Underwriting** previews collected rent, NOI, and unlevered cap rate as inputs change, with a price and vacancy sensitivity table.
- **Search and export** provide cross-workspace search with Ctrl or Command + K and CSV export for filtered records.

## Run locally

Use Node.js 20.19+ or 22.12+. Run `npm ci` and `npm run dev`, then open http://127.0.0.1:4317. Demo mode works without credentials and stores edits in the current browser.

## Private Supabase workspace

1. In your personal Supabase project, run [supabase/schema.sql](supabase/schema.sql) for a new project. If the first Floorline schema was already applied, use [supabase/upgrade-workflows.sql](supabase/upgrade-workflows.sql) once instead.
2. Copy `.env.example` to `.env.local`. Set the Supabase project URL and publishable key, then restart Vite.
3. Set the Supabase Auth Site URL and allowed redirect URLs to the local preview or deployment that will receive sign-in confirmations.
4. Open Workspace access and create an app account. Confirm the account by email if your Supabase configuration requires it. Private workspaces start empty.

Supabase Auth and PostgREST provide the backend. PostgreSQL row-level security scopes access to the authenticated owner. The UI keeps the fictional browser demo separate from private records.

## Verification

- `npm test` runs the calculations, stage weighting, matching, and validation checks.
- `npm run test:e2e` runs the demo workflows in an isolated local Chrome profile on port 4318. A current desktop Chrome installation is required.
- `npm run build` generates the static production bundle in `dist`.

Mumbai hero photograph by [Zoshua Colah on Unsplash](https://unsplash.com/photos/4uLfrQ_B26E). Background reading includes [JLL India Office Market Dynamics](https://www.jll.com/en-in/insights/market-dynamics/india-office) and [CBRE India Office Figures Q4 2025](https://www.cbre.co.in/insights/figures/india-office-figures-q4-2025). The displayed inventory and prices are fictional.
