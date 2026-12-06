# T-051 Polish contract (dashboards and budget forecasting)

Date: 6 Dec 2026. Purpose: the work must read as one designed system for the panel, not pieces added one at a time.
Source: a rendered audit (screenshots at 1440 and 390 on a copy of the t050 sqlite) and a code design critique.
Panel 1 brief: "improve the dashboard for each users, reflect the important information", "implement the budget allocation", "show the predicted and actual forecasting of budget allocation". A group member asked for per-event focus on the budget graph; Jade ruled "give all options".

## Rulings that apply to both slices

1. One palette for predicted vs actual, everywhere. Predicted = Dashboard Navy `#0F2F62`. Actual = Primary Blue `#0B8ED0`, where "actual" means what the books say. On the Budgets chart, Allocated (the actual allocation) is that same blue and Spent is slate `#64748B`. Amber is no longer a series colour for Spent, because amber already means Warning (palette TONE.warning, the Meter at 80%).
2. One vocabulary. Budgets chart legend: "Predicted allocation", "Allocated (actual)", "Spent". Forecast surfaces: "Predicted", "Actual". The title of the budget chart is "Predicted vs actual allocation by budget".
3. Overview stays the default and unchanged in content. Only Graphs views, the chart kit and the finance screens change.
4. A KPI that compares the month so far against a whole last month says so ("so far, vs all of last month"). Today is 6 Dec, so every flow KPI would otherwise read -80% or worse.
5. No server change. Nothing found in the audits is a wrong or missing server number: Predicted per budget already comes from `recommended_allocation` and `advice_stale` on the budget rows the Budgets page holds, and the Graphs views link to that page instead of re-drawing it. No server item, no PHP test.
6. Hard rules from CLAUDE.md for every item: palette hexes only, Poppins, cards 8px radius with `#DDE7EF` border, no nested cards, no gradients or glow, lucide icons, status carried by text as well as colour, 44px controls, under 640px one column, no horizontal scroll at 390 or any width, real data only, no em or en dashes in UI text or comments, never cd in a compound shell command, never git add, commit or stash.

## Boundary and dependency

- Slice DASHBOARDS owns: `client/src/pages/roles/**` (the Graphs files and their tests; the home pages only if an item says so), `client/src/components/dashboard/**`, `client/src/components/charts/**` (the chart kit).
- Slice FINANCE owns: `client/src/pages/modules/finance/**`, `client/src/components/finance/**` and their tests. It must not edit the chart kit.
- Dependency, finance depends on dashboards item D1 only: `FORECAST_COLORS` exported from `client/src/components/charts/palette.js`. D1 is a five-line additive export and must land first. If finance builds in parallel, code against the exact export below and run its tests after D1 lands.
- The finance chart on the Budgets tab stops using `ColumnChart` (item F1), so finance needs no other kit change. Every kit change in D is backward compatible (new optional props, or a default that no finance caller relies on). Finance `ForecastAccuracy` keeps passing explicit labels to the kit.
- No file appears in both slices.

## Dropped, and why

- Inline Overview | Graphs switch on the title row (audit 14): the page title lives in the shared layout header, outside both slices, and there is no header-slot mechanism. Needs a layout change; risky the night before. Offered to the orchestrator as an optional later change, not done here.
- Server `predicted` on each `graphs.finance.budgets` entry (critique A7 server): speculative. A link from the Admin budget panel to the Budgets page already answers "where is predicted vs actual".
- Rewriting AI advice text from "PHP 9,000" to the peso sign (audit 7): that text is server and model output whose money format the server validates (`AiInstructions::MONEY`). A client regex over it is risk for little gain.
- Collapsing advice on mobile (audit 24) and making no-data budget cards identical to full cards (audit 8): layout rewrites with no gain a panel would notice; each card already says "No forecast yet" in words.
- Merging "Merchandise" and "Merchandise Sales" categories (audit 12, 18): a data-seed naming issue, not UI. The orchestrator should fix the demo seed.
- Semester selector truncation in the header (audit 27): shared layout, outside both slices.
- Shared `STATUS_COLORS` refactor across all Graphs files (critique B7): a refactor with no visible result.
- Donut container query for half-width panels (critique B5) and `wrapLabels` for ColumnChart (A6): unmeasured, and A6 vanishes because the budget chart no longer uses columns.
- SAO approvals Donut replaced by StackedBar, Colleges tile replaced by Returned (critique C2, C3), dropping the Dean Standing donut (C6): taste changes; D7 already stops a one-category ring from looking like filler.
- Changing the ColumnChart default `missingLabel` (critique A11): finance passes explicit labels either way; changing it risks tests for no visible change.
- Equal-bar note on BarList (audit 16): the bars are honest.
- Making "Propose budget" an empty-state button on the budget chart (critique A10 part): optional and not the panel's ask. Only the "Open Forecasting" action is done.
- Demo data filling empty SAO, officer and student panels: not a code item. Orchestrator action: check that the demo seed gives the officer and student accounts some tasks, fees and events, and the SAO some applications in the last 6 months, because the same empty panels will show tomorrow.

