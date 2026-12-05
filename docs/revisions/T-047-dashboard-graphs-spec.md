# T-047 Switchable graphs view on every role dashboard

Status: planned 2026-12-06. Shared kit built and green; four role slices ready to build in parallel.
Panel comment: "improve the dashboard for each user, reflect the important information". The group says the dashboards still have no graphs.

## 1. The hard rule and what it means in code

The original dashboard is never deleted, changed or replaced. Each role home page gains one two-option switch, "Overview" | "Graphs".

- Overview renders the page's existing content exactly as today and is the default.
- Graphs renders a new view built from the same data, drawn over time.
- The choice comes from the URL query `?view=graphs|overview` first, then localStorage key `hiusa.dashboardView`, then overview.
- A click on the switch writes both (URL with `replace`, so no history spam). Opening a link never writes storage.
- The existing page tests must pass unchanged. New behaviour is tested in NEW test files named `<Page>.graphs.test.jsx`; never edit an existing test file.

### Page wiring (the same for every role)

The existing tests assert DOM facts that forbid putting the switch inside the page's own wrapper: on the SAO, dean and admin pages `tracker.parentElement.firstElementChild` is the tracker and, for SAO and dean, `tracker.nextElementSibling` is the KPI region. The student test counts exactly three `<section>` elements. So the existing content is moved, untouched, into an inner element and the switch sits in a new outer one:

```jsx
export default function XHomePage() {
  const [view, setView] = useDashboardView();
  return (
    <div className="w-full space-y-6">
      <div className="sm:flex sm:justify-end"><DashboardViewSwitch value={view} onChange={setView} /></div>
      {view === 'graphs' ? <XGraphs /> : <ExistingPageBodyUnchanged />}
    </div>
  );
}
```

`ExistingPageBodyUnchanged` is the page's current JSX, byte for byte, either left as the same function renamed (for example `AdminOverview`) or kept inline. Do not touch its hooks, requests or markup. Because the graphs component mounts only when the view is graphs, the graphs requests are made only then, and the Overview requests are not made while graphs is shown.

Deliberate consequences, both accepted:

- The ProcessTracker, the office staff first-steps checklist and the page's other Overview-only blocks are not shown in the Graphs view. Graphs is opt-in, Overview stays the default and carries the "next for you" action.
- The student switch is shown only for the current semester. The closed-semester home (`ClosedSemesterHome`) gets no switch, because it is a read-only notice.

### Reassignment of one file

`OfficeStaffHomePage.jsx` (+ test) moves from the admin slice to the dean slice, because office staff see the dean's college-wide graphs and the page imports the dean's graphs component. This avoids a cross-slice import between parallel builders. The admin slice keeps AdminHomePage and the officer DashboardPage only.

## 2. Shared kit (already built by the planner, do not rebuild)

| File | What it is |
| --- | --- |
| `client/src/components/dashboard/DashboardViewSwitch.jsx` | `{ value, onChange, className }`. Radio group "Dashboard view", options Overview and Graphs, 44px tall, active `bg-brand-700 text-white`, inactive muted on a white bordered track, roving tabindex, arrows/Home/End, full width at 390px, global focus-visible ring. |
| `client/src/components/dashboard/useDashboardView.js` | `const [view, setView] = useDashboardView()`. Default export. Also exports `DASHBOARD_VIEW_STORAGE_KEY`, `DEFAULT_DASHBOARD_VIEW`. Needs a Router context (every existing page test already has one). |
| `client/src/components/dashboard/DashboardViewSwitch.test.jsx` | 9 tests: default overview, URL wins over storage, URL does not write storage, storage remembered, unknown values ignored, switching updates URL and storage and keeps other query values, REPLACE navigation, tab stop and `h-11`, keyboard. |
| `client/src/components/dashboard/ChartPanel.jsx` | `{ title, status: 'loading'\|'ready'\|'error', empty, summary, onRetry, className, children }`. The card frame (8px radius, 1px `#DDE7EF` border, no nested card). `title` is a plain question and is the only heading; the chart inside gets NO `title` prop. `empty` (a one-line reason string) replaces the chart. `summary` is one sentence with the chart's key numbers, rendered `sr-only`. Loading is a `role="status"` skeleton, error is `ErrorState` with retry. |
| `client/src/components/dashboard/KpiTile.jsx` | Default `KpiTile({ label, status, value, change, context, to, onRetry })` and named `KpiRow({ label, children })` (2 columns on phone, 4 from `lg`). `change` is the object from `kpiChange`. Wraps the existing `Stat`. |
| `client/src/components/dashboard/kpiChange.js` | `kpiChange(current, previous, { higherIsBetter = true, format, period = 'vs last month' })`. Returns `{ delta, deltaDirection, deltaTone, period }`. Percent when the earlier figure is above zero, the plain signed difference (formatted) when it was zero, "No change", or `{ context: 'No earlier figure to compare' }` when either figure is missing. `higherIsBetter: null` gives a neutral tone for counts that are neither good nor bad. |
| `client/src/components/dashboard/ChartPanel.test.jsx` | Tests for ChartPanel, kpiChange and KpiTile. |
| `client/src/components/charts/ColumnChart.jsx` (exported from `charts/index.js`) | The one chart the kit lacked: vertical columns per period. `{ columns: [{ label, values: { [seriesKey]: n } }], series: [{ key, label, tone\|color }], stacked, line: { label, values: number[] }, valueFormat, axisFormat, title, description }`. Grouped by default, `stacked` piles. Optional trend line over the same columns. Plain div blocks so axis text never scales. Each column is a focusable `role="img"` with an aria-label carrying its numbers, text legend, sr-only table, tooltip on hover and focus. All-zero data shows "No data for this period yet". Negative values are drawn as zero, so never feed it a series that can go negative. |
| `client/src/components/charts/ColumnChart.test.jsx` | 8 tests. |
| `server/app/Support/MonthWindow.php` | `keys($months = 6, $now)` ordered `Y-m` list ending with the current month; `start($months)` first moment of the oldest month; `end()` end of the current month; `current()`, `previous()`; `fill($rows, $fields, $months, $now, $counts = false)` zero-fills a grouped query over every month of the window and drops rows outside it. App timezone is Asia/Manila, so plain Carbon is correct. |
| `server/tests/Unit/MonthWindowTest.php` | 5 tests including the 31st of a month and a year end. |

