# T-008 Ledger reconciliation: evidence note

Worktree: D:/Claude/worktrees/hiusa-r28 (reviewed r28 code). Every number below is copied from a raw file under D:/Claude/scratch/hiusa-r28/eval/, named beside it.

## What exactly-once means here

A merchandise payment that staff approve must reach the ledger as one income entry for the order total, no matter how many times the approval is repeated, how many routes lead to it, or whether the order was paid through an invoice. Concretely:

1. One approved order links to one `transactions` row (`orders.transaction_id`), income, amount equal to `orders.total_price`.
2. Approving the same payment again (same request twice, service twice, reject then resubmit then approve) adds no second row.
3. An order settled through an invoice payment owns the invoice payment's ledger row and gets no receipt row of its own.
4. No two ledger rows share a receipt reference.
5. Every report and budget total that is derived from the ledger agrees with the ledger.

## Structural guarantee

The guarantee does not rest on application code alone. The database refuses a duplicate:

- Migration `2026_06_22_144052_create_transactions_table` declares `receipt_reference` as `string(100)->nullable()->unique()`. The merchandise approval path (`OrderFulfillmentService`) writes the reference `MERCH-ORD-<order id>` through `Transaction::firstOrCreate` keyed on organization and reference, so a repeat finds the existing row and a concurrent insert hits the unique index.
- Migration `2026_08_26_000002_add_order_integrity_keys` adds `orders.payment_reference_key` with a unique index (`orders_payment_reference_key_unique`) and `approval_requests.active_key` with a unique index (`approval_requests_active_key_unique`), so one payment reference and one pending approval per payment cannot repeat.
- Migration `2026_08_27_000005_prevent_duplicate_order_invoices` stops an order being billed on two invoices.

The index is present on the restored pre-reset database (D:/Claude/scratch/hiusa-r28/eval/t008-real-facts.txt): `transactions_receipt_reference_unique`, Non_unique 0, column `receipt_reference`; and `orders_payment_reference_key_unique`, Non_unique 0. All 157 migrations on the restored database are Ran, none pending (D:/Claude/scratch/hiusa-r28/eval/t008-migrate-status.txt), so no `migrate` was run.

## Test run (sqlite in memory, no database overrides)

Raw output: D:/Claude/scratch/hiusa-r28/eval/t008-tests.txt. Result line: `Tests: 42 passed (393 assertions)`, `exit=0`. No failures, no skips.

LedgerNetBalanceParityTest (4 of 4 passed)
- the budgets response ledger net balance equals the ledger summary net
- the two agree in the earlier semester too
- archiving a row moves every reader by the same amount
- the budgets ledger summary has the same shape as the summary endpoint

LedgerReconcileCommandTest (11 of 11 passed)
- a clean ledger exits zero and reports every check
- a second ledger entry linked to the same order fails and names both
- a ledger amount that differs from the order total fails and names the order
- an approved order with no ledger entry fails
- an order paid through an invoice that also has its own receipt fails
- two ledger entries sharing a receipt reference fail and are named
- an invoice payment pointing at a missing or shared entry fails
- a submitted report whose period no longer adds up fails
- a report with no saved entries is reported as not stored not failed
- an approved budget whose remaining amount drifted fails and names it
- the organization option limits the checks and the json option writes the result

MerchandisePaymentReachesReportOnceTest (9 of 9 passed)
- an approved payment is one income entry for the order total
- approving the same payment a second time over http adds nothing
- the service approving twice in a row adds nothing
- a rejected payment resubmitted and approved is one entry
- an order paid through an invoice has no second entry
- claiming the order adds no entry
- the financial report counts the payment once in income
- the ledger summary shows the payment once
- the database refuses a second entry with the same receipt reference

OrderInvoiceDoubleCountTest (10 of 10 passed)
- an order billed on an invoice is owed once
- paying the invoice in full marks the order paid without a second ledger entry
- the final invoice payment is refused while the order cannot be fulfilled
- an order with an unpaid invoice cannot be marked paid from the order side
- the approvals queue cannot approve an order billed on an open invoice
- paying the invoice in full also closes the orders pending approval
- an order whose invoice was already paid is linked to that entry instead of posting again
- an order whose invoice was cancelled is paid through the order once
- an order can only be billed for its full total
- only a pending order can be billed on an invoice