---

## Slice DASHBOARDS

Files: `client/src/pages/roles/**` Graphs files, `client/src/components/dashboard/**`, `client/src/components/charts/**`, and their tests.
Test command: `npm --prefix C:/BSIT/React/Hiusa-FULL/client run test:unit -- <paths> --maxWorkers=4`, routed through `node C:/BSIT/PrimeAiWork/_tooling/local-lane/run-digest.mjs --name dashboards -- <command>`. Also run the client lint (`no-undef` pass with browser globals) and grep every removed variable and prop name.

### Kit

- [ ] D1 Forecast palette. File `charts/palette.js`. Add `export const FORECAST_COLORS = { predicted: '#0F2F62', actual: '#0B8ED0' };` and `export const SPENT_COLOR = '#64748B';` and re-export both from `charts/index.js`. Check: `index.test.js` asserts both exports. Finance imports these.
- [ ] D2 ChartPanel `caption` and `emptyAction`. File `dashboard/ChartPanel.jsx`. `caption` renders under the h2 as `text-xs text-ink-muted mt-0.5`. `emptyAction` (a node) renders under the empty reason. The empty state gets a lucide icon at 36px (`text-ink-soft`), `py-6` (was `py-8`), reason in `text-sm`, so an empty panel is shorter and has the design-system icon. Check: ChartPanel.test.jsx covers caption present and absent, emptyAction rendered, icon is `aria-hidden`.
- [ ] D3 kpiChange options. File `dashboard/kpiChange.js`. Add `absolute: true`: prints the signed difference through `format` (for a rate in points the caller formats it as "N pts"), never a percent of a percent. Export `PARTIAL_MONTH_PERIOD = 'so far, vs all of last month'`. Check: new cases in a `kpiChange` test (there is none beside the file today, so create `kpiChange.test.js`): 80 to 60 with absolute gives "-20 pts" via format; default behaviour unchanged.
- [ ] D4 ColumnChart value labels and top gap. File `charts/ColumnChart.jsx`. New optional `showValues` prop: prints the compact value above each bar when `columns.length * series.length` is 12 or fewer, otherwise nothing (tooltip and table remain). A null bar prints nothing. Add 12px (`pt-3`) between the heading area and the plot so the top y-axis label never touches the title. New optional `hideEmptySeries`: a series whose every value is 0 or null is left out of the legend only (its data stays in the sr-only table). Check: ColumnChart.test.jsx: labels shown at 12 or fewer, absent at 13, null prints none, legend omits an all-zero series only when `hideEmptySeries` is set and keeps it otherwise.
- [ ] D5 Donut. File `charts/Donut.jsx`. (a) When exactly one segment has a value above zero, render one sentence ("All 5 are Active") plus the legend row, no ring. (b) A segment above zero that rounds to 0% prints "<1%". (c) Ring and legend are vertically centred in a stretched card (`items-center`). Check: Donut.test.jsx for each; `Donut.centerFormat.test.jsx` still green.
- [ ] D6 Meter state word. File `charts/Meter.jsx`. At 80% or more of the limit the percent label adds "Near limit"; above 100% it adds "Over", so the state is never colour only. Check: Meter.test.jsx at 79, 80, 100 and 122 percent.
- [ ] D7 KpiRow and KpiTile. File `dashboard/KpiTile.jsx`. `KpiRow` picks `lg:grid-cols-3` when it has 3 children and `lg:grid-cols-4` otherwise (use `Children.count` of the non-null children). `KpiTile` gets a `min-h` so tiles in a row share a height, whatever their sub-line. Check: a KpiTile test renders 3 and 4 children and asserts the class.

### Roles (Graphs views only)