Why the planner built the kit: four builders run in parallel and every slice needs the same switch, panel, KPI tile, column chart and month window. Building them per slice would have produced four copies.

Chart kit gap: Jade's reference asks for bars plus a line and stacked bars per period. The existing kit had TrendChart (lines and bands only), Donut, StackedBar (one horizontal bar), Meter and BarList, so ColumnChart was added. No chart library was added.

## 3. Conventions every slice follows

### Client

- Graphs view = `KpiRow` of 4 tiles, then a chart grid: `grid grid-cols-1 gap-4 sm:grid-cols-2`. A time-series panel takes `sm:col-span-2`. One column under 640px, two from 640px, never more than two (the cards are wide enough to read; this is also the cognitive-load limit).
- Each chart sits in a `ChartPanel` whose title is the question it answers (for example "How many events did the college hold each month?"). The chart component gets no `title`.
- Every panel passes `summary` (one sentence with the numbers, built by a small pure function that is unit tested) and, when there is nothing to draw, `empty` with a one-line reason that says what would make data appear.
- Money is `peso()` from `client/src/lib/format.js`, which prints `₱1,234.00` (symbol, thousands separator, 2 decimals). Axis labels use `compactPeso`. The brief says "PHP x,xxx.xx"; the app's single money formatter is used so the Graphs view matches every other screen. Flag if Jade wants the literal letters.
- Months label as the short month name from the server `period` (`2026-10` becomes "Oct"). The last column is the current month and is only partly complete, so every month-series panel title ends "... in the last 6 months" and its `summary` sentence says the current month is so far.
- Status is never colour alone: every donut, legend and bar has its label and number as text (the kit already does this).
- Money never shown as a bare number without currency; counts never get a currency.
- Fetching: use `useOversightBlock(fetcher)` from `client/src/hooks/useOversightBlock.js` with a stable fetcher (module function or `useCallback`). Where a view needs one request, a failure shows ONE `ErrorState` for the whole grid (inside `<div role="alert" className="rounded-card border border-line bg-surface px-4">`, as `AdminHomePage` does) instead of four identical errors; loading shows a skeleton `KpiTile` row plus four loading `ChartPanel`s. `ChartPanel status="error"` is used only when a panel has its own request.
- No comments unless the why is surprising. No em or en dashes in any text. Poppins only (inherited). No gradients or glow. lucide icons only if an icon is needed (none is required).
- Run lint: `npm --prefix C:/BSIT/React/Hiusa-FULL/client run lint` (it runs `eslint .`; `no-undef` is on). Grep each new file for every identifier you removed or moved.

### Server

- Extend the existing endpoint with an opt-in `graphs` query flag: `$request->validate(['graphs' => ['sometimes', 'boolean']])`, `$request->boolean('graphs')`. Without the flag the response is byte-identical to today (a test asserts the old keys are all present and `graphs` is absent). With the flag the response gains one `graphs` key (SAO returns only `{ graphs }`, see below). No new route is needed anywhere, so every graph read keeps the role gate and `throttle:api-read` it already has.
- Window: last 6 calendar months ending with the current month (`MonthWindow`), not tied to the top-bar semester, because a six-month trend crosses semesters. Every graph is titled "last 6 months". Group by `SUBSTR(<date column>, 1, 7)` (the repo precedent in `ForecastModel::populatedMonths`; it works on SQLite and MariaDB) between `MonthWindow::start()` and `MonthWindow::end()`.
- Previous-period rule: the server sends the monthly series and the client compares the last two entries (this month so far against the previous full month). No delta is computed on the server. The client shows the difference when the previous month is zero.
- Money is `round(float, 2)`; counts are ints; keys are always present (zero, never absent).
- Scoping is stated per slice and is tested with a second organization or college that must not leak.
- Tests: a new feature test file per slice (never edit an existing test). Pin factory status enums (`'status' => 'approved'` etc.) in every fixture. PHP tests run from the server directory against in-memory SQLite (`phpunit.xml`); never point at the MariaDB on port 3307.
- SQL plans for every fragment listed in section 9 were measured on the production database on 2026-12-06 (results there). Re-measure when the ledger or the events table grows to thousands of rows.

## 4. SAO (SUPER_ADMIN)

Questions: how many organizations are in each state, are applications arriving and getting through, which colleges carry the most active organizations, what is waiting on the SAO.

### Endpoint

`GET /system/overview?graphs=1` (`SystemAdministrationController::overview`, route already `throttle:api-read` + `role:SUPER_ADMIN`). With the flag the method returns early with `{ "graphs": {...} }` only, so the Graphs view does not pay for notifications and people counts. The existing `organization_id` filter is ignored for graphs (university-wide). The client service `getSystemOverview(params)` already passes params; no service change.

`graphs` shape:

| Key | Type | Query |
| --- | --- | --- |
| `organizations_by_status` | `{ pending, returned, active, archived }` ints | `Organization::student()` grouped by `lifecycle_status`, same four statuses as `AgencyOverviewController::LIFECYCLES`, zero filled |
| `colleges_total` | int | `College::count()` |
| `applications_by_month` | list of `{ period, in_review, approved, not_approved }` (ints) | `OrganizationApplication` whose `status` is in `STATUSES` (this leaves out the legacy `pending_verification` and `expired` rows) and `submitted_at` is in the window, grouped by `SUBSTR(submitted_at,1,7)`; `in_review` = pending_dean + pending_sao, `approved` = approved, `not_approved` = returned + rejected; through `MonthWindow::fill(..., counts: true)` |
| `colleges` | list of `{ id, name, code, active }` ordered by `active` desc, then name, limit 8 | active student organizations per college: join `organizations` (student scope, `lifecycle_status = 'active'`) to `colleges` on `college_id`, grouped by college |
| `approvals_by_status` | `{ pending, approved, rejected }` ints | `ApprovalRequest` with `required_role = 'SUPER_ADMIN'` and `requested_at` in the window, grouped by `status`, zero filled |
| `waiting` | int | pending `ApprovalRequest` with `required_role = 'SUPER_ADMIN'` (all time) plus `OrganizationApplication` with `status = 'pending_sao'` |

### Client

New `client/src/pages/roles/super-admin/SuperAdminGraphs.jsx` (default export, no props). `SuperAdminHomePage.jsx` gains the wiring from section 1 (existing JSX moved verbatim into an inner function component `SuperAdminOverview`).

| Block | Component | Reads | Notes |
| --- | --- | --- | --- |
| KPI "Active organizations" | `KpiTile` | `organizations_by_status.active`, context `of N organizations` (sum) | link to `/dashboard/super-admin/organizations?status=active`; no delta (state, not a flow) |
| KPI "Applications this month" | `KpiTile` + `kpiChange(thisMonth, lastMonth, { higherIsBetter: null })` | last two entries of `applications_by_month`, each summed over its three series | neutral tone; link `/dashboard/organization-applications` |
| KPI "Waiting on the SAO" | `KpiTile` | `waiting` | link `/dashboard/super-admin/organizations?status=pending`; context "Nothing waiting" at 0 |
| KPI "Colleges" | `KpiTile` | `colleges_total` | link `/dashboard/super-admin/colleges` |
| "How many organizations are in each state?" | `Donut`, `centerLabel="Organizations"` | `organizations_by_status` | segment colours by status: active `#16A34A`, pending `#F59E0B`, returned `#0B8ED0`, archived `#94A3B8`; empty reason "No student organizations are registered yet." when all four are 0 |
| "Are applications arriving and getting through?" (span 2) | `ColumnChart stacked` | `applications_by_month` | series In review (`warning`), Approved (`success`), Not approved (`danger`); empty "No organization applications were submitted in the last 6 months." |
| "Which colleges have the most active organizations?" | `BarList`, `valueFormat` plain | `colleges` | label `code` with `name` in `title`; empty "No college has an active organization yet." |
| "How did the SAO's approvals go in the last 6 months?" | `Donut`, `centerLabel="Requests"` | `approvals_by_status` | Pending warning, Approved success, Rejected danger; empty "No approval requests reached the SAO in the last 6 months." |

Single request, so one view-level error state.

### Tests

Server: new `server/tests/Feature/SystemOverviewGraphsTest.php`: without the flag the old keys are present and `graphs` is absent; with it the shape above; zero filled six months oldest first; a legacy `pending_verification` application is not counted; an organization of `organization_type` COLLEGE or SYSTEM_ADMINISTRATION is not counted (student scope); `required_role` ADMIN approval is not counted; non SAO roles get 403.
Client: `SuperAdminGraphs.test.jsx` (loading, ready numbers, each empty reason, error with retry, summaries) and `SuperAdminHomePage.graphs.test.jsx` (default shows the overview and requests no graphs; `?view=graphs` shows graphs and does not call `getBriefing`; switch click changes view; the existing `SuperAdminHomePage.test.jsx` passes unchanged).

## 5. Dean (DEPARTMENT_HEAD) and Office Staff

Both land on `CollegeOversightHome` and read through `User::scopedOrganizationIds()` (the dean's college; the dean's sub-account filter `organization_id` narrows it via `readableOrganizationIds`). Office staff act with the dean's reach, so they get the same Graphs view, from the same component.

Questions: how healthy are my organizations, how much have events been held, who is overspending, what waits on me.

### Endpoint

`GET /college/dashboard?graphs=1` (`CollegeOrganizationController::dashboard`, route already `throttle:api-read` + `role:DEPARTMENT_HEAD`; office staff pass through the same role gate today). The existing response is unchanged and gains `graphs`. The existing payload already carries what three charts need: `organizations[]` with `lifecycle_status`, `budget_allocated`, `budget_spent` (approved budgets only, selected semester), and `events_this_week`. Only these are new:

| Key | Type | Query and scope |
| --- | --- | --- |
| `graphs.events_by_month` | list of `{ period, events }` (ints) | `Event` with `organization_id` in the same `$organizationIds` the method already derived, `status` in approved, ongoing, completed, `start_time` in the window, grouped by `SUBSTR(start_time,1,7)`, `MonthWindow::fill(..., ['events'], counts: true)` |
| `graphs.waiting_by_kind` | object `{ [kind]: int }`, keys always present for `event, budget, election, announcement, payment, financial_report, organization_application` | pending `ApprovalRequest` rows grouped by `entity_type`, selected with EXACTLY the same scope and role filter that `ApprovalRequestController` applies to a dean's pending list; plus `OrganizationApplication` with `status = 'pending_dean'` and `college_id` = the head's college. When the `organization_id` filter is present the application count is 0 (an application has no organization yet). Read the approvals index first and reuse its scope, extracting a private shared method if needed; do not retype the rules. |