OrderPaymentLifecycleTest (8 of 8 passed)
- a rejected gcash payment frees its reference for a new order
- a gcash order needs both the reference and the proof and a cash order needs neither
- a reference in use by a live order is still rejected
- submitting payment for another buyers order looks the same as a missing order
- an approved order comes back with the same details as the order list
- approving an order with no method and no proof records it as cash
- approving an order cancelled after it was loaded is refused
- approving an order claimed after it was loaded is refused

Limit of this evidence: the tests run on sqlite in memory. The unique-index test proves the constraint on sqlite; the constraint on MySQL is shown separately by the index listing on the restored ledger above.

## Reconciliation on the pre-reset database (seed and test entries)

Database: the local copy of the pre-wipe backup `predeploy-reset-20261128T145903Z`, host 127.0.0.1, port 3307, database `hiusa_restore` (confirmed by `@@port` = 3307 and `DATABASE()` = hiusa_restore in t008-real-facts.txt). Command: `php artisan ledger:reconcile --json=...t008-reconcile-real.json` with environment overrides only. Raw outputs: t008-reconcile-real.txt, t008-reconcile-real.json, exit code in t008-reconcile-real.exit (`exit=0`).

| Check | Pass | Fail | Status |
|---|---|---|---|
| Approved orders link to one ledger entry for the full price | 2 | 0 | PASS |
| No two ledger entries share a receipt reference | 8 | 0 | PASS |
| Approved invoice payments each own one existing ledger entry | 0 | 0 | PASS (nothing to check) |
| Submitted and approved reports match the ledger for their period | 0 | 0 | NOT STORED (nothing to check) |
| Approved budgets store the remaining amount the ledger gives | 3 | 0 | PASS |
| Pooled | 13 | 0 | 5 checks, exit 0 |

There are no failures to explain. What the passing counts rest on, from t008-real-facts.txt:

- Orders: 3 in total. Order 2 (organization 2, status paid, 180.00, cash) links to ledger row 11, income 180.00, reference `MERCH-ORD-2`. Order 3 (organization 2, status claimed, 75.00, cash) links to ledger row 12, income 75.00, reference `MERCH-ORD-3`. These are the 2 passes of the first check. Order with 500.00 is still pending and has no ledger link, correctly outside the check.
- Receipt references: 8 of the 18 ledger rows carry one (6 with prefix `HIUSA`, 2 with prefix `MERCH`); the 8 distinct references are the 8 passes, and the unique index makes a duplicate impossible.
- Invoice payments: the table has 0 rows, so that check has nothing to test. This is a gap in what this database can show, not a pass on a real invoice flow; the invoice paths are covered only by the tests above.
- Financial reports: the table has 0 rows, so the report-total check reports NOT STORED, not pass or fail. Report-to-ledger agreement is covered only by the tests above (`the financial report counts the payment once in income`, `a submitted report whose period no longer adds up fails`).
- Budgets: 4 rows, 3 approved; the 3 approved agree with the ledger.
- Ledger: 18 rows, 6 income totaling 52505.00 and 12 expense totaling 49908.00; 5 rows archived.

## Honest limits

- The pre-reset database is small (3 orders, 2 settled). A clean run on it shows no drift in that data; it is not a stress test of concurrency.
- The data are seed and test entries, not an organization's records: 12 of the 18 ledger rows equal seeder rows and 6 are test entries, and the 3 orders are the seeders' demonstration orders (D:/Claude/scratch/hiusa-evidence-1202/restore-report.md, 2 December 2026). The result is a result on that database and not evidence about an organization's money.
- Two of the five checks (invoice payments, report totals) had no rows to test on the pre-reset database.
- Data was not modified. Only reads were run against the restored copy.
- The restore report D:/Claude/scratch/hiusa-evidence-1202/restore-report.md (2 December 2026) closes the link between the backup file and the restored database: the sql.gz on the server has the same md5 as both local copies, and the decompressed md5 equals the T-007 note. The file D:/Claude/scratch/hiusa-r28/realdata/restore-report.md named by the task does not exist. Host, port and database were taken from the T-007 run script D:/Claude/scratch/hiusa-r28/eval/run-t007.sh and confirmed on the connection itself.
