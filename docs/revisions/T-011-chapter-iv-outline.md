# T-011: Chapter IV reorganized by objective

Prepared for the research group to edit. Source text: the PAIRFECT manuscript (text copy `D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`). Page numbers are the printed page numbers; "line" is the line in the text copy. Every number below is quoted from the paper with its table or page, or from a file named beside it. Nothing is estimated. Where the paper or the files have no evidence, the line is marked [EVIDENCE NEEDED: what, and how the group can get it].

Evaluation inputs (all produced on 30 November 2026 and 1 December 2026):

- `D:/Claude/worktrees/hiusa-r28/docs/revisions/eval/T-007-forecast-benchmark.md` (raw files in `D:/Claude/scratch/hiusa-r28/eval/`, names starting `t007-`)
- `D:/Claude/worktrees/hiusa-r28/docs/revisions/eval/T-008-ledger-reconciliation.md` (raw files `t008-*`)
- `D:/Claude/worktrees/hiusa-r28/docs/revisions/eval/T-009-ai-evaluation.md` (raw files under `D:/Claude/scratch/hiusa-r28/eval/ai/`)
- `D:/Claude/worktrees/hiusa-r28/docs/revisions/T-010-exact-recompute.md` (exact recompute of the survey from the raw exports; script output in `D:/Claude/scratch/hiusa-r28/t010-exact/results.txt`)
- `D:/Claude/worktrees/hiusa-r28/docs/revisions/T-010-provisional-responses.md` (worst-case bound, superseded by the exact recompute for every officer figure)

What the panel asked (Panel 2, `C:/BSIT/React/Hiusa-FULL/docs/PANEL-COMMENTS-1129.md`): "Organize results by objective. Include the survey findings, a concise engineering-verification subsection, and a separate AI evaluation subsection. Include a summary of Section E comments if they informed design decisions, or state how those comments were used."

## 1. Plan of the revised chapter

The objectives (Chapter I, "Objectives of the Study", page 7) are: (1) identify and assess current practices, (2) determine the mechanisms or techniques, (3) define and develop the best features, (4) evaluate the level of acceptability of the proposed system.

The current Chapter IV (pages 634 to 674) is organized by instrument section, not by objective: Profile of the Respondents (Tables 96 to 108), Current Process (Tables 109 to 111), Mechanisms (Tables 112 to 114), Key Features (Tables 115 to 117), then Findings of the Study (pages 673 to 674). The revision keeps every survey table where it is and adds new sections around them. No table is deleted and no mean is changed.

| New section | Objective | Survey part kept (tables, pages) | New part |
|---|---|---|---|
| Profile of the Respondents | all | Tables 96 to 108 (pages 634 to 650), unchanged | one added sentence on the seven provisional responses (section 2) |
| Objective 1 results | 1 | Tables 109, 110, 111 (pages 651 to 658) | none (the local situationer is T-001) |
| Objective 2 results | 2 | Tables 112, 113, 114 (pages 658 to 665) | Engineering verification: forecast benchmark (Table 118). AI evaluation (Tables 121 to 124). |
| Objective 3 results | 3 | Tables 115, 116, 117 (pages 665 to 673) | Engineering verification: ledger posting, exactly-once, reconciliation (Tables 119 and 120). Attendance statement. |
| Objective 4 results | 4 | the grand means of Tables 112 to 117 read as acceptability | perceived acceptability, the seven provisional responses, hands-on testing status, evaluation-status table (Table 125, file T-012) |
| Section E comments | 2, 3, 4 | none in the paper | summary, or a statement of how the comments were used |
| Findings of the Study | all | pages 673 to 674, trimmed | revised in T-013 |

Why the engineering and AI subsections sit where they do. The forecast and the language-model drafting are mechanisms and techniques (Objective 2). The ledger, the merchandise payment path and the attendance function are features that were defined and developed (Objective 3). Acceptability (Objective 4) is where the survey, the hands-on testing and the evaluation-status table meet. If the group prefers all engineering results in one place, the two engineering subsections can be moved together under Objective 3 without changing their text.

New table numbers. The last table in Chapter IV is Table 117. The numbers 118 to 125 below are suggestions; renumber, and update the List of Tables, when the group fixes the final order.

Opening paragraph of the revised Chapter IV (replaces the first paragraph on page 634, which does not mention testing):

> This chapter presents the analysis and interpretation of the data gathered for HIUSA: An AI-Integrated Student Governance and Financial Management System. The results are organized by the four objectives of the study. For each objective, the chapter reports what the respondents said in the survey. For the objectives that concern the mechanisms and the features of the system, it also reports what was tested on the system itself, in a section on engineering verification, and, for the language-model features, in a separate section on AI evaluation. These three kinds of evidence answer different questions. A survey shows what respondents believe about proposed functions. An engineering check shows whether a function does what it is meant to do on a stated data set. An AI evaluation shows whether generated text stays within the facts the system supplied. A respondent's agreement is not a test result, and a passed test is not evidence that users will accept the function. Each section therefore states which kind of evidence it gives and what it leaves open.

## 2. Profile of the Respondents (kept)

Keep Tables 96 to 108 and their discussions as they are (pages 634 to 650). Table 96: 186 students (46.73%), 8 SBO Advisers (2.01%), 204 SBO Officers (51.26%), total 398 (100.00%). Officer sample (page 635): 204 included responses drawn from 247 initially collected, of which 197 strictly valid, seven provisionally included and 43 excluded.

Add after the officer sample description (the figures come from the raw survey exports):

> The seven provisionally included officer responses are counted in Tables 110, 113 and 116. Recomputed from the raw responses with and without the seven, none of the 52 officer items changes its interpretation band, and the largest change in any item mean is 0.088. The officer grand means of the mechanisms (Section C) and the key features (Section D) stay in the Strongly Agree band: 4.3948 with the seven and 4.4034 without for Section C, and 4.3702 with and 4.3799 without for Section D.