`graphs.waiting_by_kind` summed must equal `total` of `GET /approvals?status=pending` plus `counts.pending_dean` of the applications list, for the same user; one test asserts it.

Client service: `getCollegeDashboard(params)` already forwards params; no change.

### Client

New `client/src/pages/roles/department-head/CollegeGraphs.jsx` (default export, no props; reads `useActiveSubAccount` the same way `CollegeOversightHome` does and requests `getCollegeDashboard({ ...scope, graphs: 1 })`). Wiring in `DepartmentHeadHomePage.jsx` and `OfficeStaffHomePage.jsx` per section 1. In `OfficeStaffHomePage` the existing body (checklist plus `CollegeOversightHome`) moves verbatim into an inner function `OfficeStaffOverview`; its checklist request is made only in Overview.

| Block | Component | Reads |
| --- | --- | --- |
| KPI "Active organizations" | `KpiTile` | count of `organizations` with `lifecycle_status === 'active'`, context `of N organizations` (non archived) |
| KPI "Events this month" | `KpiTile` + `kpiChange(current, previous, { higherIsBetter: null })` | last two `events_by_month` entries |
| KPI "Spent of approved budget" | `KpiTile` | sum `budget_spent`, context `of ₱X approved` (sums of `organizations`), `peso`; link `/dashboard/finance/budget-allocation` |
| KPI "Waiting on you" | `KpiTile` | sum of `waiting_by_kind`; link as the overview card does (`/dashboard/department-head/approvals`, or `/dashboard/organization-applications` when only applications wait) |
| "Are my organizations in good standing?" | `Donut`, `centerLabel="Organizations"` | counts by `organizations[].lifecycle_status` (active, pending, returned, archived), same colours as the SAO donut; empty "No student organizations in this college yet." |
| "How many events did the college hold each month?" (span 2) | `ColumnChart` single series Events | `events_by_month`; empty "No approved events were held in the last 6 months." |
| "Which organizations are spending their approved budget?" | list of `Meter` (value `budget_spent`, limit `budget_allocated`, `format={peso}`, label organization acronym or name) for organizations with `budget_allocated > 0`, top 6 by spent ratio, in one `<ul>` inside the panel | the 80 percent warning and 100 percent danger tones come from `Meter` itself; empty "No organization has an approved budget yet." |
| "What is waiting on me?" | `Donut`, `centerLabel="Waiting"`, segment labels from a `KIND_LABEL` map (Event, Budget, Election, Announcement, Payment, Financial report, Application) | `waiting_by_kind`; empty "Nothing is waiting on you." |

Single request, one view-level error state.

### Tests

Server: new `server/tests/Feature/CollegeDashboardGraphsTest.php` using `CreatesCollegeFixtures` as `CollegeDashboardTest` does: shape and zero fill; another college's events and approvals are excluded; the `organization_id` filter narrows and cannot reach another college (422 as today); office staff get the same numbers; an organization admin is refused; old response unchanged without the flag; the `waiting_by_kind` consistency test above.
Client: `CollegeGraphs.test.jsx`, `DepartmentHeadHomePage.graphs.test.jsx`, `OfficeStaffHomePage.graphs.test.jsx` (same four cases as the SAO page test). `DepartmentHeadHomePage.test.jsx`, `CollegeOversightHome.test.jsx` and `OfficeStaffHomePage.test.jsx` pass unchanged.

## 6. Admin, finance-handling officer, officer without finance

### Findings that shape the design

- `/admin/dashboard` already returns `balance`, `budget {allocated, spent, remaining}` (approved budgets of the selected semester only, spending summed per budget through `TermDigest::expenseByBudget`), `forecast`, `payments_to_verify`, `tasks {open, overdue}`, `events`. It has no monthly series.
- `/officer/dashboard` returns `tasks` (null when the position or ticked areas do not reach it), `events`, `finance {balance, payments_to_verify}` (null unless `canHandleFinance()`), no series.
- `GET /financial-dashboard` (`FinancialAccountabilityController::dashboard`) has only all-time totals and the last 10 transactions, no month breakdown. It is read only for this task and is NOT changed and NOT called by the Graphs view.
- Forecast versus actual already exists: `GET /forecasts/accuracy` (`FinancialForecastController::accuracy`, roles ADMIN, SBO_OFFICER, DEPARTMENT_HEAD) returns per organization `backtest.rows[{ period, predicted_income, predicted_expense, actual_income, actual_expense }]` and `backtest.metrics.income.n`. Client service `getForecastAccuracy(params)` in `financeService.js` and the table logic in `components/finance/ForecastAccuracy.jsx` already exist. No server work for that chart.

### Endpoints

`GET /admin/dashboard?graphs=1` (`AdminDashboardController::index`) adds `graphs: { finance }`.
`GET /officer/dashboard?graphs=1` (`AdminDashboardController::officer`) adds `graphs: { tasks, events, finance }`, each block null exactly when the existing block is null (the same `$allows(...)` and `canHandleFinance()` tests, so nothing is revealed that the page could not open).

`finance` block (a private method `financeGraphs(int $organizationId, Request $request)` used by both):

