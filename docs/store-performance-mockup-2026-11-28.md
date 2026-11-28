# Store Performance mockup implementation — 28 November 2026

## Release and scope

The existing owner dashboard was refined to follow the supplied black/purple retail mockup. No new app, Firebase replacement, charting dependency, paid service, schema migration or transaction system was introduced. The opening selection remains **six completed calendar months**, as the owner explicitly requested during implementation. Test screenshots use synthetic fixtures; production renders only existing loaded records. The reference image's example amounts are not production defaults.

## Verified deployment

Published to https://uncle-apple-store.web.app/ by promoting the tested `performance-mockup` channel on the same Firebase Hosting site. Eight checked live assets match source, including unchanged worker assets. A post-release comparison confirmed all original document paths and field values unchanged; active deployed rules also match the saved baseline. No production document/user writes, schema, billing, public-storefront or permission changes.

## Inspected files and data paths

- Owner HTML/sections: `public/admin/index.html`; authentication, Firestore initialization, loading and transaction wiring: `public/admin/app.js`.
- Store Performance and custom SVG chart: `public/admin/performance.js`, called through `insights.js`. No chart library.
- Full Sales Ledger: `app.js:drawSales`. New overview ledger presentation: `sale-ledger.js`, using the existing `sale-profit.js` calculator.
- Existing owner loader reads `products`, `productDrafts`, `sales`, `staffSales`, `losses`, `trackerRecords`, `expenses` and merges staff sales, separating cancellations.
- Existing payment flows use `payments`/`staffPayments`; reporting uses each sale's cumulative `paidGmd` rather than counting payments as fresh revenue. `productIdentifiers` maps exact IMEI/serial index IDs to `productId`; existing product registration/uniqueness logic is unchanged.
- Cost fields: `products.unitCostGmd`, owner `sales.unitCostGmd` snapshots, draft schema `cost`, tracker `costGmd`/`costEur`. Current active owner sales have captured costs. A cancelled staff-sale record has no captured cost and remains unavailable in history; no cost is inferred for it. Draft collection was empty at inspection. Private snapshots/counts and actual financial examples are kept outside the repository.

## Components changed to match the reference

1. Owner overview starts with **Store Performance**, subtitle, and the existing period selector on the right.
2. Exactly four desktop KPI cards: Revenue, Cost of Goods Sold, Gross Profit (or Verified Gross Profit when incomplete), Profit Change. Purple revenue emphasis, restrained charcoal cards and green/red/neutral change badge. Gross margin and units remain visible as compact facts.
3. **Revenue & Gross Profit** chart uses consistent cyan/green curves and circular markers. Actual adjacent recorded periods connect with solid curves. Only missing-data bridges are dashed and explicitly labelled; no projected/estimated amounts are generated.
4. Hover, keyboard focus/Enter and tap update a compact floating tooltip, crosshair, persistent reading strip and selected exact-figures row. Tooltip placement is clamped to the viewport. Escape, a repeated tap or an outside chart tap dismisses it. Mobile chart scrolls horizontally to retain readable labels.
5. Exact Figures is visible below the chart with the specified six columns. The selected row is compact by default; “Show all periods” exposes all recorded rows. Empty periods are not silently presented as confirmed zero sales.
6. A recent profitability Sales Ledger follows immediately below the chart, filtered by the same period. “View All Sales” opens the existing full ledger with its existing Dashboard-period scope. Sale detail and receipt actions reuse existing functions.
7. On mobile, overview transactions become cards, keeping buying cost, sale total, gross profit, margin, collected and outstanding together. Desktop retains the table hierarchy from the reference.
8. Additional categories, top products, stock aging, expenses, losses/estimated result, investment/balances and accounting explanations remain available in an expandable section. Product search, quick Add Product, stock counts and follow-up panels remain available below it. Unrelated pages and worker assets are unchanged.

## Source of truth, formulas and historical linkage

- Revenue = recorded `sale.totalGmd`, independent of money collected.
- Total buying cost / COGS = captured `sale.unitCostGmd × quantity`.
- Gross Profit = revenue − COGS, before operating expenses and stock losses.
- Gross Margin = Gross Profit ÷ revenue × 100; zero revenue has unavailable margin, never markup.
- Monetary aggregation uses integer cents. Ledger buying/sale amounts are transaction totals, including quantity.
- Exact devices link through original `sale.productId`; IMEI/serial are obtained from the corresponding inventory/index where available. Matching model names is never used as a cost basis. Later inventory-price changes do not recalculate a sale's captured historical cost.
- Missing/non-numeric costs remain unavailable. When a period mixes known and unknown costs, full revenue is retained while cards explicitly label verified COGS/Gross Profit and calculate verified margin against verified revenue only. The missing-cost warning explains this subset. Full-period gross profit remains unknown; no records are backfilled.
- Cancelled sales are excluded from performance and the overview preview, while remaining available in the full historical ledger.