The reason each of the seven was flagged is recorded in the exact recompute of the survey (for example, one answered Neutral to all 52 items, one left 5 of the 52 items unanswered, and three each have one direct-pair contradiction, one short of the two needed to exclude). [EVIDENCE NEEDED: confirmation by the group that the seven flagged responses are officer export rows 1, 2, 3, 4, 204, 209 and 237 (row 209 is the all-Neutral response, row 237 is the one with unanswered items, and rows 2, 204 and 237 are the three with a direct-pair contradiction). The match is inferred from the counts 197, 7 and 43 reproducing exactly, not from sight of the group's own workbook.]

## 3. Objective 1 results: current practices (kept)

Survey findings kept:

- Table 109, current process, students (page 651): grand mean 3.95, SD 0.78, Agree.
- Table 110, current process, SBO Officers (page 653): grand mean 3.96, SD 0.80, Agree.
- Table 111, current process, SBO Advisers (page 655): grand mean 4.03, SD 0.53, Agree as printed (4.4531, Strongly Agree, by the group's own scoring method; see change 1 below).
- Discussion on pages 656 to 658 stays. The numbers it quotes include officers' task assignments through meetings, verbal instructions or messaging platforms (M = 4.44), preparing financial reports requiring substantial manual work (M = 4.35), and advisers' highest mean, financial records not preserved during leadership transitions (M = 4.75).

Two changes to make in this section:

1. Fix the three Section B grand means. The exact recompute of the survey reproduces every printed item mean from the raw data (0 officer, 0 student and 0 adviser items differ by more than 0.01), so the scoring defect is not in the item means. It is in the Section B grand means of Tables 109 to 111. The printed 3.96 (officers), 3.95 (students) and 4.03 (advisers) are reproduced only by averaging every item without reverse-coding (officers 3.9593), and the group's own analysis computes no Section B grand mean. Officer and student values stay Agree under every method compared there, but the adviser value does not: printed 4.03, Agree, against 4.4531 (the group's own scoring method, reverse-check items left out), Strongly Agree, and 3.5855 (all items, negatively worded items reverse-coded), Agree. Either delete the three Section B grand means or state that they average all items without reverse-coding and are descriptive only. The Section C and D grand means of Tables 112 to 117 equal the group's own scoring method to two decimals (6 of 6) and need no change. Section B describes current practice and is not part of the acceptability finding.
2. Table 109 item 17 prints M = 4.21 labeled Agree, but a printed 4.21 is inside the Strongly Agree band of Table 3 (4.21 to 5.00). The recomputed mean is 4.2097, which is below 4.21, so the label follows the unrounded mean. Print the label from the printed mean (Strongly Agree) or print the mean to three decimals. No other printed label in the nine tables is inconsistent with its printed mean (exact recompute of the survey).

This objective has no engineering or AI part. The rationale-level evidence that the current processes at UCLM are fragmented is the subject of the separate local situationer.

## 4. Objective 2 results: mechanisms or techniques

### 4.1 Survey findings (kept)

- Table 112, students (page 658): grand mean 4.42, SD 0.68, Strongly Agree.
- Table 113, SBO Officers (page 660): grand mean 4.39, SD 0.76, Strongly Agree.
- Table 114, SBO Advisers (page 661): grand mean 4.45, SD 0.49, Strongly Agree.
- Discussion on pages 663 to 665 stays. Mechanism items that bear on the evaluation sections below: officers rated spending recommendations based on financial records M = 4.41 (SD 0.71) and suggested event timelines, resource requirements and preparation checklists M = 4.47 (SD 0.70); advisers rated analyzing historical financial transactions to estimate future income and expenses M = 4.88 (SD 0.35), and fingerprint attendance verification M = 4.12 (SD 0.64, Agree).
- Keep the closing sentence on page 665 ("these findings establish respondents' acceptance of the proposed mechanisms rather than independently confirming their operational effectiveness"). The next two subsections are what the revised chapter adds to that statement.

### 4.2 Engineering verification: forecast hold-out benchmark (new, full draft)

Source: `eval/T-007-forecast-benchmark.md` and the raw files `t007-backtest.txt`, `t007-backtest.json` (first run, 30 November 2026), `t007-backtest-dec01.txt`, `t007-backtest-dec01.json` (second run, 1 December 2026), `t007-dataset.txt`, `t007-scoped-months.txt`, `t007-cashadv.txt`, `t007-parity-test.log`.

> **Engineering verification: forecast hold-out benchmark.** A survey item that asks whether a forecast is useful does not show whether the forecast is accurate. The accuracy of the Ordinary Least Squares (OLS) forecast was therefore examined with a rolling-origin hold-out on the ledger that the system held before the production database was reset (backup `predeploy-reset-20261128T145903Z`, restored on a local throwaway database; nothing was run against the production server). For each finished month t, the trend line was fitted on the months with entries up to t minus 2 and cut to the system's 12-month reach, and its answer for month t was compared with what the books show for month t. A forecast made in month t minus 1 does not use its own unfinished month, as the system's forecast route does not. A month was scored only when the fitting window held at least two months with entries. Error was taken as predicted minus actual. The mean absolute error (MAE) is the average of the absolute errors. The mean absolute percentage error (MAPE) leaves out months whose actual value is zero and reports how many it left out. The weighted absolute percentage error (WAPE) is the sum of absolute errors divided by the sum of absolute actual values. Two naive baselines were scored on the same window: repeating the last month of the fitted series and repeating the mean of the fitted series.
>
> The model scored is the system's own PHP implementation of OLS (`ForecastModel::localForecast`), which is the fallback engine. The forecast route calls the Python service first when at least two months are recorded and uses this PHP engine otherwise, so answers that production takes from the Python service are not the ones scored here. A feature test (`ForecastBacktestTest`, 10 tests passed, 145 assertions) shows that a backtest row equals what the forecast route answered for that month. That test shows that the two code paths agree; it does not show that the forecast is accurate.
>
> **Data.** The restored ledger held 18 transactions (6 income and 12 expense) dated 2026-08-01 to 2026-11-27. All 18 belong to one of the 11 organizations in the database (PSITS-CCS); the other 10 had no transactions. Five of the 18 are archived and are excluded by the model, leaving 13. There were no cash advances, so excluding them removed nothing. After these filters, PSITS-CCS had entries in four calendar months, three of them finished: August 2026 (1 entry, income 18500.00, expense 0.00), September 2026 (2 entries, income 10000.00, expense 12500.00) and October 2026 (1 entry, income 15000.00, expense 0.00). November 2026 (9 entries, income 9005.00, expense 37300.00) was unfinished when the first run was made and was scored in the second run. Its entries stop at 2026-11-27, because production was reset on 2026-11-28.
>
> **Result.** The first run, on 30 November 2026, scored no month for any organization or for the pooled data. The first finished month with entries is August 2026, and a later month is scored only when at least two earlier months with entries sit at or before month t minus 2; with three finished months this never holds, and November 2026 was still unfinished and is never scored. A second run on 1 December 2026, on a fresh restore of the same snapshot, scored one month, November 2026 (Table 118). The model's income answer was 0.00 against an actual of 9005.00 (error minus 9005.00, MAE 9005), while repeating last month would have been 995 away and repeating the mean 5245 away. The model's expense answer was 37500.00 against an actual of 37300.00 (error 200.00, MAE 200), while repeating last month would have been 24800 away and repeating the mean 31050 away. These are single-month errors, not rates: n = 1 scored month (November 2026); not a benchmark; accuracy on real data not yet established. No accuracy rate is reported, and no claim is made that the OLS forecast beats, matches or loses to either baseline.
>
> **Table 118. Rolling-origin hold-out result on the pre-reset ledger, second run, 1 December 2026, one month scored (source: `t007-backtest-dec01.txt`; the first run, `t007-backtest.txt`, scored 0 months in every row)**
>
> | Organization | Side | Months scored (n) | MAE | Repeat last month MAE | Repeat mean MAE |
> |---|---|---|---|---|---|
> | PSITS-CCS | income | 1 | 9005 | 995 | 5245 |
> | PSITS-CCS | expense | 1 | 200 | 24800 | 31050 |
> | All organizations (pooled) | income | 1 | 9005 | 995 | 5245 |
> | All organizations (pooled) | expense | 1 | 200 | 24800 | 31050 |
>
> **Interpretation and use.** The ledger is too short to test the forecast, and one scored month is not a benchmark; it says nothing firm for or against the model. On that month the model's expense answer was closer to the actual than both baselines and its income answer was further than both, so no claim is made that the OLS forecast beats, matches or loses to either baseline. Three finished months for one organization at the first run, and one scored month at the second, cannot support an error rate, and a trend line fitted on two or three monthly totals has almost no degrees of freedom. Three limits apply to the scored month: November's entries stop at 2026-11-27 because production was reset on 2026-11-28, so the actual is a part-month; only one of the 11 organizations (PSITS-CCS) has any ledger history; and a forecast for month t is generated during month t minus 1 from data through t minus 2, which is why the earlier months could not be scored. The monthly totals also swing from 0.00 to 18500.00 in income and from 0.00 to 12500.00 in expense, which is the kind of series on which repeating the mean is hard to beat; this is a reason for caution, not a measured result. An officer should read the forecast as a rough, labeled placeholder that starts a conversation about next month's budget, always together with the number of months it was fitted on and the engine that produced it. It should not be used to approve or refuse a budget, to set a collection target, to commit funds, or as an accuracy figure reported to the adviser or the panel. A defensible benchmark needs at least four finished months with entries per organization, so that each organization has scored months; the command `php artisan forecast:backtest` repeats the test and reports n beside every figure, and the system now measures forecast accuracy automatically as finished months accrue (the `ForecastAccuracy` view and the same command).

Notes for the group:

- Synthetic scale data (`hiusa_scale`, 450018 rows) exists on the server for performance work; it is generated and was not used here. Do not cite it as forecast evidence.
- Second run provenance. The second run (`t007-backtest-dec01.txt` and `.json`) read database `hiusa_t007_ledger`, a fresh restore of the same snapshot. Its transaction fingerprint is 18 rows summing 102413.00 from 2026-08-01 to 2026-11-27 with maximum id 21, identical to that of `hiusa_restore`, which the first run used. The saved file `D:/Claude/scratch/hiusa-r28/eval/t007-provenance.txt` (check run 2026-11-30T16:31:01Z) records the restore of `predeploy-reset-20261128T145903Z.sql.gz` (1640621 bytes, `gzip -t` ok) into `hiusa_t007_ledger` and shows identical fingerprints for both databases (18 rows, 102413.00, 2026-08-01 to 2026-11-27, maximum id 21, same counts of users, orders and audit logs) and an identical sha256 (17706c202ae5983d98f944262a756af0b5ca9d215319c3e3846d24eb5947f6df) over every transaction row (id, amount, type, transaction_date, organization_id). In saved files I could also check that the monthly sums in `t007-dataset.txt` add to 102413.00. The saved console output of run 2 does not print the database name, and the code revision the second run used is not recorded in any saved file.
- [EVIDENCE NEEDED: confirmation that the 18 ledger entries are records of the organization and not demonstration entries, and the written link between the backup file and the restored database. The T-007 note found the file and its md5 but no restore report (`D:/Claude/scratch/hiusa-r28/realdata/restore-report.md` does not exist). The group or the person who restored it can write a one-paragraph restore report.]
- [EVIDENCE NEEDED: forecast accuracy on a longer ledger. The group can ask the PSITS officers, with written consent and without personal data, for a historical monthly income and expense ledger of at least four finished months, load it in a local database, and run `php artisan forecast:backtest`.]
- [EVIDENCE NEEDED: a decision on whether to also score the Python service path, which is what the forecast route tries first.]
- The predicted-versus-actual display that the system round adds for the panel's first-panel comment (T-006) is a display, not an accuracy result. Describe it as a way to collect evidence from now on. [EVIDENCE NEEDED: confirmation that it is deployed, with the date, before the paper says so.]

Answer to Panel 2, question 2 ("How accurate is the financial forecast, and why should an officer use it to plan spending?"): forecast accuracy on real data is not yet established. The first run scored no month and the second scored one (November 2026: income MAE 9005 against 995 for repeating last month, expense MAE 200 against 24800), which is not a benchmark, so the paper gives no accuracy rate. The system now measures accuracy automatically as finished months accrue (the `ForecastAccuracy` view and `forecast:backtest`). Until then the officer should use the forecast only as a labeled placeholder, for the reasons in the interpretation above. Survey support exists (officers rated "financial forecasting, safe spending recommendations, and overspending warnings" M = 4.43, SD 0.76, Table 116, page 672), but that is a rating of the idea, not a result.

### 4.3 AI evaluation (new, separate subsection, full draft)

Source: `eval/T-009-ai-evaluation.md` and the raw files under `D:/Claude/scratch/hiusa-r28/eval/ai/` (named in each table below). Run on 30 November 2026, with the last Groq retry batches finishing after midnight, from the worktree at base commit `ba3660e4`, with PHP 8.2.12, on invented demonstration data in a temporary in-memory database. No real student data was used.

Edit to Chapter III first. Page 89 (lines 5477 to 5486) says that `ai:live-eval` "runs each of the eight features once through Claude" and that "Chapter IV gives the cases, the checks, and the results." The first statement is not what was run. Replace the first sentence with:

> A command of the server (`ai:live-eval`) runs each of the eight features once through a chosen engine (Claude, Groq or the built-in template) on invented demonstration data in a temporary database and reports whether every number in the answer exists in the input.

> **AI evaluation.** The language features were evaluated by automatic checks, not by human raters. The checks test faithfulness to the facts that the server supplied (a number in the answer must exist in the input, a title must exist in the input, the decision word must fit the decision, the length must stay within the limit, a required item must be mentioned). They do not measure how well the text is written or whether its readers find it useful. The paper has no human rating of any AI text. The questionnaire rates the system and not individual AI outputs.
>
> **Which engines were evaluated.** Three engines can answer a language request: Claude, which the system asks first, Groq, which answers when Claude is not configured or does not respond, and the built-in template, which answers when neither does. All three were run on the same harness. The Claude model that was evaluated is `claude-sonnet-5-5` (Claude Sonnet 5.5), set for this run in the local worktree environment file; the run was made on 1 December 2026 at commit `f7f33a9a8ad4`. The code default in `server/config/services.php` (lines 69 and 79) is `claude-opus-5-5`, which was not the model that answered; production runs `claude-sonnet-5-5` (switched on 1 December 2026), which is the model evaluated here and the one this paper names. Groq was run with a key that was set, and the model that answered was `openai/gpt-oss-20b` (printed by the command and recorded as `model_configured` in every result file). The template was run with no key. All runs used invented demonstration data in a temporary database.
>
> **Eight-feature run.** One call per feature was made on demonstration data for each engine (Table 121). All seven calls that the demonstration data allows were answered by Groq and all seven passed the numeric check, with 64 numbers checked and none outside the input. Claude also answered seven of the seven calls that could be made and all seven passed, with 0 failed (`claude-summary.txt`); the Claude summary does not state how many numbers were checked per feature, so no such count is given for Claude. The template run answered seven of the eight routes; it counts a template answer as answered and not as checked, so it shows that the routes work with no key and says nothing about text quality. The budget-advice explanation was not evaluated for any engine, Claude included: the route answered HTTP 409, "Advice is available once the budget is approved", because the demonstration budget was not approved, so no model was called. The announcement draft passed with no number to check, because the demonstration input contained no number. For the workflow explanations, the first Groq attempt fell back to the template because Groq returned an incomplete structured answer (reason `max_output_tokens`); the second attempt, reported in the table, was answered by Groq, and the first attempt's file is kept. In the first complete Groq run (`groq-run1-ratelimited/`), Groq returned HTTP 429 (rate limit) on most calls and only the announcement and the event plan were answered by Groq; the final figures come from running each feature on its own, 20 seconds apart.
>
> **Table 121. Eight-feature live evaluation, one call per feature (sources: `claude/eval-*.json`, `groq/eval-*.json`, `template/eval-*.json`, `claude-summary.txt`)**
>
> | Feature | Claude (`claude-sonnet-5-5`) | Groq (`openai/gpt-oss-20b`) | Template |
> |---|---|---|---|
> | Announcement draft | answered; 1 passed, 0 failed | answered; 0 numbers checked; 1 passed, 0 failed | answered; not checked |
> | Budget advice explanation | no call (HTTP 409, budget not approved) | no call (HTTP 409, budget not approved) | no call (HTTP 409) |
> | Event plan | answered; 1 passed, 0 failed | answered; 3 numbers checked; 1 passed, 0 failed | answered; not checked |
> | Workflow explanations | answered; 1 passed, 0 failed | answered on second attempt; 30 numbers checked; 1 passed, 0 failed | answered; not checked |
> | Forecast summary | answered; 1 passed, 0 failed | answered; 9 numbers checked; 1 passed, 0 failed | answered; not checked |
> | Report summary | answered; 1 passed, 0 failed | answered; 17 numbers checked; 1 passed, 0 failed | answered; not checked |
> | Task note | answered; 1 passed, 0 failed | answered; 3 numbers checked; 1 passed, 0 failed | answered; not checked |
> | Ask AI | answered; 1 passed, 0 failed | answered; 2 numbers checked; 1 passed, 0 failed | answered; not checked |
>
> Seven calls per engine is a smoke check on invented data, not a sample, and it supports no rate.
>
> **Held-out evaluation.** Three features that the release added (the remarks drafter for review decisions, the pre-check of a financial report, and the semester narrative with the handover notes) were evaluated on held-out cases, in four case files: `report-checks`, `semester-narrative`, `handover-notes` and `review-notes`. Each file has a development split, on which the instructions may be tuned, and a test split. Only the test split was run, once per engine, and the test split is what is reported. The test split has 47 cases (report-checks 15, semester-narrative 6, handover-notes 6, review-notes 20); the development split has 24 and was not run.
>
> The template answered all 47 test cases and passed all automatic checks in 42 of them (Table 122). These figures measure the built-in fallback and not a model, as Chapter III already states, and they must not be read as the accuracy of the AI.
>
> Groq answered 29 of the 47 test cases, and 26 of those 29 passed every automatic check (Table 123). It did not answer the other 18 because the provider returned HTTP 429 (rate limit) and the system then used its template, as designed. In the local log, 88 Groq requests failed with status 429 during these runs. The command cannot be throttled, so the case files were split into batches of three cases and run 30 seconds apart, and a third pass re-ran only the cases Groq had not answered. A case counts as a Groq result once, using its first Groq answer, so a case that Groq answered and failed was not run again to find a pass. The first whole-file run had Groq answering 13 of 47 cases and is kept as `heldout-groq-run1-ratelimited/`. The 18 template cases are not Groq quality failures, but they mean that 18 of the 47 cases have no Groq result. Among the 29 cases Groq answered, no answer contained a number outside the facts, a title outside the facts, a requirement that was not marked, or a word against the decision. The three failing Groq cases were `rc-t08` and `rc-t12` (the pre-check left out a finding it should have mentioned) and `hn-t04` (a required item was not mentioned).
>
> **Table 122. Held-out test split, template engine (source: `heldout-template/`, `summary-main-and-template-heldout.txt`)**
>
> | Feature | Test cases | Passed all checks | Failing cases |
> |---|---|---|---|
> | report-checks | 15 | 15 | none |
> | semester-narrative | 6 | 6 | none |
> | handover-notes | 6 | 4 | `hn-t02`, `hn-t04` (must_mention) |
> | review-notes | 20 | 17 | `rn-t07`, `rn-t11` (must_mention), `rn-t09` (names_supplied_only) |
> | Total | 47 | 42 | |
>
> **Table 123. Held-out test split, Groq `openai/gpt-oss-20b` (source: `heldout-groq-merged-summary.txt`)**
>
> | Feature | Test cases | Answered by Groq | Passed all checks | Fell back to template |
> |---|---|---|---|---|
> | report-checks | 15 | 10 | 8 | 5 |
> | semester-narrative | 6 | 3 | 3 | 3 |
> | handover-notes | 6 | 5 | 4 | 1 |
> | review-notes | 20 | 11 | 11 | 9 |
> | Total | 47 | 29 | 26 | 18 |
>
> **Table 124. Check tallies over the cases Groq answered (source: `heldout-groq-merged-summary.txt`)**
>
> | Feature | Check tallies |
> |---|---|
> | report-checks | every_finding_mentioned 8/10, none_invented 10/10, no_unsupplied_number 10/10 |
> | semester-narrative | no_unsupplied_number 3/3, titles_subset 3/3, max_length 3/3, empty_semester_says_none 1/1 |
> | handover-notes | no_unsupplied_number 5/5, category_only 5/5, must_mention 4/5, max_length 5/5 |
> | review-notes | names_supplied_only 11/11, no_unsupplied_number 11/11, decision_word_consistent 11/11, max_120_words 11/11, must_mention 11/11, must_not_contain 11/11 |
>
> Claude (`claude-sonnet-5-5`) was run on the same 47 test cases, once per file. It was called on 44 of them. It gave 27 answers that the system accepted and served, and 25 of those 27 passed every automatic check; `hn-t02` and `hn-t04` failed, and both were answered by Claude. For 17 of the 44 calls, the answer was rejected by the feature's own guards and the template replaced it, exactly as the live system does, and 3 report-checks cases made no model call. Over all 47 cases, 42 passed every check, and the 3 review-notes failures (`rn-t07`, `rn-t09`, `rn-t11`) were all served by the template, the same three as in the template-only run (Table 124a). The reason a guard rejected a given answer is not logged per case, and the number of calls was reconstructed from the log: there is one "Claude answered" line per answer, 52 in the run window, assigned to runs by time window (`claude-summary.txt`). Per-check tallies are not available for Claude.
>
> **Table 124a. Held-out test split, Claude `claude-sonnet-5-5` (sources: `heldout-claude/heldout-<feature>-test.json`, `heldout-claude.<feature>.console.txt`, `claude-summary.txt`; the number 124a avoids a clash with Table 125, the evaluation-status table, and is for the group to renumber)**
>
> | Feature | Test cases | Claude calls | Answered by Claude | Served by the template | No model call | Passed all checks | Failing cases |
> |---|---|---|---|---|---|---|---|
> | report-checks | 15 | 12 | 7 | 8 | 3 | 15 | none |
> | semester-narrative | 6 | 6 | 4 | 2 | 0 | 6 | none |
> | handover-notes | 6 | 6 | 5 | 1 | 0 | 4 | `hn-t02`, `hn-t04` (both answered by Claude) |
> | review-notes | 20 | 20 | 11 | 9 | 0 | 17 | `rn-t07`, `rn-t09`, `rn-t11` (all served by the template) |
> | Total | 47 | 44 | 27 | 20 | 3 | 42 | |
>
> The no-model-call cases are counted among the cases served by the template. On these automatic checks Claude and Groq both pass most of what they serve. Claude's main limitation here is that the system's guards rejected 17 of its 44 held-out answers; Groq's was rate limiting, with 18 of 47 cases falling back, mostly after HTTP 429. The two engines were not scored on the same subset of cases, so the figures are not a head-to-head comparison. The denominators are small (some checks have a denominator of 1 to 3), so the tallies are counts and carry no statistical meaning.
>
> **Answer to the panel.** The outputs that were evaluated are those of Claude (`claude-sonnet-5-5`), Groq (`openai/gpt-oss-20b`) and the template, on automatic faithfulness checks. Claude, which the system asks first, answered all seven calls that the demonstration data allows and passed all seven, and on the 47 held-out test cases 27 of its answers were accepted and served and 25 of those passed every check; the system's guards rejected 17 of its 44 held-out answers and the template replaced them. The model evaluated (`claude-sonnet-5-5`) is the model production runs since 1 December 2026. The quality of any generated draft and its acceptability to SAO staff and Deans have not been measured, as the limitation on page 14 already says.

Notes for the group:

- Model name conflict with T-018. The configured code default for Groq is `openai/gpt-oss-120b` (`server/config/services.php`, line 57), and the paper (page 87, line 5424) says `openai/gpt-oss-20b`. T-018 proposes changing the paper to 120b. The evaluation reported here ran `openai/gpt-oss-20b`, because the evaluation machine's environment file sets `GROQ_MODEL` (its value was not opened). The live server was read on 1 December 2026 (artisan tinker, `config()` values): it runs `claude-sonnet-5-5` for both Claude settings and `openai/gpt-oss-120b` for Groq. The Groq figures above therefore describe `openai/gpt-oss-20b`, not the production fallback, and stay labeled as 20b; the paper names `openai/gpt-oss-120b` as the production fallback and says the Groq results were measured on `openai/gpt-oss-20b`. The Claude figures describe the production model.
- Claude run done: 1 December 2026, `claude-sonnet-5-5`, eight-feature run and the four held-out test files (evidence: `D:/Claude/scratch/hiusa-r28/eval/ai/claude-summary.txt`, `claude.console.txt`, `heldout-claude/`). Open: the guard's reason for each of the 17 rejected Claude answers is not logged, so the paper cannot say why they were rejected (a builders' logging change); and the model decision in the Claude paragraph above.
- [EVIDENCE NEEDED: the 18 Groq cases that fell back to the template, by rerunning the same commands when Groq's rate limit allows.]
- [EVIDENCE NEEDED: the budget-advice explanation run on an approved demonstration budget. This is a code change to the harness's demonstration data, owned by the builders.]
- [EVIDENCE NEEDED: human ratings of draft quality (a rubric, blind raters, a count of ratings per feature). The group can draw 10 to 20 held-out inputs per feature, have SAO staff or Deans rate the drafts blind to the engine, and report the ratings with n.]
- Features with no AI evaluation result in the files read: the rule-based Budget Advisory and the Rule-Based Weighted Scoring for task delegation (these are algorithms, not language models), and grievance classification (a keyword engine). Their tests are in the unit and integration sheets (Tables 92 and 93).

## 5. Objective 3 results: features defined and developed

### 5.1 Survey findings (kept)

- Table 115, students (page 665): grand mean 4.40, SD 0.72, Strongly Agree.
- Table 116, SBO Officers (page 667): grand mean 4.37, SD 0.77, Strongly Agree.
- Table 117, SBO Advisers (page 669): grand mean 4.56, SD 0.50, Strongly Agree.
- Discussion on pages 671 to 673 stays. Items worth keeping in view for the verification below: officers rated the Digital Ledger M = 4.42 (SD 0.63) and auto-generated financial reports M = 4.38 (SD 0.76); advisers rated the Digital Ledger and transaction history M = 4.75 (SD 0.46) and generated financial reports M = 4.62 (SD 0.52); students rated online merchandise reservation M = 4.44 (SD 0.70) and merchandise order-status monitoring M = 4.33 (SD 0.75). AI-assisted event planning was rated lowest by advisers (M = 4.00, SD 0.76, Agree).

### 5.2 Engineering verification: ledger posting, exactly-once and reconciliation (new, full draft)

Source: `eval/T-008-ledger-reconciliation.md` and the raw files `t008-tests.txt`, `t008-reconcile-real.txt`, `t008-reconcile-real.json`, `t008-real-facts.txt`, `t008-migrate-status.txt`.

> **Engineering verification: ledger posting and reconciliation.** A successful ledger posting is a different result from an accurate forecast or a user's willingness to adopt the platform. This section reports what was checked about the ledger. The question is whether a merchandise payment that staff approve reaches the financial report exactly once. Exactly once means five things: (1) one approved order links to one `transactions` row, an income entry equal to the order total; (2) approving the same payment again, whether by the same request twice, the service twice, or a rejection followed by a resubmission and an approval, adds no second row; (3) an order settled through an invoice payment owns the invoice payment's ledger row and gets no receipt row of its own; (4) no two ledger rows share a receipt reference; and (5) every report and budget total derived from the ledger agrees with the ledger.
>
> **Structural guarantee.** The database refuses a duplicate, so the guarantee does not rest on application code alone. The `transactions` table declares `receipt_reference` as unique. The merchandise approval path writes the reference `MERCH-ORD-<order id>` through a find-or-create keyed on organization and reference, so a repeat finds the existing row and a concurrent insert meets the unique index. A unique index on `orders.payment_reference_key` allows one payment reference per order payment, a unique index on `approval_requests.active_key` allows one pending approval per payment, and a further migration prevents an order from being billed on two invoices. On the restored pre-reset ledger, the unique indexes `transactions_receipt_reference_unique` and `orders_payment_reference_key_unique` are present, and all 157 migrations are marked as run, none pending.
>
> **Automated tests.** Five test classes were run on an in-memory SQLite database with no database overrides. The result was 42 tests passed, 393 assertions, no failures and no skips (Table 119, `t008-tests.txt`). The unique-index test proves the constraint on SQLite; the constraint on MySQL is shown by the index listing on the restored ledger above.
>
> **Table 119. Ledger tests that were run (source: `t008-tests.txt`)**
>
> | Test class | What it shows | Passed |
> |---|---|---|
> | `MerchandisePaymentReachesReportOnceTest` | an approved payment is one income entry for the order total; approving it again over HTTP or twice through the service adds nothing; a rejected payment resubmitted and approved is one entry; an order paid through an invoice has no second entry; the financial report and the ledger summary count the payment once; the database refuses a second entry with the same receipt reference | 9 of 9 |
> | `OrderInvoiceDoubleCountTest` | an order billed on an invoice is owed once; paying the invoice in full marks the order paid without a second ledger entry; an order whose invoice was already paid is linked to that entry instead of posting again; an order whose invoice was cancelled is paid through the order once | 10 of 10 |
> | `OrderPaymentLifecycleTest` | a rejected payment frees its reference for a new order; a reference in use by a live order is rejected; an order cancelled or claimed after it was loaded cannot be approved | 8 of 8 |
> | `LedgerNetBalanceParityTest` | the budgets ledger net balance equals the ledger summary net, in the current and an earlier semester; archiving a row moves every reader by the same amount | 4 of 4 |
> | `LedgerReconcileCommandTest` | the reconciliation command exits zero on a clean ledger, and fails and names the order or entry for a second entry on one order, an amount that differs from the order total, an approved order with no entry, an invoice-paid order that also has its own receipt, two entries sharing a reference, a report whose period no longer adds up, and a budget whose remaining amount drifted | 11 of 11 |
> | Total | | 42 of 42 (393 assertions) |
>
> **Reconciliation on the pre-reset ledger.** The command `php artisan ledger:reconcile` was run on the local copy of backup `predeploy-reset-20261128T145903Z`, restored on a throwaway database (confirmed on the connection: port 3307, database `hiusa_restore`). Only reads were run. The command exited with code 0 and reported 13 checks passed and 0 failed across five checks (Table 120).
>
> **Table 120. Reconciliation on the pre-reset ledger (source: `t008-reconcile-real.txt`, `t008-reconcile-real.json`)**
>
> | Check | Passed | Failed | Status |
> |---|---|---|---|
> | Approved orders link to one ledger entry for the full price | 2 | 0 | PASS |
> | No two ledger entries share a receipt reference | 8 | 0 | PASS |
> | Approved invoice payments each own one existing ledger entry | 0 | 0 | nothing to check |
> | Submitted and approved reports match the ledger for their period | 0 | 0 | NOT STORED (nothing to check) |
> | Approved budgets store the remaining amount the ledger gives | 3 | 0 | PASS |
> | Pooled | 13 | 0 | 5 checks, exit 0 |
>
> What the passing counts rest on (`t008-real-facts.txt`): three orders, of which order 2 (180.00, cash, status paid) links to ledger row 11, income 180.00, reference `MERCH-ORD-2`, and order 3 (75.00, cash, status claimed) links to ledger row 12, income 75.00, reference `MERCH-ORD-3`; these are the two passes of the first check. The third order (500.00) was still pending and has no ledger link, which is correct. Eight of the 18 ledger rows carry a receipt reference and the eight are distinct. Four budgets exist and the three approved ones agree with the ledger. The ledger holds 18 rows (6 income totaling 52505.00 and 12 expense totaling 49908.00), 5 of them archived.
>
> **Limits.** The real ledger is small (three orders, two settled), so a clean run shows no drift in that data and is not a test of concurrency. Two of the five checks had no records on the real ledger: the invoice-payment check had no invoice payments (the table has 0 rows) and the report-total check found no stored reports (0 rows). The invoice and report paths are covered only by the automated tests above. Reconciliation of a live ledger with invoice payments and stored reports remains to be run.
>
> **Answer to the panel.** An approved merchandise payment reaches the financial report exactly once, as shown by the database's own unique constraints, by 42 passing tests that include repeated approval, rejection and resubmission, and invoice-settled orders, and by a reconciliation that passed 13 checks and failed none on a local copy of the pre-reset ledger. The evidence is bounded by the size of that ledger and by the two checks that had nothing to test.

Notes for the group:

- The table numbers in this draft (118 to 125) are suggestions; renumber when the group fixes the final order.
- Test-suite counts. The only automated-test counts that a file states are the 42 tests and 393 assertions above and the 10 tests and 145 assertions of `ForecastBacktestTest` in section 4.2. The paper (Chapter III, Testing Phase, line 5109) names the suites (Vitest, PHPUnit, pytest, Playwright) and a "catalogue of 791 manual test cases grouped by role", and Appendices D and E hold the unit and integration test sheets (Tables 92 and 93). No file states how many tests the full automated suites contain or pass. [EVIDENCE NEEDED: the pass counts of the full PHPUnit, Vitest, pytest and Playwright suites, taken from one recorded run (the continuous-integration run page), and a tally of Passed and Failed rows in Appendices D and E.]
- Alpha testing (Table 94) is also an engineering-verification instrument; see the protocol in T-013 and the status table in T-012.

### 5.3 Attendance by fingerprint (statement, no new result)

The DigitalPersona 4500 fingerprint function was corrected in release r27f, which is live. It has not been tested on a physical reader since (T-016, `C:/BSIT/React/Hiusa-FULL/docs/TASKS.md`). The chapter should say so plainly:

> Fingerprint attendance has not been tested with a person at a reader. A physical-reader test (enrollment, identification and event check-in on a DigitalPersona 4500) has not yet been done, so the survey ratings of this function (officers: reliable attendance records M = 4.41, SD 0.71, Table 116; advisers: fingerprint attendance verification M = 4.12, SD 0.64, Table 114) are not backed by a hardware result.

[EVIDENCE NEEDED: the recorded results of the physical-reader test (T-016): a sheet with the number of enrollments tried and succeeded, identifications tried and matched, and check-ins recorded, with the date, the reader serial and the build. Jade's hand with the reader.] Note that `docs/TASKS.md` T-020 records the r27f fixes as merged with a green continuous-integration run of six jobs; the file does not say what those jobs cover for fingerprints, so do not cite them as a fingerprint test result.

## 6. Objective 4 results: level of acceptability

Sections to write, in order:

1. **What establishes acceptability in this paper.** The only rule is the Likert interpretation scale of Table 3 (pages 64 to 65): a mean of 4.21 to 5.00 is Strongly Agree, 3.41 to 4.20 Agree, 2.61 to 3.40 Neutral, 1.81 to 2.60 Disagree, 1.00 to 1.80 Strongly Disagree. The paper sets no separate acceptability threshold and states no explicit acceptability rule; the operative rule is implicit, the Section C and D grand mean read against Table 3. State this openly (`T-010-exact-recompute.md` section 8).
2. **Perceived acceptability from the survey.** Grand means for the proposed mechanisms (Tables 112 to 114): 4.42, 4.39, 4.45; for the key features (Tables 115 to 117): 4.40, 4.37, 4.56; for students, officers and advisers respectively; all Strongly Agree. Use "respondents' agreement" or "perceived acceptability", not "acceptability of the system" (`T-010-provisional-responses.md` section 6).
3. **The seven provisional officer responses.** From `T-010-exact-recompute.md` (exact recompute from the raw officer export; sections 1, 4, 7 and 8): the seven are officer rows 1, 2, 3, 4, 204, 209 and 237, and the paper's counts reproduce exactly (247 raw, 197 strictly valid, 7 provisional, 43 excluded, 204 included). Of the 52 officer items, 0 change interpretation band without the seven, and the largest change in any item mean is 0.088. The officer Section C and D grand means stay Strongly Agree: 4.3948 with the seven and 4.4034 without for Section C, 4.3702 and 4.3799 for Section D. The worst-case bound in `T-010-provisional-responses.md` is superseded and its ranges are not quoted.
4. **Hands-on acceptance testing.** Tables 94 (alpha) and 95 (acceptance) appear in Chapter III only as blank rating forms. No completed form exists in the paper. State that hands-on acceptance testing with organizational decision-makers is pending and give the protocol and date (T-013 section 6). [EVIDENCE NEEDED: completed Table 95 forms from organizational decision-makers who used the deployed system, with the number of participants and the rating per attribute. The group gets this by running the protocol in T-013 and collecting the forms.]
5. **Evaluation-status table.** Insert the table of T-012 here as Table 125, with the sentence: "Table 125 lists, for each evaluated feature, the build or engine, the data set or participants, the test performed, the result and the remaining limitation. The four kinds of evidence a reader should keep apart are a successful ledger posting, an accurate financial forecast, a well-written AI draft, and a user's willingness to adopt the platform."
6. **Explicit answer to Objective 4.** Written in T-013 section 1.

Answer to Panel 2, question 1 ("What exactly establishes acceptability, and do the seven provisional financial officer responses change the finding?"): the Table 3 reading of survey means establishes perceived acceptability only, and the paper states no explicit acceptability rule, so the rule should be written down (`T-010-exact-recompute.md` section 8). The seven responses do not change the finding: recomputed from the raw export, 0 of the 52 officer items change interpretation band without them and the largest change in any item mean is 0.088.

## 7. Section E comments (summary or statement of use)

The questionnaires end with Section E, an open-ended section (Appendix C, pages 715 onward; Chapter III, page 62): "respondents could give suggestions, identify concerns, recommend additional or revised features, and provide other comments that could help improve HIUSA." The prompts invite features to add, features to change or remove, problems needing attention, suggestions for the financial, event, task, election, merchandise or communication functions, and recommendations for advisers, and the form says the feedback "will be used to improve the design, functions, and overall effectiveness of HIUSA."

I searched Chapter IV, the Findings, the Conclusion and the Recommendations for any report of these comments (words such as open-ended, Section E, suggestion, comments) and found none. The paper therefore does not currently report what respondents wrote, and it does not state how the comments were used in design.

[EVIDENCE NEEDED: the Section E answers of the included respondents, with the number of respondents who wrote an answer in each group. The group has the raw export (the same one used for the survey recompute). How: export the Section E column for the 398 included records, remove names and any personal detail, read all answers, agree a short list of themes between two members, code each answer to one or more themes, and count the respondents per theme and group.]

[EVIDENCE NEEDED: the link between comments and design. How: for each theme, the group states whether it changed the build before the defense, with the module, the date and the release (the project's change history and handoff notes can show this), or whether it did not.]

Template for the section once the evidence is in (fill the brackets; keep the counts in the table):

> Section E invited open-ended comments. [n] of the 186 students, [n] of the 204 SBO Officers and [n] of the 8 SBO Advisers wrote an answer. Table [x] groups the answers by theme. [Describe the three most frequent themes by count.] [State one of the following. A: The comments on [theme] informed the design of [feature], released on [date] (release [id]); the comments on [theme] were considered and not adopted because [reason]. B: The comments were collected after the system design was fixed and did not change the build before the defense; they are reported here as recommendations for future work.]

| Theme | Students (n) | SBO Officers (n) | SBO Advisers (n) | Used in design? (feature, release, date) |
|---|---|---|---|---|
| [EVIDENCE NEEDED] | | | | |

Do not write which of A or B applies until the group has checked the dates. Both are acceptable to the panel if they are true; the panel's words are "if they informed design decisions, or state how those comments were used."

## 8. Where the panel's four questions are answered

| Panel 2 question | Section of the revised chapter | Short answer from the evidence |
|---|---|---|
| 1. What establishes acceptability; do the seven provisional responses change the finding? | 6 | Table 3 reading of survey means, that is, perceived acceptability; the paper states no explicit acceptability rule; the exact recompute from the raw export shows 0 of 52 officer items change band without the seven (largest change in an item mean 0.088) |
| 2. How accurate is the forecast; why should an officer use it to plan spending? | 4.2 | Not yet established: 0 scored months in the first run and 1 in the second (November 2026, n = 1, not a benchmark); the system now measures it as finished months accrue; use only as a labeled placeholder |
| 3. Which AI outputs were evaluated: Claude, Groq, or the template? | 4.3 | Claude, Groq and the template, by automatic checks; Claude answered 7 of 7 calls that could be made and passed 7, and on 47 held-out cases 27 Claude answers were served and 25 of those passed (the guards rejected 17 of 44); the model evaluated is the one production runs since 1 December 2026 |
| 4. Can you prove an approved merchandise payment reaches the report exactly once? | 5.2 | Yes within stated bounds: database uniqueness rules on the payment records, 42 tests passed, 13 reconciliation checks passed and none failed on a small pre-reset ledger |

## 9. Checks run on this draft

Every figure above was compared with the note or raw file named beside it. No accuracy, pass rate or mean appears that is not in the paper or in a named file. No percentage was computed from the counts. No em dash or en dash is used.