| Key | Type | Query |
| --- | --- | --- |
| `by_month` | list of `{ period, income, expense }` (money) | `Transaction::where('organization_id', $organizationId)` (the model's global scope already keeps archived entries out; a test proves an archived entry is excluded), `transaction_date` in the window, grouped by `SUBSTR(transaction_date,1,7)`; `type` income and expense sums; same ledger rules as the Ledger screen, so cash advance movements are included exactly as the Balance is |
| `income_by_category` | list of `{ category, total }`, at most 6 | income in the window grouped by `category`, top 5 by total, the rest folded into one `{ category: 'Other', total }` |
| `budgets` | list of `{ id, title, allocated, spent }`, at most 5 | the same approved-and-selected-semester budget query `approvedBudget()` builds (refactor it into a small private method returning the query so the aggregate and this list can never disagree), top 5 by `allocated_amount`, `spent` through `TermDigest::expenseByBudget` |

Budget money rule: only budgets with `submission_status = 'approved'` count as available; spending is summed per budget. The `budgets` list obeys it; a test includes a pending and a rejected budget that must not appear.

Officer-only blocks:

| Key | Type | Query |
| --- | --- | --- |
| `tasks.by_status` | `{ pending, in_progress, completed, overdue }` ints | the officer's own tasks, with the same assignee expression `officerTasks()` uses, grouped by `status` |
| `tasks.completed_by_month` | list of `{ period, completed }` ints | the officer's tasks with `status = 'completed'` and `completed_at` in the window, grouped by `SUBSTR(completed_at,1,7)` |
| `events.by_month` | list of `{ period, events }` ints | the events the officer handles (extract the "named on personnel or holding an unfinished task" predicate from `upcomingEvents()` into a private `handledBy($query, $schoolId)` and use it in both), status approved, ongoing, completed, `start_time` in the window |

### Client

Service: change `getAdminDashboard` and `getOfficerDashboard` in `client/src/services/adminDashboardService.js` to accept `params` (`(params) => api.get('/admin/dashboard', { params, cache: false })`). The Overview keeps calling them with no argument, so existing `toHaveBeenCalledWith` assertions stay valid; check both test files before changing.

New files:

- `client/src/pages/roles/admin/FinanceGraphs.jsx`: `FinanceGraphs({ finance, budgetSummary })` draws the money charts from a `finance` block and owns the forecast panel's own request. Used by the Admin and by a finance officer, so there is one implementation.
- `client/src/pages/roles/admin/AdminGraphs.jsx`: default export, requests `getAdminDashboard({ graphs: 1 })`, KPI row and `FinanceGraphs`.
- `client/src/pages/roles/officer/OfficerGraphs.jsx`: default export, requests `getOfficerDashboard({ graphs: 1 })`; renders only the blocks that arrive non null.

Admin KPIs: "Balance" (`balance`, `peso`; change = this month net against last month net, `kpiChange(net(this), net(last), { format: peso })`), "Income this month" (`kpiChange`, `higherIsBetter: true`), "Expenses this month" (`higherIsBetter: false`), "Budget used" (`budget.spent / budget.allocated` as a percent, context `₱spent of ₱allocated approved`; "No approved budget yet" when allocated is 0).

Admin and finance officer charts (`FinanceGraphs`):

| Panel | Component | Reads |
| --- | --- | --- |
| "How much came in and went out each month?" (span 2) | `ColumnChart` grouped, series Income (`success`) and Expense (`danger`), `valueFormat={peso}`, `axisFormat={compactPeso}` | `graphs.finance.by_month`; empty "No money was recorded in the last 6 months." |
| "How much of the approved budget is used?" | one `Meter` for the aggregate (`budget.spent` of `budget.allocated`) then one `Meter` per entry of `finance.budgets` | `budget` (existing) and `graphs.finance.budgets`; empty "No approved budget yet. A budget counts once it is approved." |
| "Where does the money come from?" | `Donut`, `centerLabel="Income"`, `valueFormat={peso}` | `graphs.finance.income_by_category`; empty "No income was recorded in the last 6 months." |
| "Is the forecast close to what happened?" (span 2) | `TrendChart` with the four series built exactly as `ForecastAccuracy.chartSeries` does (predicted lines `variant: 'forecast'`, actual lines default), `yFormat={peso}`; below 640px the chart is hidden (its axis text is unreadable on a phone, as `ForecastAccuracy` already decides) and the last 3 months show as a small visible table instead | `getForecastAccuracy()`, first `data[]` entry `backtest.rows`; panel has its OWN request so it uses `ChartPanel status` loading and error; empty "Not enough finished months to compare yet." when `backtest.metrics.income.n < 3` |

Officer without finance (and the non-finance part of a finance officer): KPIs "Your open tasks" (`tasks.open`, context overdue as the overview does), "Completed this month" (`kpiChange` on `tasks.completed_by_month`, `higherIsBetter: true`), "Upcoming events" (`events.total` from the existing `events` block; link to the calendar), plus "Balance" when `finance` arrives. Charts:

| Panel | Component | Reads |
| --- | --- | --- |
| "What is the state of my tasks?" | `Donut`, `centerLabel="Tasks"` | `graphs.tasks.by_status` (Pending, In progress, Completed, Overdue, tones neutral, brand, success, danger); empty "You have no tasks yet." |
| "How many tasks did I finish each month?" | `ColumnChart` single series | `graphs.tasks.completed_by_month`; empty "You finished no tasks in the last 6 months." |
| "How many events did I handle each month?" | `ColumnChart` single series | `graphs.events.by_month`; empty "No events you handle in the last 6 months." |
| the four `FinanceGraphs` panels | as above | only when `graphs.finance` is non null |

When every block is null the officer Graphs view shows the same restricted `EmptyState` the Overview shows ("No areas are open to your position yet").

### Tests

Server: new `server/tests/Feature/AdminDashboardGraphsTest.php`: admin gets `graphs.finance` for their own organization only (another organization's transactions excluded); archived transaction excluded; months zero filled oldest first; categories folded to 5 plus Other; only the approved budget is listed (pending and rejected are not) with per-budget spending; officer without finance gets `finance: null`; officer with finance and the finance area ticked gets it; officer whose profile lacks the tasks area gets `tasks: null`; officer's events are only those they handle; old responses unchanged without the flag; student gets 403.
Client: `AdminGraphs.test.jsx`, `FinanceGraphs.test.jsx` (forecast panel loading, empty under 3 months, error with retry, mobile table), `OfficerGraphs.test.jsx` (each null combination), `AdminHomePage.graphs.test.jsx`, `DashboardPage.graphs.test.jsx`. `AdminHomePage.test.jsx`, `AdminHomePage.setup.test.jsx` and `DashboardPage.test.jsx` pass unchanged.

## 7. Student

Questions: what do I owe and what have I paid, how often do I show up, is there a vote waiting for me.

### Endpoint

Fees: no server change. `GET /invoices` already returns, per invoice, `amount_due`, `amount_paid` (approved payments) and `remaining_balance`; the Overview's `loadFees` already sums them. Election: no server change. `GET /student/feed` (`StudentFeedController`) already returns `sidebar.active_election` with `has_voted`, `title`, `end_time`, `id`.

Attendance: `GET /attendance/personal-summary?graphs=1&per_page=1` (`EventController::personalAttendance`, route already `throttle:api-read` + `role:STUDENT`). The existing response (`summary {attended, missed, rate}`, `records`, `pagination`) is unchanged and gains:

| Key | Type | Query |
| --- | --- | --- |
| `graphs.by_month` | list of `{ period, attended, missed }` ints | the same base query as the summary (own `user_id`, events of `memberOrganizationIds()`, event status approved, ongoing, completed), joined to `events`, grouped by `SUBSTR(events.start_time,1,7)` in the window; attended = present + late, missed = absent, excused rows count in neither (as the summary does); qualify `attendances.status` after the join to avoid an ambiguous column |

### Client

New `client/src/pages/roles/student/StudentGraphs.jsx` (default export). `StudentHomePage.jsx` gains the wiring: the existing `CurrentSemesterHome` is left untouched, `StudentHomePage` becomes a small component that returns `<ClosedSemesterHome />` unchanged when `viewsClosedSemester('STUDENT')`, else the section 1 wrapper with the switch. Three independent requests (the Overview's own pattern, via `useBlock`: export `useBlock` and `ElectionCard` from `StudentHomePage.jsx` as named exports, an additive change, or copy the 15 line hook into the graphs file; do not alter their behaviour): `getInvoices`, `getPersonalAttendance({ graphs: 1, per_page: 1 })`, `getStudentFeed(1, 20)`. Each panel has its own loading, empty and error.

| Block | Component | Reads |
| --- | --- | --- |
| KPI "Fees owed" | `KpiTile`, `peso`, link `/dashboard/finance/statement-of-account` | sum `remaining_balance` |
| KPI "Fees paid" | `KpiTile`, `peso` | sum `amount_paid` |
| KPI "Attendance rate" | `KpiTile`, value `${rate}%` or "No events yet" | `summary.rate`; change `kpiChange(rateThisMonth, rateLastMonth)` from `by_month` only when both months have attended + missed above 0, else no change row |
| KPI "Election" | `KpiTile`, value "Open" or "None", context title and closing date | `sidebar.active_election` |
| "How much of my fees have I paid?" | one `Meter`, value paid, limit paid + owed, `format={peso}`, `tone` success when owed is 0, otherwise neutral (the default tone would turn red at 100 percent, which is the good outcome here) | invoices; empty "No fees have been charged to you." |
| "How often have I attended events?" | `Donut`, `centerValue` `${rate}%`, `centerLabel="Attended"`, segments Attended (success), Missed (danger) | `summary`; empty "No attendance has been recorded for you yet." |
| "Which months did I attend?" (span 2) | `ColumnChart stacked`, Attended success, Missed danger | `graphs.by_month`; empty "No events with attendance in the last 6 months." |
| "Is there a vote waiting for me?" | text panel in `ChartPanel` (not a chart): election title, "Voting closes <date>", then "Vote submitted" with a ShieldCheck icon, or a `Button` "Cast vote" to `/elections/<id>/vote`; empty "No election is open." | feed |

The Overview already shows fees and the election card; the Graphs view repeats them only as the progress bar and the vote panel.

### Tests

Server: new `server/tests/Feature/PersonalAttendanceGraphsTest.php` modelled on `PersonalAttendanceSummaryTest`: by_month counts attended (present and late) and missed (absent) per event month, zero filled; another student's, a foreign organization's, a planning event's and an excused record are excluded; the summary and records are unchanged; without the flag `graphs` is absent; non students get 403.
Client: `StudentGraphs.test.jsx` (each panel's loading, empty, error, numbers; Meter tone success at 100 percent) and `StudentHomePage.graphs.test.jsx` (default overview, `?view=graphs`, closed semester shows no switch and no graphs request, switching). `StudentHomePage.test.jsx` passes unchanged (its three-section count holds because the switch is a div).

## 8. States, layout, accessibility (all roles)

- Loading: KPI row of `SkeletonStat`, each panel a `role="status"` skeleton with sr-only "Loading <title>". Never a spinner alone, never fake numbers.
- Empty: a one-line reason inside the panel, written per chart above. A panel is empty when its data is all zero or the list is empty, not when a request fails.
- Error: one `ErrorState` ("Your graphs could not load", retry) for single-request views; the panel-level error only for panels with their own request (admin forecast, the three student blocks). The retry button is 44px (`Button`).
- Focus: the switch and every chart column or segment is a tab stop with the global `focus-visible` ring; tooltips appear on focus as well as hover.
- Disabled: nothing in the Graphs view is a disabled control. The switch has no disabled state.
- Findability: the switch is the first control on every home page, same place, same two words. The `view` query survives a copy of the address.
- Mobile (390px): switch full width, KPI row two columns, panels one column, ColumnChart columns share the width (6 columns), Donut stacks its legend under the ring, TrendChart hidden below 640px in favour of a table. 42 to 44px touch targets: switch 44px, retry 44px, KPI links are the `Stat` link blocks (taller than 44px).
- Tablet: two columns. Desktop: the same two columns inside the page width (no third column).
- Accessibility: every panel has `aria-labelledby` its heading (ChartPanel), a one-sentence sr-only `summary` with the key numbers, and the chart kit's own sr-only data table and per-element labels. Status is carried by text (legends, tooltips, tables), never by colour alone.
- Cognitive load: at most 4 KPI tiles and 4 panels per role; one question per panel; no panel repeats another's number.

## 9. SQL shapes and plan status

Measured 2026-12-06 on the production database (MySQL 8.0.46, not MariaDB, so `ANALYZE FORMAT=JSON` does not exist; `EXPLAIN ANALYZE` and `EXPLAIN FORMAT=JSON` were used). The SQL was captured from the controllers with `DB::listen` (sqlite feature run, identifiers re-quoted for MySQL, Carbon bindings rendered as `Y-m-d H:i:s` in Asia/Manila), the placeholders were filled with real production ids (organization 2, the busiest: 15 transactions, 5 events, 3 approved budgets; officer 900007 with 5 tasks; dean 940001; student 2300247; the semester window 2026-07-01 to 2026-12-31), and each statement was run read only from a script as `www-data`. Evidence: `D:/Claude/scratch/hiusa-t047-walk/explain-results.json` (full SQL and plan trees) and `captured-sql.json`.

**Read this first.** Production holds almost no data (organization_applications 0 rows, events 5, approval_requests 10, transactions 15, budgets 4, tasks 16, attendance 9). At that size the optimizer prefers a scan or an in-memory temporary table whatever the indexes are, so the figures below prove the SQL runs and uses the intended indexes where it has a reason to; they do not prove the plan at thousands of rows. No scaled copy was measured (no local MySQL was available and a scratch schema on the live instance was ruled out).

| Fragment | r_total_time_ms (EXPLAIN ANALYZE top node) | Wall ms, median / max of 30 runs | Access per table | Filesort / temporary |
| --- | --- | --- | --- | --- |
| 1 sao applications by month | 0.050 | 0.42 / 0.50 | `organization_applications` ALL (0 rows; `organization_applications_status_index` exists, not chosen) | temporary |
| 2 sao organizations JOIN colleges, ORDER BY active DESC, name LIMIT 8 | 0.116 | 0.50 / 0.53 | `colleges` ALL (5 rows), `organizations` ref `organizations_college_id_index` | filesort and temporary |
| 2b sao approval_requests by status | 0.015 | 0.39 / 0.45 | ref `approval_routing_index` | temporary |
| 3 dean events IN-list by month | 0.051 | 0.47 / 0.54 | `events` range `events_status_start_index` | temporary |
| 4 dean pending approvals by entity_type | 0.035 | 0.47 / 0.51 | `approval_requests` ref `approval_status_role_index` | temporary |
| 5a admin transactions by month | 0.080 | 0.51 / 0.55 | `transactions` ref `transactions_org_archived_index` | temporary |
| 5b admin income by category, ORDER BY total DESC | 0.074 | 0.49 / 0.54 | `transactions` ref `transactions_org_archived_index` | filesort and temporary |
| 6a admin approved budgets (semester scope) ORDER BY allocated_amount DESC LIMIT 5 | 0.056 | 0.51 / 0.55 | `budgets` ref `budgets_organization_id_index`, `events` eq_ref PRIMARY (the two `exists` of the semester scope) | filesort |
| 6b expenseByBudget (3 ids) | 0.046 | 0.43 / 0.47 | `transactions` index `transactions_budget_id_foreign` (full index scan of 15 rows) | none |
| 7a officer tasks by status | 0.033 | 0.38 / 0.43 | `tasks` ref `tasks_assigned_status_index` | none |
| 7b officer tasks completed by month | 0.018 | 0.41 / 0.45 | `tasks` ref `tasks_assigned_status_index` | temporary |
| 7c officer handledBy (OR of two IN subselects) events by month | 0.842 (slowest) | 0.64 / 0.75 | `events` ref `events_organization_id_index`; `event_personnel` single-row covering lookup on `event_personnel_event_id_user_school_id_unique` (dependent subquery, 5 loops); `tasks` ref `tasks_assigned_status_index` materialized once | temporary |
| 8 student attendance JOIN events by month | 0.037 | 0.52 / 0.55 | `attendance` ref `attendance_user_id_foreign`, `events` eq_ref PRIMARY | temporary |

Timeouts to compare with: per-request statement timeout `performance.database.statement_timeout_seconds` is 30 s on production (`DatabaseStatementTimeout`), PHP `max_execution_time` is 30 s, MySQL `max_execution_time` is 0 (unlimited) and `innodb_lock_wait_timeout` 50 s; there is no connection pool, each request holds one PHP-FPM connection. The slowest fragment (7c, 0.84 ms inside the server, 0.75 ms worst wall) is about 1/35,000 of the 30 s budget.

Reading the plans for growth (reasoning from the plan shapes and the existing indexes, not measured):

- Every grouped read is bounded by an index on its tenant key (`organization_id`, `assigned_to`, `user_id`, `college_id`, `status`+`start_time`, `status`+`required_role`), so rows read grow with one organization, one person or one college, not with the table. The `SUBSTR(...)` group expression is never indexable; it only groups the already filtered rows, hence the temporary table, which holds at most 6 groups.
- 1: a full scan at 0 rows is the optimizer's choice for an empty table; the `status` index exists and the `IN (...)` plus date range returns a handful of applications a year. Re-check once it holds a few hundred rows.
- 5a and 5b: `transactions_ledger_read_index (organization_id, archived_at, transaction_date, type, amount)` covers these reads, but at 15 rows the optimizer used `transactions_org_archived_index`. At thousands of rows it should switch; this is the one to re-run first.
- 6b: the full index scan is a tiny-table artefact; `budget_id IN (<at most 5 ids>)` is a range on `transactions_budget_id_foreign` once the ledger is large. Re-check with the ledger above a few thousand rows.
- 7c: the OR of two `IN (subselect)` is evaluated per event of the organization (dependent subquery on the unique `event_personnel` key), so cost is the organization's event count, not the table's. It is already the existing `upcomingEvents()` shape.

Shapes each fragment is spliced into:

| Slice | Fragment | Shapes it is spliced into |
| --- | --- | --- |
| sao | `organizations` student scope `GROUP BY lifecycle_status` | positive; no ORDER BY or LIMIT |
| sao | `organization_applications WHERE status IN (...) AND submitted_at BETWEEN ? AND ? GROUP BY SUBSTR(submitted_at,1,7)` with `CASE`/`SUM` | positive range filter; group expression is not indexable, the range is |
| sao | `organizations JOIN colleges ... GROUP BY college_id ORDER BY active DESC, name LIMIT 8` | positive, ORDER BY and LIMIT |
| sao | `approval_requests WHERE required_role = 'SUPER_ADMIN' AND requested_at BETWEEN ? AND ? GROUP BY status`, and the all-time pending count | positive; existing index `(status, required_role)` |
| dean | `events WHERE organization_id IN (<ids>) AND status IN (...) AND start_time BETWEEN ? AND ? GROUP BY SUBSTR(start_time,1,7)` | positive, `IN` list of a college's organization ids |
| dean | `approval_requests` pending grouped by `entity_type` with the approvals index scope; `organization_applications WHERE college_id = ? AND status = 'pending_dean'` count | positive |
| admin | `transactions WHERE organization_id = ? AND transaction_date BETWEEN ? AND ? AND archived_at IS NULL GROUP BY SUBSTR(transaction_date,1,7)` | positive; also `GROUP BY category ORDER BY total DESC LIMIT` for the donut |
| admin | approved budgets (`SemesterScope::budgets` with its `whereHas`/`orWhere`) `ORDER BY allocated_amount DESC LIMIT 5`, then `expenseByBudget(ids)` | positive with ORDER BY and LIMIT; the budget scope is an existing shape |
| officer | `tasks WHERE organization_id = ? AND assigned_to = ? GROUP BY status`; `... completed_at BETWEEN ... GROUP BY SUBSTR(completed_at,1,7)`; events with the `handledBy` predicate (two `IN (subselect)` alternatives joined by OR) grouped by month | positive; the OR of two subselects is the one to EXPLAIN, it is an existing shape from `upcomingEvents()` |
| student | `attendances JOIN events ... WHERE attendances.user_id = ? AND events.organization_id IN (<member orgs>) AND events.status IN (...) AND events.start_time BETWEEN ... GROUP BY SUBSTR(events.start_time,1,7)` | positive; replaces the `whereHas` subquery with a join for this grouped read only |

Also check `server/tests/Feature/ApiPerformanceProtectionTest.php` (it lists `/api/system/overview` at line 157): the slice that touches an endpoint named there must read what the test asserts and keep it green.

## 10. Build order and verification commands

The four slices are independent (distinct files; the shared kit is already in place). Merge order does not matter.

- Vitest (always four workers, from the client project; `npm --prefix ... exec vitest` runs from the wrong root and misses the jsdom config, so use the script): `node C:/BSIT/PrimeAiWork/_tooling/local-lane/run-digest.mjs --name <label> -- npm --prefix C:/BSIT/React/Hiusa-FULL/client run test:unit -- <file paths relative to client> --maxWorkers=4`
- Lint: `... -- npm --prefix C:/BSIT/React/Hiusa-FULL/client run lint`
- PHP: `... -- env -C C:/BSIT/React/Hiusa-FULL/server php artisan test --filter <TestName>`
- Never `git add`, commit or stash; never `cd` inside a compound command; no em or en dashes in any text.

Planner verification already done: `DashboardViewSwitch.test.jsx` 9 of 9; `ChartPanel.test.jsx` (ChartPanel, kpiChange, KpiTile), `ColumnChart.test.jsx` and the charts barrel test pass (21 files, 166 tests across `src/components/dashboard` and `src/components/charts`); `MonthWindowTest` 5 of 5; eslint clean on the new client files.

## 11. Open items for Jade or the orchestrator

1. Currency sign: the app prints `₱1,234.00`; the brief says "PHP x,xxx.xx". The Graphs view uses the app formatter.
2. The six-month window is not tied to the top-bar semester (a trend crosses semesters), while the Overview KPIs are semester scoped. Titles say "last 6 months" so the two are never confused.
3. The ProcessTracker and the office staff checklist are hidden in the Graphs view (Overview-only), because the existing tests forbid anything between the tracker and the KPI row and Graphs is opt-in.
4. `OfficeStaffHomePage` moved to the dean slice (section 1).
5. No chart for "pending endorsements over time": a queue has no honest past series in the data (only current state), so the dean sees what waits now by kind, not a fabricated history.
6. A line over the columns is supported by `ColumnChart` but not used: income minus expense can go negative and the chart clamps negatives. A balance trend would need a signed axis.
