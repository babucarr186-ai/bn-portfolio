# Owner profit reporting update — 28 November 2026

## Release status

Deployed and verified at https://uncle-apple-store.web.app/ through the dedicated private Hosting site. Eight checked assets match the tested release; before/after Firestore paths and field values match, and deployed rules remain unchanged. No production document writes or permission changes. The browser login shell loads without JavaScript errors; real authenticated owner interaction with the new UI has not been manually retested by the owner during this release.

## Source inspection

The deployed owner app and HTML match `feature/private-store-dashboard-mvp` at `cb6a74892494a4ff699d627cdd779cc3d5ebc510`. The older premium-review branch omits current cancellation/restock and worker synchronization changes, so this update starts from the matching MVP branch. `performance.js` renders Store Performance and its revenue/profit SVG; `insights.js` calls it. `app.js:drawSales` renders the ledger; its table/dialog structure is in `index.html`.

Read-only Firebase inspection confirms Standard `(default)` Firestore and billing disabled/freeTier. Products store `unitCostGmd`; owner sales capture it at transaction time. Drafts use `cost`; tracker rows have `costGmd`/`costEur`; identifier documents map to product IDs. Current staff sales do not store a captured buying-cost field. Existing active owner sales have captured costs; an existing cancelled staff sale does not. Exact counts, the raw snapshot and a real-sale calculation remain private outside the repository.

## Implementation

- `public/admin/sale-profit.js`: one read-only accounting function shared by ledger/details/reporting. Revenue is the sale total, independent of payment collection. COGS is captured unit cost × quantity; gross profit is revenue − COGS; margin is gross profit/revenue × 100. Integer cents avoid floating-point sum drift. Missing, nonnumeric or negative costs remain unknown; explicit numeric zero is a recorded zero cost.
- `public/admin/performance.js`: smooth visible revenue and consistently coloured profit curves, circular accessible markers, hover/focus/tap detail, per-period direction indicators and exact values. Revenue is blue; profit uses one green/red/neutral colour based on the last two recorded profit points. Dashed curves span missing records without inventing intermediate values. Single/no-point states explain why no line can be drawn. Monthly comparison badges use adjacent recorded calendar periods, and missing/zero/negative baselines never produce invented percentage growth.
- Current-month revenue/profit, previous completed-month profit and a separately labelled change against the same elapsed dates of the prior month. This avoids comparing a partial month to a whole month without disclosure.
- Selected-period COGS added alongside revenue, profit, margin and units. Incomplete cost basis suppresses full-period totals, while verified revenue/COGS/profit and missing-cost counts are displayed separately.
- `public/admin/app.js`: ledger unit/total buying cost, sale total, profit, margin, date/product/quantity, collected/outstanding, existing receipt and cancellation actions. Click a row or its accessible product button for a read-only detail dialog. Scope defaults to all sales for continuity; “Dashboard period” follows the existing Store Performance selector. Displayed ledger totals exclude cancellations. Receipt output is unchanged and does not acquire private costs.
- `public/admin/index.html`, `styles.css`: added ledger columns, scope selector, totals and detail dialog; focused chart/ledger styles preserve the existing navigation/theme. Mobile ledger scrolls horizontally; totals and detail dialog remain readable.

## Historical data and exact devices

Historical profit uses only each sale's captured `unitCostGmd`. The current linked product, drafts or tracker model names are NOT automatically used as historical acquisition cost: current costs can change, accessory lots can be replenished, and tracker sale dates/device matches are not proven. Sale detail identifies the original product by `productId`; current IMEI/serial metadata is labelled as current inventory metadata and never silently substituted for the sale's cost. Missing cost/profit/margin is explicitly unavailable. No schema fields were added or records backfilled/migrated.

Cancellation history still shows original sale amounts as history, clearly excluded from current totals. The existing cancel/refund/restock transaction and load/worker-sales merge are unchanged. No separate edit-sale action existed in the inspected deployed owner source; none was removed or invented in this update.

## Deployment asset preservation

Live `staff.html` and `staff.js` differ from the matching owner-source branch; they were synchronized from the live deployment, with line endings normalized to preserve current worker behavior when deploying the full admin directory. These are source synchronization changes, not worker workflow changes. Other live helper assets matched source. The referenced scanner library returned HTTP 404 on the live site; the existing pinned `vendor/zxing-browser-0.1.5.min.js` was recovered from the earlier review branch. Denied/successful simulated scanner tests then passed.

## Checks and limits

- 13 accounting/period/receipt/curve tests pass (`sale-profit.test.mjs` and `dashboard-performance.test.mjs`). Includes quantities, partial collections, loss/zero-revenue sales, missing costs, zero/negative comparison baselines, independent unit costs for the same model, cancellation exclusion, partial verified totals and accessible dashed/curved chart rendering.
- Chromium synthetic-only desktop/mobile tests pass: visible curves, hover/tap tooltip, ledger COGS and margin, sale detail, scope filtering, receipts without costs, unchanged cancel controls, inventory/model/duplicate/scanner flows, mobile overflow and staff owner-data clearing.
- Dashboard-only static build, Vite production build and ESLint on changed app/report/accounting JavaScript pass. Full repository lint is not represented as clean; it includes unrelated baseline/storefront/vendor code.
- A private reconciliation against the real loaded active sales passes for revenue, COGS and gross profit. The real example is reported privately to the owner rather than committing business amounts here.
- No production sale, payment, cancellation, stock update or user change was performed. Firestore rules, permissions, public storefront, billing and schema are not part of this release. Actual transactions were preserved by unchanged write code, not retested by creating fake live business transactions.

## Exact files

Functional changes: `public/admin/app.js`, `index.html`, `performance.js`, `styles.css`, new `sale-profit.js`.

Deployment/source restoration: `public/admin/staff.html`, `staff.js`, `vendor/zxing-browser-0.1.5.min.js`, `firebase.dashboard-ui.json`.

Checks: `scripts/build-dashboard.mjs`, `dashboard-performance.test.mjs`, `dashboard-ui.test.cjs`, `sale-profit.test.mjs`, `.github/workflows/owner-profit-insights.yml`, this report.

No owner setup is required after release: refresh and use Store Performance or Sales. Historical buying costs that cannot be verified still require a separate owner-reviewed reconciliation; this update does not invent or write them.