- [ ] D8 Honest partial month. Files `admin/graphSupport.js`, `department-head/CollegeGraphs.jsx`, `super-admin/SuperAdminGraphs.jsx`, `officer/OfficerGraphs.jsx`. Every `kpiChange` of a monthly flow (income, expenses, events this month, completed this month and the like) passes `period: PARTIAL_MONTH_PERIOD`. Labels become "Income so far this month", "Expenses so far this month". Check: `graphSupport.test.js` asserts the label and period; each Graphs test asserts the period text on one tile.
- [ ] D9 Month charts say the last month is partial. Files: the Graphs files that draw a 6-month series. Their titles drop "in the last 6 months" and become the short question; `caption="Last 6 months. The latest month is so far."`. Use `showValues` on the monthly column charts (events per month, attendance, income and expenses), and `hideEmptySeries` on the student attendance chart. Check: each affected Graphs test finds the caption and no title contains "last 6 months"; at 390 no title wraps beyond 2 lines (visual check in the report).
- [ ] D10 Student rate delta in points. File `student/StudentGraphs.jsx`. The attendance KPI uses `absolute: true` with a points formatter. Check: `StudentGraphs.test.jsx` 80% to 60% reads "-20 pts".
- [ ] D11 Student: remove repeated numbers, put the one action first. File `student/StudentGraphs.jsx`. Fold "Fees paid" into the "Fees owed" tile's context ("P X paid of P Y charged", peso formatted); drop the "Fees paid" tile and the attendance donut (the tile carries the rate, the month chart the detail). When an election is open and the student has not voted, render VotePanel first and give the Election tile `to` its vote page (confirm the route in `client/src/routes` before linking). Check: StudentGraphs.test.jsx: three tiles, no attendance donut, vote panel first and tile link only in the open and not voted case.
- [ ] D12 SAO. File `super-admin/SuperAdminGraphs.jsx`. "Waiting on the SAO" is the first tile; its `to` goes to `/dashboard/organization-applications` when applications are pending at the SAO, else to the approvals queue (confirm both routes exist), with a context line such as "applications and approvals". Donut `centerLabel` becomes "Organizations". Check: SuperAdminGraphs.test.jsx: tile order, link target in both cases.
- [ ] D13 Dean. File `department-head/CollegeGraphs.jsx`. KPI order: Waiting on you, Spent of approved budget, Active organizations, Events this month. Panel order: waiting donut and spending first, then events (span 2), then standing. The spending tile adds the percent ("P X of P Y approved, 62%"). The meter list becomes `grid gap-x-8 gap-y-4 sm:grid-cols-2` so 8px bars are not 1000px wide. Check: CollegeGraphs.test.jsx for order and the percent text.
- [ ] D14 Admin and finance officer money story. Files `admin/FinanceGraphs.jsx`, `admin/AdminGraphs.jsx`, `admin/graphSupport.js`, `officer/OfficerGraphs.jsx`.
  - "Budget used" tile gets `to="/dashboard/finance/budget-allocation"` and the aggregate "All approved budgets" Meter is removed (the tile shows the same number).
  - Budget panel gets a text link "See predicted vs actual" to the same page.
  - Panel order: money by month, budgets, forecast, income by category last.
  - For a finance officer the money panels lead the Graphs view, before the task and event panels, so the user's real job is above the fold.
  - `status = loading || !finance ? 'loading'` becomes ready-and-empty when the response is ready without `finance`, so skeletons never hang.
  - Check: FinanceGraphs.test.jsx and OfficerGraphs.test.jsx assert the link, the missing aggregate Meter, the order, and an empty (not loading) panel for a ready response with no `finance`.
- [ ] D15 Forecast panel on the home uses the saved evidence. File `admin/FinanceGraphs.jsx` (`ForecastPanel`), `admin/graphSupport.js`. The same `getForecastAccuracy` response carries `saved` rows: when the backtest is too short (`MIN_FORECAST_MONTHS`) but `saved` has rows, draw them; otherwise draw the backtest rows. Draw two grouped column charts (Income, Expenses) with Predicted `FORECAST_COLORS.predicted` and Actual `FORECAST_COLORS.actual`, the latest 6 months at most, replacing the four-line TrendChart (remove the unused `forecastSeries` and `TrendChart` import if nothing else uses them; grep first). Keep the existing stacked phone table. Add a link "Open Forecasting" to `/dashboard/finance/financial-insights`. Panel title "Predicted vs actual, month by month". Check: FinanceGraphs.test.jsx for saved-only data (chart shown, not the empty line), backtest data, neither (empty with the link).
- [ ] D16 Officer polish. File `officer/OfficerGraphs.jsx`. KPI skeleton count equals the tiles that will render (no 3 to 4 jump); "Completed this month" links to the tasks page; "Upcoming events" has a context ("next 30 days", only if the figure really is a 30-day window, else "scheduled"). Check: OfficerGraphs.test.jsx.
- [ ] D17 Every KPI tile has a sub-line. All role Graphs files. Tiles with neither delta nor context ("Waiting on you", "Colleges", "Fees owed", "Upcoming events") get a one-line context from data already fetched. Check: a test per role asserts every tile has a sub-line (a `getAllBy` on the tile region).

