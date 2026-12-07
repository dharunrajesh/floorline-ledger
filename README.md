# Floorline Ledger

[Live portfolio on GitHub Pages](https://dharunrajesh.github.io/floorline-ledger/)

An independent Indian commercial real estate workspace built with React, Vite, and Supabase. Fictional examples span Bengaluru, Mumbai, Hyderabad, Delhi NCR, Pune, and Chennai.

- **Overview** shows tracked area, available space, gross deal value, and stage-weighted deal value. City filters apply across the workspace.
- **Properties and deal pipeline** track inventory by micro-market, shortlist space by area and rent budget, and move deals using drag-and-drop or a stage selector.
- **Leasing** links leases to properties and occupiers, flags upcoming expiries, and calculates monthly rent with CAM, deposit, and year-two rent after escalation.
- **Relationships and assignments** connect counterparties with mandates and follow-up work.
- **Underwriting** previews collected rent, NOI, and unlevered cap rate as inputs change, with a price and vacancy sensitivity table.
- **Search and export** provide cross-workspace search with Ctrl or Command + K and CSV export for filtered records.

## Run locally

Use Node.js 20.19+ or 22.12+. Run `npm ci` and `npm run dev`, then open http://127.0.0.1:4317. The full workspace opens immediately. Edits stay in the current browser and can also be submitted to the site owner when Supabase is configured.

## Optional public Supabase dataset

1. In your Supabase project, run [supabase/public-demo.sql](supabase/public-demo.sql) in the SQL Editor. It publishes the fictional sample dataset through a dedicated read-only table.
2. Copy `.env.example` to `.env.local`, set the project URL and publishable key, and restart Vite.

The app uses bundled fictional records when the public endpoint is unavailable. Visitors can edit their own browser copy. The public frontend reads only the snapshot table. Existing private records in `floorline_records` retain their original owner-only access.

## Store visitor changes in Supabase

Run [supabase/visitor-changes.sql](supabase/visitor-changes.sql) in your Supabase SQL Editor. The configured frontend sends a submission on each save, stage change, or local deletion. A deletion is saved as an event. It leaves earlier submissions available in the dashboard.

Visitors can submit changes without an account. They have no direct access to the submissions table. Use the Project Dashboard Table Editor to view and edit the rows in `floorline_visitor_changes`. Each browser keeps its own working copy, keyed with a generated visitor ID for grouping submissions. Failed deliveries stay in the browser queue for retry. Repeated delivery of the same submission ID creates one row.

## Deploy the public site

Run `npm ci` and `npm run build`, then serve the `dist` directory on a static host. Set the two Vite environment variables in the host build settings if using the public Supabase dataset. The app uses hash-based navigation, so each workspace view can be shared as a direct link.

For GitHub Pages, select **GitHub Actions** as the publishing source and add the two Vite settings as repository variables. The included workflow runs tests and publishes the production build on pushes to main.

## Verification

- `npm test` runs the calculations, stage weighting, matching, and validation checks.
- `npm run test:e2e` runs the demo workflows in an isolated local Chrome profile on port 4318. A current desktop Chrome installation is required.
- `npm run build` generates the static production bundle in `dist`.

Mumbai hero photograph by [Zoshua Colah on Unsplash](https://unsplash.com/photos/4uLfrQ_B26E). Background reading includes [JLL India Office Market Dynamics](https://www.jll.com/en-in/insights/market-dynamics/india-office) and [CBRE India Office Figures Q4 2025](https://www.cbre.co.in/insights/figures/india-office-figures-q4-2025). The displayed inventory and prices are fictional.
