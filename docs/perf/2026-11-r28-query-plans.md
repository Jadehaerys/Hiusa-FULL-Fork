# Query plans for the r28 dashboard, allocation and forecast request paths (2026-11-30)

Each statement is the SQL the app really builds: the request path was run through the Laravel kernel code (controller or service), the statements captured with `DB::listen`, and every `select` re-run under `ANALYZE FORMAT=JSON` (MariaDB 10.4.32) and `EXPLAIN ANALYZE` (MySQL 8.0.42). Times are the warm run, in milliseconds.

## Setup

Both servers were throwaway instances on this machine with their own data directories (MariaDB on 127.0.0.1:3307, MySQL on 127.0.0.1:3308). Production, and the 3306 instance, were not touched.

The database was first restored from `predeploy-reset-20261128T145903Z` (the pre-wipe backup) and migrated with the repo's migrations. That ledger holds 18 transactions, 4 budgets and 4 events, which is too small for a plan to mean anything, so a copy of it was scaled up with synthetic rows and `ANALYZE TABLE` run on every table before measuring:

| Table | Rows |
|---|---|
| transactions | 450,018 (150,018 in organization 2, the largest; the rest spread over 59 organizations; 2% archived; 2% cash advance releases, 1% repayments) |
| budgets | 1,204 (20 per organization, 70% approved) |
| events | 1,804 (30 per organization) |
| orders | 60,003 (20,000 in organization 2) |
| cash_advances / cash_advance_repayments | 9,000 / 4,500 |

Every figure below is from synthetic volume except where it says "restored ledger". The error figures `forecast:backtest` printed on the synthetic copy are not accuracy results and must not be quoted as such.

Production reports `MySQL 8.0.46` in its dump header, while `2026-11-hierarchy-query-plans.md` says MariaDB 10.4.32 is the version production runs. Both engines were measured here, so the plans hold for either; the doc that names the engine should be corrected after someone checks `select version()` on the server.

## Comparison with the timeout

The repo sets no database statement timeout. The ceilings that apply are PHP's `max_execution_time` (30 s under php-fpm by default) and the web server's read timeout (60 s by default). The slowest single statement measured after the changes is 611 ms (the forecast read for a 150,000-entry organization, MySQL), about 50 times under 30 s. No statement reads `transactions` or `orders` by full table scan.

## Results

`Nodes` is the access path on `transactions`. "Before" is the same statement without migration `2026_11_30_000002` (the new index) or the grouped `ForecastModel` read.