### Slice done when

- All named tests green, lint clean, and the Overview of each role is byte-identical in content (tests for Overview untouched and green).
- The report states, per item, what was checked at 1440 and 390 if a browser was available (it is not for builders: say "unverified in a browser").

---

## Slice FINANCE

Files: `client/src/pages/modules/finance/**`, `client/src/components/finance/**` and their tests. Do not edit the chart kit. Depends on D1 (palette export) only.
Test command: `npm --prefix C:/BSIT/React/Hiusa-FULL/client run test:unit -- client/src/components/finance client/src/pages/modules/finance --maxWorkers=4` through run-digest. Run the client lint.

### Budgets tab: predicted vs actual allocation

- [ ] F1 One readable budget chart. File `components/finance/BudgetForecastChart.jsx`. Replace the grouped `ColumnChart` (and its `overflow-x-auto` and `minWidth`) with the existing per-budget row list (`MobileList`) at every width. Each row scales its own bars to its own widest figure, so one large fund no longer flattens the others, and every bar carries its value as text. From `sm` up, rows lay out in two columns (`sm:grid sm:grid-cols-2 gap-x-8 gap-y-5`); one focused budget shows one row at full width with one sentence ("Spent is 62% of the allocation. The allocation is P X above the prediction." choose the wording from the real figures, never print a sentence that is not true: over, under, equal, and no-forecast cases). Remove the `ColumnChart` import. Check: BudgetForecastChart.test.jsx: no `ColumnChart` table, every row has three values, rows with `predicted == null` say "No forecast yet", 7 rows produce no element with `overflow-x-auto`, the focused sentence for over, under and no-forecast.
- [ ] F2 Honest words and colours. Same file. Title "Predicted vs actual allocation by budget". Legend/row labels "Predicted allocation", "Allocated (actual)", "Spent". Delete the duplicate paragraph and `BUDGET_FORECAST_TITLE` (grep for other users; if a test or another file imports it, keep it as the single caption); one caption: "Predicted comes from the forecast advice. Allocated and Spent come from the books." Colours: predicted `FORECAST_COLORS.predicted`, allocated `FORECAST_COLORS.actual`, spent `SPENT_COLOR`, imported from `../charts/palette`; `BUDGET_COLORS` stays exported with these values (BudgetMiniGraph uses it). Check: tests assert the title, the three labels, and `BUDGET_COLORS` values.
- [ ] F3 BudgetMiniGraph on the card uses the same labels and colours. File `components/finance/BudgetMiniGraph.jsx`. Check: BudgetMiniGraph.test.jsx.
- [ ] F4 Per-event focus. Same chart file. Rows carry `eventTitle` when `budget.event` exists. The picker uses `<optgroup label="Event budgets">` (option text `Event title, budget title` joined with " - ") and `<optgroup label="General budgets">`. When rows from more than one organization are present and the budget carries `organization`, append the organization name so identical titles do not collide; keep the `(2)` suffix only for true duplicates inside one group. The row heading shows the event title as a small line above the budget title, as the card does. Check: tests for the two optgroups, an event budget's label, and two same-title budgets in different organizations.
- [ ] F5 One action on an empty forecast. Same file and `FinancePage.jsx`. New optional `onOpenForecasting` prop; when it is given and some rows have no forecast, the note renders once, under the chart, as "No forecast yet for N budgets." plus a `Button size="sm" variant="secondary"` "Open Forecasting" (the same behaviour `AllocationRecommendation` already has). `FinancePage` passes `() => setActiveTab('forecasting')` only when `canGenerateForecast`. Check: a test with the prop (button, click calls it), without it (text only).

### Budget cards