## Comparison periods and grain

The existing `periodRange` is retained. Completed 3/6/12-month ranges compare with the preceding equal number of calendar months. Weeks start Monday; today/custom/week ranges use preceding equivalent durations. Month-to-date compares with the same elapsed dates of the prior month, clamped at that month's end. Known missing costs/invalid records, absent prior records and zero/negative profit percentage baselines produce “Comparison unavailable”; no sample growth percentage is inserted.

Chart direction/exact figures compare the selected recorded bucket with its immediately preceding calendar bucket. A missing or incomplete preceding bucket yields no percentage. The top card compares the complete selected recorded range, not the hovered point. Daily buckets are used for ranges shorter than 35 days; longer ranges use monthly buckets. No duplicate date-filter system or extra Firestore reads were added.

## Exact changed files

Functional presentation:
- `public/admin/index.html`
- `public/admin/app.js`
- `public/admin/performance.js`
- `public/admin/styles.css`
- `public/admin/sale-ledger.js` (new)

Validation/documentation:
- `scripts/build-dashboard.mjs`
- `scripts/dashboard-ui.test.cjs`
- `scripts/sale-profit.test.mjs`
- `scripts/dashboard-mockup.test.cjs` (new)
- `scripts/mockup-accounting.test.mjs` (new)
- `.github/workflows/owner-profit-insights.yml`
- `docs/store-performance-mockup-2026-11-28.md` (this report)

`public/admin/sale-profit.js`, Firebase configuration, worker files, Firestore rules and all production transaction bodies were preserved.

## Validation and limits

- **17 unit checks pass**: existing period/cost/receipt/curve cases plus overview ledger quantity/captured costs, customer escaping, cancellation exclusion, owner-only rendering, missing-cost states, incomplete comparisons and verified-subset accounting.
- Chromium mockup checks pass at desktop **1440, 1280, 1024px** and mobile **430, 390, 375px**. Checked page overflow, label collisions, horizontal/vertical tooltip bounds, keyboard/tap interactions, four derived KPIs, selected/all exact figures, mobile profit visibility, overview detail/receipt/full-ledger navigation, role gating and missing-cost behavior. Screenshots were inspected against the reference.
- Existing inventory/model/scanner/duplicate/receipt/mobile regression checks pass. Cancellation/refund/restock was simulated against in-memory transaction stubs; stock increment, recorded refund, and omission of buying cost from worker-safe inventory were verified. The deployed cancellation/restock, sale and payment operation blocks are identical to the inspected baseline. No separate edit-sale action existed in the inspected source; none was removed.
- A private, read-only rendering check fed the actual exported snapshot into the real owner renderer with Firebase SDK/external network requests disabled. Revenue, COGS, Gross Profit and selected-period ledger agree with independently summed real sale snapshots. No real customer data is included in committed test fixtures or screenshots.
- Dashboard static build and Vite production build pass. ESLint passes for changed app/report/ledger/calculation modules. Full source lint is **not clean**: 238 errors and 2 warnings remain in existing untouched staff/vendor/other baseline code when generated output folders are excluded. The untouched worker file's unused catch variable and minified vendor globals are examples. A raw repository-wide run also scans generated copies; its larger count is not a changed-code lint pass. No unrelated lint rewrite was made.
- Actual production sale/payment/cancellation writes, physical receipt printing and new live owner/worker sign-in sessions were not performed for this visual update. Existing authentication and worker files/rules are unchanged; owner-only UI clearing and transaction behavior were checked synthetically. This does not represent a new security audit or completion of any separate edit/staff-management project.

## Manual steps

Refresh the dashboard after release. Keep the default six completed months or choose This month to view current daily records. Swipe the chart on small screens and tap a marker for detail. Use Show all periods for the full exact table. No new Firebase fields, indexes, permissions, billing settings or services need configuring. A real-sale calculation with identifiers omitted is provided privately in the delivery message.