| Path | Statement | MariaDB | MySQL 8 | Nodes after |
|---|---|---|---|---|
| T-005 `BudgetAllocationPreview`, organization 2, semester picked | `LedgerScope::totals` with `excludingCashAdvances` and the semester date filter | 59.7 (before 149.7) | 70.1 (before 297) | covering range scan on `transactions_ledger_read_index`, 29,347 of 150,018 rows; two cash advance probes read 9,000 and 4,500 rows once |
| same | approved budgets with the event or `created_at` branch | 0.13 | 0.17 | `budgets_organization_id_index`, 24 rows, primary key lookups on `events` |
| same | `Budget::figuresFor` spent sum and income sum | 25.5 and 20.1 | 47.3 and 10.4 | `transactions_budget_id_foreign` range over 4 budget ids, 7,511 rows |
| same | pending `allocated_amount` sum | 0.04 | 0.07 | `budgets_organization_id_index`, 24 rows |
| same, organization 104 (about 5,000 entries) | totals | 4.4 (before 13.5) | 6.1 | covering range scan, 993 rows |
| T-006 `ForecastModel::populatedMonths`, organization 2, no lower bound | grouped by month | 255 statement, 283 request, 28 MB (before 4,338 request, 290 MB) | 611 statement, 529 request, 28 MB | `transactions_organization_id_index` (MySQL) or the covering index (MariaDB), 142,333 rows read once: no date lower bound exists to narrow it |
| T-006, every student organization of college 1 (12 organizations) | 12 grouped reads | 345 request, 28 MB (before 8,390, 298 MB) | 829 request, 28 MB | as above |
| T-004a `CollegeOrganizationController::dashboard`, dean of college 1 | transactions joined to budgets, grouped by organization, for the approved budgets of 12 organizations | 26.1 | 39.2 | `transactions_budget_id_foreign` ref per budget, primary key lookups on `budgets` |
| same | `coalesce(end_time, start_time)` event count and next three | 0.16 and 0.29 | under 1 | `events_feed_lookup` range, 182 rows |
| same | returned reports and budgets counts | 0.01 and 0.24 | under 1 | index range, 244 budget rows |
| same, whole request | | 56 | 72 | 16 statements |
| T-004b `AdminDashboardController::index`, organization 2 | balance | 24.8 (before 140) | 25.9 | covering range scan |
| same | `TermDigest::expenseByBudget` | 10.0 | 15.9 | `transactions_budget_id_foreign` ref |
| same | `paymentsToVerify` (admin form, with the `or`) | 24.0 | 22.8 | `orders_organization_id_index`, 20,003 rows read and filtered |
| same, whole request | | 67 | 82 | 16 statements |
| T-004b `officer`, organization 2, officer named on 3 events and holding 8 tasks | upcoming events with the `or` of two `in` subqueries, count and list | 0.08 and 0.06 | 0.07 and 0.07 | `events_feed_lookup` range, 17 rows; both subqueries by `user_school_id` and `assigned_to` indexes |
| same | balance, `paymentsToVerify` (officer form) | 16.0, 16.5 | 41.2, 24.9 | as above |
| same, whole request | | 42 | 41 | 13 statements |

## What changed because of the plans

1. `ForecastModel::populatedMonths` loaded every entry of the organization as an Eloquent model and grouped it in PHP: 4.3 s and 290 MB for 150,000 entries, and the accuracy page repeats it for every organization the reader sees (8.4 s for the 12 organizations of one college). It now sums income and expense per month in one grouped read. The date filters also stopped wrapping the column in `DATE()` (`transaction_date < 'Y-m-d 00:00:00'` keeps the same rows and can use an index).
2. Every ledger total read all of an organization's entries and discarded the ones outside the semester (150,018 rows read for 29,347 wanted). Migration `2026_11_30_000002_add_organization_date_index_to_transactions` adds `transactions_ledger_read_index` on `(organization_id, archived_at, transaction_date, type, amount)`: the date narrows the range and the sum is answered from the index. `transactions_org_archived_index` is now a prefix of it and could be dropped in a later migration; it was left alone here.
3. The MySQL run first used a table scan of `transactions` for the `Budget::figuresFor` sums. That was stale statistics after the bulk load, not the query: after `ANALYZE TABLE` it used `transactions_budget_id_foreign`. InnoDB recalculates statistics on its own on a live database, but a backup restored into a new server should be analyzed before anyone trusts its timings.

## Left as measured

`paymentsToVerify` reads every order of the organization through `orders_organization_id_index` and filters the status in memory: 22 to 25 ms at 20,003 orders in one organization. It is well under the ceiling at any realistic order count, so no index was added.

## Read-only commands on the restored ledger

| Command | Database | Result |
|---|---|---|
| `ledger:reconcile --json` | restored ledger (MariaDB, after the r28 migrations) | exit 0, 13 passed, 0 failed across 5 checks; order_receipts 2/0, duplicate_receipts 8/0, invoice_payments 0/0, report_totals 0/0 (not stored), budget_remaining 3/0 |
| `forecast:backtest --json` | restored ledger | exit 0; one organization (PSITS-CCS), 0 scored months on both sides: the ledger has 3 finished months (August to October), and a scored month needs two months of history ending two months before it |
| `ledger:reconcile --json` | synthetic copy | exit 1, 30,840 failures, all `budget_remaining` on synthetic budgets whose stored remaining amount was never made to match the generated ledger; expected, and not a finding about real data. 20.5 s for 450,018 entries |
| `forecast:backtest --json` | synthetic copy | exit 0 in 1.9 s for 60 organizations; the printed errors are of synthetic data |