- [ ] F6 Remove the repeated numbers on the card. Files `components/finance/BudgetFigures.jsx`, `FinancePage.jsx` (card around `renderBudgetCard`). `BudgetFigures` gets `showFormula` (default true, so the drawer and `EventLedgersPanel` are unchanged); the card passes `false`. Before dropping the formula from the card, confirm it still shows in `BudgetDetailDrawer` or "How this was calculated"; if it does not, keep it on the card and give it peso signs. Remove the line "Recommended allocation X" (the Predicted bar of the mini graph shows it) and keep "Safe spending ceiling Y" as its own short line. Content column fills the card width (`min-w-0 flex-1`) so there is no dead right-hand gap. The card's kebab menu sits in the title row at every width. Check: BudgetFigures.test.jsx (`showFormula` false hides the formula, default shows it); a FinancePage test that the card has no "Recommended allocation" text but still has the ceiling.
- [ ] F7 No raw model id. File `FinancePage.jsx` (line near `Explained by`). The line reads "Explained by AI" (shown only when `xai_model` exists). Check: a test that the model id string never renders.

### Forecasting tab

- [ ] F8 No contradiction. File `components/finance/ForecastAccuracy.jsx`. When `saved.length > 0` and the backtest is too short, the lower message is one line: "Accuracy scores need 3 finished months of ledger history." (no "Not enough finished months" line, no second explanatory sentence). With no saved rows: "Accuracy shows after three finished months. Generate a forecast in Forecasting, or keep recording in the ledger." Check: ForecastAccuracy.test.jsx for saved-only and neither cases.
- [ ] F9 One title, one colour set, no scroll. Same file. Heading "Predicted vs actual, month by month" (one intro sentence only). The four-line `TrendChart` is replaced by the grouped Income and Expenses column pair already used by `SavedAgainstActual` (extract one small local component used for both saved and monthly rows), colours from `FORECAST_COLORS`, the latest 6 months at most, no `overflow-x-auto` and no `minWidth`. Below `lg` the 7-column table is replaced by a stacked list (month, then "Actual" and "Predicted" for income and for expenses, as `FinanceGraphs` already does for the phone); from `lg` the table stays, with no `min-w`. Remove the `TrendChart` and `TONE` imports if unused. Check: tests assert no TrendChart, both chart titles, no element with `overflow-x-auto`, the stacked list present, and the colours.
- [ ] F10 Plain accuracy summary. Same file. Replace the four sentences of jargon by three tiles: "Typical miss, income" (`mae` amount and `mape`%), "Typical miss, expenses" (same), "Beats repeating last month?" (Yes when `mae` is below `baseline_last_mae` for income and expenses, else No, and "Not measured" when a baseline is missing). The existing sentences move inside a `<details>` titled "How this is measured". Check: tests for the three tiles with real metric values, including the Yes, No and Not measured cases.
- [ ] F11 Empty forecast card does not stretch. File `FinancePage.jsx` (`aria-label="Forecast"` section, around line 2007). The "No forecasts yet" card gets `self-start` so it is not stretched to the height of the Summary table. Check: a FinancePage test asserts the class.
- [ ] F12 Summary by category reads clearly. File `FinancePage.jsx` (around line 2090). The Type column becomes a `StatusBadge` or the page's existing tone badge with the word Income or Expense, and Expense text uses `text-ink` (not the faint grey), so it is readable and status is in words. Check: a FinancePage test finds "Expense" and "Income" as badges with the readable text class.
- [ ] F13 One word for the tab. File `FinancePage.jsx`, `components/finance/BudgetForecastChart.jsx`, `AllocationRecommendation.jsx` if it differs. Read the tab label in the code and use exactly that word in every note that points to it ("Generate a forecast in <label>"). Do not rename the tab or the sidebar. Check: grep shows one spelling in finance files.

### Slice done when

- Named tests green and lint clean, no file outside the slice edited, `ColumnChart` no longer imported by `BudgetForecastChart.jsx`.
- Report lists every removed prop and variable grepped, and says the Budgets chart and forecast page were not seen in a browser.
- Nothing in these items runs SQL or touches the server, so no plan is involved.

---

## Orchestrator checklist after both slices land

1. Run both test sets and lint; open `/dashboard/finance/budget-allocation` and `/dashboard/finance/financial-insights` as Admin and finance officer at 1440 and 390 on a copy of the demo DB; confirm no horizontal scroll and that Predicted, Allocated and Spent read for all five budgets.
2. Open each role's Graphs view at 390 and confirm titles do not exceed 2 lines.
3. Confirm the demo seed fills the empty panels (officer tasks and events, student fees, SAO applications in the last 6 months, the "Merchandise" category names).
4. Decide whether to do the deferred switch-on-title-row change in the layout header.
5. Never touch prod (13.228.227.182), its database or MariaDB on 3307.
