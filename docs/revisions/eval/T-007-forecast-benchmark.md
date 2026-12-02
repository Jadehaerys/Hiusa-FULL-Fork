# T-007 Forecast hold-out benchmark on the pre-reset database (seed and test entries)

Result in one line: on the pre-wipe database (seed and test entries, not an organization's records) the rolling-origin hold-out scored 0 months on its first run (30 November 2026) and 1 month, November 2026, on its second run (1 December 2026, a fresh restore of the same snapshot). One month is not a benchmark, so forecast accuracy on an organization's own records is not yet established (the database scored holds seed and test entries), and nothing in this note may be quoted as an accuracy rate. The ledger is too short and holds seed and test entries, so the model is not proven good or bad. The system now measures accuracy automatically as finished months accrue (the `ForecastAccuracy` view and `forecast:backtest`; see "What would change this").

Raw outputs (all under D:/Claude/scratch/hiusa-r28/eval/):

- `t007-backtest.txt` : console output of `php artisan forecast:backtest --json=...` (run 1, 30 November 2026)
- `t007-backtest.json` : full result written by the same command (run 1)
- `t007-backtest-dec01.txt` : console output of the second run (run 2, 1 December 2026)
- `t007-backtest-dec01.json` : full result of run 2 (`generated_at` 2026-12-01T00:20:25+08:00)
- `t007-dataset.txt` : read-only dataset description (counts per organization and month)
- `t007-cashadv.txt` : cash advance rows and months after the cash advance exclusion
- `t007-scoped-months.txt` : months after the same filters `ForecastModel::populatedMonths` applies (archived and cash advance entries out)
- `t007-parity-test.log` : run of `ForecastBacktestTest` (10 passed, 145 assertions)
- `run-t007.sh`, `t007-dataset.php`, `t007-cashadv.php`, `t007-scoped-months.php` : the exact commands and read-only queries

## Dataset

- Source: backup `predeploy-reset-20261128T145903Z`, restored locally into database `hiusa_restore` on the throwaway MariaDB at 127.0.0.1:3307. Nothing was run against production or port 3306.
- Provenance check I could do: the file `D:/Claude/scratch/hiusa-r28-plans/predeploy-reset-20261128T145903Z.sql.gz` decompresses to the same md5 (7a1b3ef846113aacb52047de1013a35f) as `dump.sql` in that folder. I did not re-compare the contents of `hiusa_restore` row by row against that dump, and no restore log exists. The restore report of 2 December 2026 (`D:/Claude/scratch/hiusa-evidence-1202/restore-report.md`) closes the link between the file and the database: the sql.gz on the server (1640621 bytes, md5 `106c4d0cb6712828068706fd15358366`) has the same md5 as both local copies, the decompressed md5 equals the value above, and the fingerprint of `hiusa_restore` matches. The same report found that 12 of the 18 ledger rows are identical to rows of the seeders and 6 are test entries, so none is identifiable as an organization record.
- Run 2 source (1 December 2026): a fresh restore of the same snapshot into a second database, `hiusa_t007_ledger`. Its transaction fingerprint, saved in `D:/Claude/scratch/hiusa-r28/eval/t007-provenance.txt` (check run 2026-11-30T16:31:01Z, which restored `predeploy-reset-20261128T145903Z.sql.gz`, 1640621 bytes, `gzip -t` ok, into `hiusa_t007_ledger` and compared it with `hiusa_restore`), is 18 rows summing 102413.00 from 2026-08-01 to 2026-11-27 with maximum id 21, identical to the fingerprint of `hiusa_restore` used in run 1. The same file shows an identical sha256 (17706c202ae5983d98f944262a756af0b5ca9d215319c3e3846d24eb5947f6df) over every transaction row (id, amount, type, transaction_date, organization_id, ordered by id) in both databases, and identical counts of users (35), orders (3) and audit logs (85). What I could also check in saved files: `t007-dataset.txt` (made on `hiusa_restore`) shows 18 transactions dated 2026-08-01 to 2026-11-27, and its monthly sums (income 18500.00, 10000.00, 15000.00 and 9005.00; expense 0.00, 12500.00, 0.00 and 37408.00) add to 102413.00, which is also 52505.00 income plus 49908.00 expense in `t008-real-facts.txt`. The saved console output of run 2 does not print the database name, and the code revision run 2 used is not recorded; the rerun on f7f33a9a on 2 December 2026 reproduces its output.
- Organizations in the database: 11 (`t007-dataset.txt`). Organizations with ledger entries: 1 (PSITS-CCS, id 2). The other 10 have 0 transactions.
- Transactions in the database: 18 (6 income, 12 expense), dated 2026-08-01 to 2026-11-27. 5 of the 18 are archived and are excluded by the model's `not_archived` global scope, leaving 13 (`t007-scoped-months.txt`).
- Cash advances: `cash_advances` has 0 rows and `cash_advance_repayments` has 0 rows (`t007-cashadv.txt`), so excluding cash advance movements removed nothing. The exclusion is still applied by the code (`excludingCashAdvances()` in `ForecastModel::populatedMonths`).
- Months with entries for PSITS-CCS after those filters (`t007-scoped-months.txt`):

| Month | Entries | Income | Expense |
|---|---|---|---|
| 2026-08 | 1 | 18500.00 | 0.00 |
| 2026-09 | 2 | 10000.00 | 12500.00 |
| 2026-10 | 1 | 15000.00 | 0.00 |
| 2026-11 (unfinished, never scored) | 9 | 9005.00 | 37300.00 |

So 3 finished months with entries.

## Method

- Command: `forecast:backtest` for all organizations with ledger entries, current month taken as 2026-11 in Asia/Manila in run 1, so the last finished month was 2026-10. In run 2 the system date was 2026-12-01 (`generated_at` 2026-12-01T00:20:25+08:00), so November 2026 was finished and could be scored.
- Rolling origin, one month ahead. For each finished month t the trend is fitted on the months with entries up to t - 2 (a forecast made in month t - 1 skips its own unfinished month, as the endpoint does), cut to the same 12 month reach, and its answer for t is compared with what the books show for t. A month is scored only when the window holds at least 2 months with entries (`ForecastBacktest::MIN_RECORDED_MONTHS`).
- The fitted model is the system's own PHP ordinary least squares, `ForecastModel::localForecast`, with the same clamp at zero. `FinancialForecastController` line 97 calls the Python service first when at least 2 months are recorded and falls back to `localForecast` otherwise, so this benchmark measures the PHP fallback engine (`engine: php-fallback`), not the Python path. If production answers come from the Python service, those answers are not what is scored here.
- Parity proof that the backtest row equals what the endpoint answered: test `test_the_backtest_row_equals_what_the_forecast_endpoint_answered_for_that_month` in `server/tests/Feature/ForecastBacktestTest.php`. It passed in this worktree (`t007-parity-test.log`, 10 passed, 145 assertions). That test proves the two code paths agree; it says nothing about accuracy.
- Metrics: error is predicted minus actual. MAE is the mean absolute error. MAPE leaves out months whose actual is zero and reports how many it left out. WAPE is summed absolute error over summed absolute actuals.
- Baselines on the same window: "repeat last month" (the last month of the fitted series) and "repeat mean" (the mean of the whole fitted series).

## Results

Run 1, copied from `t007-backtest.txt` (30 November 2026):

| Organization | Side | Months (n) | MAE | MAPE % | MAPE months | WAPE % | Repeat last month MAE | Repeat mean MAE |
|---|---|---|---|---|---|---|---|---|
| PSITS-CCS | income | 0 | n/a | n/a | 0 | n/a | n/a | n/a |
| PSITS-CCS | expense | 0 | n/a | n/a | 0 | n/a | n/a | n/a |
| All (pooled) | income | 0 | n/a | n/a | 0 | n/a | n/a | n/a |
| All (pooled) | expense | 0 | n/a | n/a | 0 | n/a | n/a | n/a |

The JSON (`t007-backtest.json`) agrees: `"rows": []` for PSITS-CCS and `"n": 0` on every metric, including the pooled block. MAPE excluded zero months: 0, because there are no scored months to exclude from.

Why n is 0, from the code and the months above: the first finished month with entries is 2026-08, and every later month is only scored if at least 2 earlier months with entries sit at or before t - 2. 2026-10 would need 2026-08 and one more month at or before 2026-08, and only 2026-08 exists. 2026-09 and 2026-08 have even less. 2026-11 is the first month that would qualify (window 2026-08 and 2026-09), but it is the unfinished current month and the backtest never scores it (`test_the_unfinished_current_month_is_never_scored`). By the rule in the code, the first score can appear once 2026-11 is over and counted in December, and it will be a single month. Run 2 confirmed this: it scored one month.

### Run 2, 1 December 2026 (one month scored)

Copied from `t007-backtest-dec01.txt` and `t007-backtest-dec01.json`, database `hiusa_t007_ledger` (see Dataset):

| Organization | Side | Months (n) | MAE | MAPE % | MAPE months | WAPE % | Repeat last month MAE | Repeat mean MAE |
|---|---|---|---|---|---|---|---|---|
| PSITS-CCS | income | 1 | 9005 | 100 | 1 | 100 | 995 | 5245 |
| PSITS-CCS | expense | 1 | 200 | 0.54 | 1 | 0.54 | 24800 | 31050 |
| All (pooled) | income | 1 | 9005 | 100 | 1 | 100 | 995 | 5245 |
| All (pooled) | expense | 1 | 200 | 0.54 | 1 | 0.54 | 24800 | 31050 |

The one scored month is 2026-11 (`rows` and `latest_holdout` in the JSON). MAPE excluded zero months: 0. The pooled rows equal the PSITS-CCS rows because PSITS-CCS is the only organization with entries. The JSON gives the row behind the table (error is predicted minus actual):

| Side | Predicted | Actual | Error | Repeat last month | Repeat mean |
|---|---|---|---|---|---|
| income | 0.00 | 9005.00 | -9005.00 | 10000.00 | 14250.00 |
| expense | 37500.00 | 37300.00 | 200.00 | 12500.00 | 6250.00 |

The two baseline columns are the JSON `baseline` values. They equal the September 2026 totals and the mean of the August and September 2026 totals in the table of months above (September income 10000.00 and expense 12500.00; mean income 14250.00 and mean expense 6250.00), which is the window a forecast made in October from data through September uses.

What the one month shows:

- Expense: the model's answer was 200 away from the actual (MAE 200, MAPE 0.54%), against 24800 for repeat last month and 31050 for repeat mean.
- Income: the model's answer was 0.00 against an actual of 9005.00 (MAE 9005, MAPE 100%), against 995 for repeat last month and 5245 for repeat mean. The model clamps its answers at zero (see Method).
- So on this one month the model was closer than both baselines on expense and further than both on income. A single month on each side cannot say whether either result is typical, so this note makes no claim that the forecast beats, matches or loses to either baseline.

Caveats that apply to run 2, stated plainly:

1. n = 1 month on each side is not a benchmark. Each MAE, MAPE and WAPE above is one error, not a rate.
2. November's actuals stop at 2026-11-27, the last transaction date in the snapshot (`t007-dataset.txt`), because production was reset on 2026-11-28 (the backup is `predeploy-reset-20261128T145903Z`). The scored actual is a part-month.
3. Only one of the eleven organizations (PSITS-CCS) has any ledger history, so the pooled figure is one organization's figure.
4. A forecast for month t is generated during month t - 1 from data through t - 2. That is why the earlier months (August, September and October 2026) cannot be scored and November is the first month that can.
5. The scored engine is the PHP fallback, as in run 1. The Python service path was scored separately on 2 December 2026 (commit f7f33a9a, the same ledger and the same one fold) and 48 of 48 compared fields were identical to the PHP result (`D:/Claude/scratch/hiusa-evidence-1202/python-forecast-score.md`), so it adds no accuracy information of its own.

## Interpretation

- Does the OLS beat the two naive baselines? Not answerable. Run 1 scored 0 months. Run 2 scored 1 month and the result is split: closer than both baselines on expense (MAE 200 against 24800 and 31050) and further than both on income (MAE 9005 against 995 and 5245). With n = 1 on each side, no claim that the forecast beats, matches or loses to "repeat last month" or "repeat mean" can be made from this ledger.
- Sample size: the pre-reset database (seed and test entries) holds 13 live entries for one organization over 4 calendar months (3 of them finished at the time of run 1; November was finished by run 2). The first month is now scored, and n = 1 per organization cannot support an error rate. A defensible MAE or MAPE needs many more scored months per organization (the backtest reports n beside every figure so a reader can see it).
- Concentration: only one of the 11 organizations has any entries, so a pooled figure would also be one organization's figure, not a college-wide result.
- A trend line fitted on 2 or 3 monthly totals has almost no degrees of freedom. These totals also swing from 0 to 18500.00 in income and from 0 to 12500.00 in expense from month to month, which is the kind of series where "repeat mean" is hard to beat; this is a reason for caution, not a measured result.
- What an officer should use the forecast for: a rough, labelled placeholder to start a conversation about next month's budget, always read together with the number of recorded months it was fitted on and the engine that produced it. Treat it as unvalidated.
- What an officer should not use it for: approving or refusing a budget, setting a collection target, committing funds, or reporting it to the adviser or the panel as an accuracy figure. Do not quote any MAE, MAPE or WAPE for this system as an accuracy rate. Run 1 produced none. The single month of run 2 (income MAE 9005, expense MAE 200) is one data point on a part-month ledger and may be quoted only with n = 1, the date and both baselines, never as accuracy.
- Answer to Panel 2, question 2 ("How accurate is the financial forecast, and why should an officer use it to plan spending?"): forecast accuracy on an organization's own records is not yet established (the database scored holds seed and test entries). One scored month is not a benchmark. An officer should use the forecast only as the labeled placeholder described above.
- Synthetic scale data (`hiusa_scale`, 450018 rows) exists on the same server for performance work. It is generated, not real student finance, and no result from it is used or implied here.

## What would change this

- Re-run `php artisan forecast:backtest` once the live ledger (or an officer-supplied historical ledger with consent and without personal data) holds at least 4 finished months with entries per organization, so each organization has scored months; report n, MAE, MAPE with excluded zero months, WAPE and both baseline MAEs again from that run's own output.
- The Python service path, which `generate()` tries first, was scored on 2 December 2026 on the same fold: 48 of 48 compared fields identical to the PHP result (`D:/Claude/scratch/hiusa-evidence-1202/python-forecast-score.md`). The group still decides whether the paper reports it, given that it matches the PHP result.
- The system now measures accuracy by itself: the `ForecastAccuracy` view (`client/src/components/finance/ForecastAccuracy.jsx` in the r28 worktree; whether it is deployed is not confirmed here) and `forecast:backtest` score each finished month as it accrues, so the number of scored months grows without a manual benchmark. The figures quoted for the paper should come from that output once it holds more than one month.
