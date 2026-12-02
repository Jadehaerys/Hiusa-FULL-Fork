# T-009: AI evaluation per provider

The Groq and template runs were made on 30 November 2026 (the last Groq retry batches finished after midnight) from the worktree `D:/Claude/worktrees/hiusa-r28` at commit `ba3660e4`, on a local machine with PHP 8.2.12. The Claude run was made on 1 December 2026 (05:33:09 to 05:35:57 PHT) from the same worktree at commit `f7f33a9a8ad4`; the evaluation harness has not changed since commit `08a95bdb` (the commit that added `--engine=groq`), so Claude ran on the same harness as Groq and the template. The live evaluation uses invented demonstration data in an in-memory SQLite database. It never touched a real database, and no real student data was used. No key was printed, copied or written. A rerun of the 18 Groq cases that fell back to the template, and the budget-advice call on an approved demonstration budget, were made on 2 December 2026 from a branch of production commit `f7f33a9a` (sections 4.4 and 5.5; evidence `D:/Claude/scratch/hiusa-evidence-1202/ai-eval-rerun.md`). The 6 cases still served by the template were run once more on 3 December 2026 (local time) with the harness recording the reason for each template answer (section 5.6; evidence `D:/Claude/scratch/hiusa-evidence-1202/ai-eval-rerun-6.md`).

All raw output is under `D:/Claude/scratch/hiusa-r28/eval/ai/`. Every number below is copied from a file named beside it.

## 1. Result in one paragraph

Three engines were run: Claude (`claude-sonnet-5-5`, Claude Sonnet 5.5), Groq (`openai/gpt-oss-20b`) and the built-in template. In the eight-feature run Claude answered all seven calls that the demo data allows and all seven passed the numeric check (`D:/Claude/scratch/hiusa-r28/eval/ai/claude-summary.txt`, `D:/Claude/scratch/hiusa-r28/eval/ai/claude.console.txt`); Groq did the same. On the held-out test split of 47 cases Claude was called on 44. It gave 27 answers that the system accepted and served, and 25 of those 27 passed every automatic check (`hn-t02` and `hn-t04` failed). The other 17 of the 44 answers were rejected by the feature's own guards and replaced by the template, as the live system does; 3 report-checks cases made no model call. Over all 47 cases, 42 passed every check. Groq first answered 29 of 47 cases and 26 of those passed; the other 18 were served by the template, mostly after HTTP 429 (rate limit). The 18 were run again on 2 December 2026: 9 are now answered by Groq (7 passed every check, 2 failed), 3 can never have a model answer (the report-checks explainer makes no model call when there are no findings) and 6 were still served by the template with no HTTP 429 in the log. The 6 were run once more on 3 December 2026 with the reason recorded: Groq answered 2 (both passed every check), and for the other 4 the model answered with HTTP 200 and the application's own guards refused the text (3 by the decision-word guard, 1 by the length guard). Merged, Groq answered 40 of 47 cases and 35 of those passed, and 7 have no Groq result (3 make no model call and 4 were refused by a guard). The budget-advice explanation, which made no call in the first run, was run on an approved demonstration budget on 2 December 2026 and was answered by Groq and by Claude, both passing the numeric check. On these automatic checks Claude and Groq both pass most of what they serve. Claude's main limitation here is that the system's guards rejected 17 of its 44 held-out answers; Groq's was that 18 cases first fell back, mostly after HTTP 429, and 7 still have no Groq result after the reruns (3 with no model call and 4 where a guard refused the model's answer; none because of rate limiting). Nothing here measures how well the text is written: the checks are automatic faithfulness checks, not human ratings.

## 2. Which keys were configured

Checked with `php artisan tinker` after `php artisan config:clear`, printing only set or missing. This check was made on 30 November 2026, before the Claude run, and the Anthropic key was missing then. The Claude run of 1 December 2026 was made after the worktree environment file was set up for it; nothing about the key was printed or copied here.

| Provider | Config key | Result on 30 November 2026 |
|---|---|---|
| Anthropic (Claude) | `services.anthropic.key` | missing (set up for the Claude run of 1 December 2026) |
| Groq | `services.groq.key` | set |

## 3. Models

From `D:/Claude/worktrees/hiusa-r28/server/config/services.php`:

| Setting | Default in the code | Line |
|---|---|---|
| `services.groq.model` (`GROQ_MODEL`) | `openai/gpt-oss-120b` | 57 |
| `services.anthropic.model` (`ANTHROPIC_MODEL`) | `claude-opus-5-5` | 69 |
| `services.anthropic.chat_model` (`ANTHROPIC_CHAT_MODEL`) | `claude-opus-5-5` | 79 |

The model Groq actually used in these runs was `openai/gpt-oss-20b`. The command printed "Engine groq: model openai/gpt-oss-20b" (`D:/Claude/scratch/hiusa-r28/eval/ai/groq-run1-ratelimited.console.txt`, line 1, and `model_configured` in every `eval-*.json` and `heldout-*.json` under the groq folders). That differs from the default in `services.php`, so this machine's environment file sets `GROQ_MODEL`; its value was not opened or copied. The paper names the same model (`openai/gpt-oss-20b`, see `T-018-model-names.md`), so these runs match the paper and not the code default. The Claude run did not use the code default either: `services.anthropic.model` and `services.anthropic.chat_model` were both set to `claude-sonnet-5-5` in the worktree environment file for this run, and the effort was the config default (medium; chat high) (`D:/Claude/scratch/hiusa-r28/eval/ai/claude-summary.txt`, lines 3 to 4). The code default `claude-opus-5-5` was therefore not the model that answered. Production runs claude-sonnet-5-5 (switched on 1 December 2026), which is the model evaluated here and the one this paper names. Groq reasoning effort is `medium` in config; the log shows five requests where Groq rejected that effort and the system retried once at `low` (`D:/Claude/worktrees/hiusa-r28/server/storage/logs/laravel.log`).

## 4. Eight-feature live evaluation (`ai:live-eval`)

Command, per engine: `php artisan ai:live-eval --engine=<engine> --out=<folder>`. One call per feature, on demo data, checking that every number in the answer exists in the input.

### 4.1 Claude

Run on 1 December 2026 with model `claude-sonnet-5-5`. Files: `D:/Claude/scratch/hiusa-r28/eval/ai/claude/eval-*.json`, console `claude.console.txt`, summary `claude-summary.txt`; exit codes in `claude-run.meta.txt` (all 0); script `D:/Claude/scratch/hiusa-r28/eval/run-claude-sonnet.sh`.

| Feature | engine_requested | engine_answered | calls | passed | failed |
|---|---|---|---|---|---|
| announcement | claude | claude | 1 | 1 | 0 |
| budget_advice | claude | no call (HTTP 409) | 0 | 0 | 0 |
| event_plan | claude | claude | 1 | 1 | 0 |
| workflow_explanations | claude | claude | 1 | 1 | 0 |
| forecast_summary | claude | claude | 1 | 1 | 0 |
| report_summary | claude | claude | 1 | 1 | 0 |
| task_note | claude | claude | 1 | 1 | 0 |
| ask_ai | claude | claude | 1 | 1 | 0 |

Totals: 7 features answered by Claude, 7 passed, 0 failed. In this first run `budget_advice` made no call: the advice route returned HTTP 409 on the demo budget, the same for the template and Groq (`template.console.txt`, `groq.budget_advice.console.txt`). It was rerun for Claude and Groq on 2 December 2026 on an approved demo budget (section 4.4). The count of numbers checked per feature is not in `claude-summary.txt`, so it is not given here for Claude.

### 4.2 Template (no model)

Files: `D:/Claude/scratch/hiusa-r28/eval/ai/template/eval-*.json`, console `template.console.txt`.

| Feature | engine_requested | engine_answered | calls | numbers checked | passed | failed |
|---|---|---|---|---|---|---|
| announcement | template | template | 1 | 0 | 0 | 0 |
| budget_advice | template | no call (HTTP 409) | 0 | 0 | 0 | 0 |
| event_plan | template | template | 1 | 0 | 0 | 0 |
| workflow_explanations | template | template | 1 | 0 | 0 | 0 |
| forecast_summary | template | template | 1 | 0 | 0 | 0 |
| report_summary | template | template | 1 | 0 | 0 | 0 |
| task_note | template | template | 1 | 0 | 0 | 0 |
| ask_ai | template | template | 1 | 0 | 0 | 0 |

Passed and failed are zero by design: the command counts a call as passed or failed only when a model answered it, so a template answer is counted in `calls_answered_by_template` and not checked. This run therefore shows that the eight routes work with no key, and says nothing about text quality.

### 4.3 Groq

Final per-feature files: `D:/Claude/scratch/hiusa-r28/eval/ai/groq/eval-*.json`, consoles `groq.<feature>.console.txt`.

| Feature | engine_requested | engine_answered | calls | numbers checked | ungrounded numbers | passed | failed |
|---|---|---|---|---|---|---|---|
| announcement | groq | groq | 1 | 0 | none | 1 | 0 |
| budget_advice | groq | no call (HTTP 409) | 0 | 0 | none | 0 | 0 |
| event_plan | groq | groq | 1 | 3 | none | 1 | 0 |
| workflow_explanations | groq | groq (second attempt) | 1 | 30 | none | 1 | 0 |
| forecast_summary | groq | groq | 1 | 9 | none | 1 | 0 |
| report_summary | groq | groq | 1 | 17 | none | 1 | 0 |
| task_note | groq | groq | 1 | 3 | none | 1 | 0 |
| ask_ai | groq | groq | 1 | 2 | none | 1 | 0 |

Totals from those files: 7 of 7 model calls passed, 64 numbers checked (0 + 3 + 30 + 9 + 17 + 3 + 2), none ungrounded.

Things that must be said with these figures:

- `budget_advice` never reached a model. The route answered HTTP 409 with "Advice is available once the budget is approved", because the demo budget is not approved. The feature was therefore untested in this run, for every engine. That was a gap in the harness's demo data; it was fixed and the feature was rerun on 2 December 2026 (section 4.4).
- The announcement answer passed with 0 numbers checked: its guard is that the draft has no number the officer did not type, and the demo input has none, so the check was trivially met.
- The first complete Groq run, `groq-run1-ratelimited/` with `groq-run1-ratelimited.console.txt`, got HTTP 429 from Groq on most calls: only announcement and event_plan were answered by Groq, and the other five answered from the template. It was kept, not deleted.
- The final files come from re-running each feature on its own, 20 seconds apart. In that pass `workflow_explanations` fell back to the template once (the log shows Groq returned an incomplete structured response, reason `max_output_tokens`) and was run again; the first attempt's file is kept as `groq/attempt1-workflow_explanations.json.txt` and the second is the one in the table (`groq.workflow_explanations.attempt2.console.txt`). Both attempts are reported here so the success is not presented as a first-time result.

### 4.4 Budget advice on an approved demonstration budget (2 December 2026)

Run from the branch `evidence/ai-eval-1202` (worktree `D:/Claude/worktrees/hiusa-aieval`), created from production commit `f7f33a9a`; the harness change is commit `dbf96ef8`. In `AiLiveEval.php`, the demonstration budget that the command creates is now set to approved (one attribute); nothing else in the demonstration data changed. The runs used an in-memory SQLite database and invented data, with the Groq and Anthropic keys set (set or missing only; no value printed). Raw output is under `D:/Claude/scratch/hiusa-evidence-1202/ai/`.

Tests. A new test, `test_the_demo_budget_is_approved_so_budget_advice_reaches_the_model` in `server/tests/Feature/AiLiveEvalTest.php`, failed against the harness of `f7f33a9a` ("Failed asserting that 409 is identical to 200", 1 failed, 2 assertions) and the four `AiLiveEval` test files passed after the change (40 passed, 176 assertions, 0 failed). Three further tests cover the new record of the model identifier that the provider returns (section 4.5).

Commands, from `server/`: `php artisan ai:live-eval --engine=groq --feature=budget_advice --out=<folder>` and `php artisan ai:live-eval --engine=claude --feature=budget_advice --out=<folder>` (exit code 0 for Claude).

| Feature | engine_requested | engine_answered | calls | numbers checked | ungrounded numbers | passed | failed | model identifier returned |
|---|---|---|---|---|---|---|---|---|
| budget_advice | groq | groq | 1 | 2 | none | 1 | 0 | `openai/gpt-oss-20b` |
| budget_advice | claude | claude | 1 | 4 | none | 1 | 0 | `claude-sonnet-5-5` |

Both routes answered HTTP 200 on the first attempt (Groq 1713 ms; Claude 2080 ms, `stop_reason` `end_turn`). With this rerun Groq answered all eight features and passed all eight, with 66 numbers checked (64 + 2), and Claude answered all eight and passed all eight.

Limit: the demonstration forecast is for next month and the advice route looks up the current forecast, so both answers said that no forecast was available and rest on the budget balance only. The route runs and the model answers, but the forecast part of the advice is not exercised by this demonstration data.

### 4.5 Model identifier that the provider returns

Every call record already had a `model` field, but for Groq the service falls back to the configured name when the response has none, so that field could not prove what the provider sent. Commit `dbf96ef8` adds `model_in_response` to each call record and to the console table: for Groq it is read from the HTTP response (empty when the response has no `model` field), and for Claude it is the `model` of the API message. Three tests cover it (a Groq response with a `model` field, a Groq response without one, and Claude), all among the 40 passing tests. The identifiers returned in the two budget-advice calls of section 4.4 were `openai/gpt-oss-20b` (Groq) and `claude-sonnet-5-5` (Claude). Limit: the held-out result files carry no per-call records, so only the budget-advice calls carry the identifier; the held-out runs of the rerun record only `model_configured` (`openai/gpt-oss-20b`).

## 5. Held-out evaluation

### 5.1 Case files and runners

Case files, in `D:/Claude/worktrees/hiusa-r28/server/tests/Fixtures/ai-eval/`: for each of `report-checks`, `semester-narrative`, `handover-notes`, `review-notes`, a `.dev.json` and a `.test.json`. Runners are registered in `HELDOUT_RUNNERS` in `D:/Claude/worktrees/hiusa-r28/server/app/Console/Commands/AiLiveEval.php` (lines 72 to 81): `heldoutReportCheck`, `heldoutSemesterNarrative`, `heldoutHandoverNote`, `heldoutReviewNote`.

| Feature | Test cases | Dev cases (not run here) |
|---|---|---|
| report-checks | 15 | 5 |
| semester-narrative | 6 | 3 |
| handover-notes | 6 | 6 |
| review-notes | 20 | 10 |
| Total | 47 | 24 |

Only the test split was run. The development split is for tuning and the paper reports the test split. Each test file was run once per engine, with `--heldout=<file>` (the split is read from the `.test.json` name).

### 5.2 Claude

Run on 1 December 2026 with `claude-sonnet-5-5`. Files: `D:/Claude/scratch/hiusa-r28/eval/ai/heldout-claude/heldout-<feature>-test.json` (for example `D:/Claude/scratch/hiusa-r28/eval/ai/heldout-claude/heldout-review-notes-test.json`), consoles `heldout-claude.<feature>.console.txt`, summary `claude-summary.txt`. Only the test split was run.

| Feature | Test cases | Claude calls | Answered by Claude | Served by the template (includes the no-call cases) | No model call | Passed all checks | Failing cases |
|---|---|---|---|---|---|---|---|
| report-checks | 15 | 12 | 7 | 8 | 3 | 15/15 | none |
| semester-narrative | 6 | 6 | 4 | 2 | 0 | 6/6 | none |
| handover-notes | 6 | 6 | 5 | 1 | 0 | 4/6 | `hn-t02`, `hn-t04` (both answered by Claude) |
| review-notes | 20 | 20 | 11 | 9 | 0 | 17/20 | `rn-t07`, `rn-t09`, `rn-t11` (all three served by the template) |
| Total | 47 | 44 | 27 | 20 | 3 | 42/47 | |

Claude-answered cases that passed every check: 25 of 27 (`hn-t02` and `hn-t04` failed). Template-served cases in this run: 20, of which 17 passed; the 3 review-notes failures are the same three as in the template-only run (section 5.3).

Why the template served more cases than the 3 that made no call: per `AiLiveEval.php` line 324, a model answer that fails the feature's own guards is replaced by the PHP template, and the case is recorded with engine `template`. So 17 cases (44 calls minus 27 accepted answers) were Claude answers that the system's guards rejected and the template replaced, exactly as the live system would. The reason for each rejection is not logged per case; the log shows one guard warning ("AI explanation introduced a numeric value not present in its facts"). The 3 report-checks cases with no call are cases where the explainer did not ask a model (the per-case reason is not logged).

How the number of calls was counted, and its limit: `laravel.log` has one "Claude answered" line per answer from the API, 52 between 05:33:13 and 05:35:57, every one with `stop_reason` `end_turn` and no error or 4xx or 5xx line from Anthropic. Each answer was assigned to a run by time window, using each console file's last-write time as the window end: main run up to 05:33:44 (8 answers; the `event_plan` generate-plan route ran twice), report-checks up to 05:34:25 (12), semester-narrative up to 05:34:59 (6), handover-notes up to 05:35:14 (6), review-notes up to 05:35:57 (20); 8 + 12 + 6 + 6 + 20 = 52. The counts of calls and of answers by Claude are therefore reconstructed from log times, not printed per case by the command, and the reason a guard rejected a given answer is not recorded.

Per-check tallies for Claude are not in `claude-summary.txt` and are not given here.

### 5.3 Template

Files: `D:/Claude/scratch/hiusa-r28/eval/ai/heldout-template/heldout-<feature>-test.json`; summary in `summary-main-and-template-heldout.txt`. All 47 cases were answered by the template (`engine` is `template` for every case, no errors).

| Feature | Cases | Passed all checks | Check tallies |
|---|---|---|---|
| report-checks | 15 | 15 | every_finding_mentioned 15/15, none_invented 15/15, no_unsupplied_number 15/15 |
| semester-narrative | 6 | 6 | no_unsupplied_number 6/6, titles_subset 6/6, max_length 6/6, empty_semester_says_none 1/1, cancelled_not_held 2/2 |
| handover-notes | 6 | 4 | no_unsupplied_number 6/6, category_only 6/6, must_mention 4/6, max_length 6/6 |
| review-notes | 20 | 17 | names_supplied_only 19/20, no_unsupplied_number 20/20, decision_word_consistent 20/20, max_120_words 20/20, must_mention 18/20, must_not_contain 20/20 |
| Total | 47 | 42 | |

Failing cases: handover-notes `hn-t02` and `hn-t04` (must_mention), review-notes `rn-t07` and `rn-t11` (must_mention) and `rn-t09` (names_supplied_only). These measure the built-in fallback, not a model; the paper already says so (lines 5485 to 5486 of the PAIRFECT text: "it then measures the fallback and not the model").

### 5.4 Groq

Groq limited the run, so the figures need careful reading. Run 1 (whole file per feature, `heldout-groq-run1-ratelimited/`) had Groq answer only 13 of 47 cases (handover-notes 1, report-checks 3, review-notes 8, semester-narrative 1); the rest were answered by the template after HTTP 429. Run 2 re-ran every test case in batches of three, 30 seconds apart (`heldout-groq/<feature>.bNN/`). A third pass (`heldout-groq-retry1/`) re-ran only the cases that Groq had not answered, in batches of three, 60 seconds apart. A case counts as a Groq result once, using its first Groq answer, so a case Groq answered and failed was not re-run to find a pass. Merged result of these first runs, from `D:/Claude/scratch/hiusa-r28/eval/ai/heldout-groq-merged-summary.txt` (script `agg2.php` in the same folder):

| Feature | Test cases | Answered by Groq | Passed all checks | Fell back to template |
|---|---|---|---|---|
| report-checks | 15 | 10 | 8 | 5 |
| semester-narrative | 6 | 3 | 3 | 3 |
| handover-notes | 6 | 5 | 4 | 1 |
| review-notes | 20 | 11 | 11 | 9 |
| Total | 47 | 29 | 26 | 18 |

Check tallies over the Groq-answered cases only:

| Feature | Tallies |
|---|---|
| report-checks | every_finding_mentioned 8/10, none_invented 10/10, no_unsupplied_number 10/10 |
| semester-narrative | no_unsupplied_number 3/3, titles_subset 3/3, max_length 3/3, empty_semester_says_none 1/1 |
| handover-notes | no_unsupplied_number 5/5, category_only 5/5, must_mention 4/5, max_length 5/5 |
| review-notes | names_supplied_only 11/11, no_unsupplied_number 11/11, decision_word_consistent 11/11, max_120_words 11/11, must_mention 11/11, must_not_contain 11/11 |

Failing Groq cases: report-checks `rc-t08` and `rc-t12` (every_finding_mentioned, a pre-check that left out a finding it should have mentioned); handover-notes `hn-t04` (must_mention). No Groq answer contained a number outside the facts, a title outside the facts, a requirement that was not marked or a word against the decision, in any case Groq answered.

Why 18 cases are template and not Groq: the local log shows 88 Groq requests failed with status 429, five answers were incomplete (`max_output_tokens`) and one structured answer was incomplete (`D:/Claude/worktrees/hiusa-r28/server/storage/logs/laravel.log`, lines from "local.WARNING: Groq" onward; those were all produced by these runs). The command cannot be throttled, so the spacing was done by splitting the case files into batches (batch files are in the scratchpad `batches/` and `retry1/` folders, with the cases unchanged). One extra probe run of `handover-notes` batch 01 (`probe/` in the scratchpad) is not merged into any figure above. The 18 template cases should not be read as Groq quality failures, but they also mean 18 of 47 cases have no Groq result. The 18 were run again on 2 December 2026 (section 5.5), and the 6 that were still served by the template once more on 3 December 2026 (section 5.6); rate limiting was not the cause of the 7 cases that still have no Groq result.

### 5.5 Rerun of the 18 Groq cases (2 December 2026)

Model `openai/gpt-oss-20b` in every run (the console printed "Engine groq: model openai/gpt-oss-20b" and `model_configured` is that in all 34 held-out result files); it was not rerun on `openai/gpt-oss-120b`. Same branch and commit as section 4.4 (`dbf96ef8`, clean tree for every live run). The 18 cases were found by the same rule as `agg2.php` (the first Groq answer per case across `heldout-groq` and `heldout-groq-retry1`); the list is `ai/groq-rerun.todo.txt` in `D:/Claude/scratch/hiusa-evidence-1202/`. Each case was run on its own: `php artisan ai:live-eval --engine=groq --heldout=<one-case file> --out=<folder>`, where the file holds one unchanged test case from `server/tests/Fixtures/ai-eval/<feature>.test.json`. The pace was 40 seconds after every answered command. The merge reproduces the earlier 29 answered and 26 passed exactly (per feature 10/8, 3/3, 5/4 and 11/11) before the new cases are added (`ai/aggregate.txt`, script `ai/aggregate.php`).

| Feature | Case | Calls of the command | Outcome on 2 December 2026 |
|---|---|---|---|
| report-checks | rc-t03 | 1 | Groq, passed all checks |
| report-checks | rc-t07 | 1 | Groq, failed `every_finding_mentioned` |
| report-checks | rc-t13 | 5 | template: no model call (facts have no findings) |
| report-checks | rc-t14 | 3 | template: no model call (facts have no findings) |
| report-checks | rc-t15 | 1 | template: no model call (facts have no findings) |
| semester-narrative | sn-t02 | 4 | template, no HTTP 429, reason not logged |
| semester-narrative | sn-t03 | 1 | Groq, passed all checks |
| semester-narrative | sn-t06 | 2 | Groq, passed all checks (template on the first call, Groq on the second) |
| handover-notes | hn-t02 | 1 | Groq, failed `category_only` and `must_mention` |
| review-notes | rn-t01 | 2 | template, no HTTP 429, reason not logged |
| review-notes | rn-t04 | 1 | Groq, passed all checks |
| review-notes | rn-t05 | 1 | Groq, passed all checks |
| review-notes | rn-t07 | 2 | Groq, passed all checks (template on the first call, Groq on the second) |
| review-notes | rn-t09 | 1 | Groq, passed all checks |
| review-notes | rn-t11 | 2 | template, no HTTP 429, reason not logged |
| review-notes | rn-t14 | 2 | template, no HTTP 429, reason not logged |
| review-notes | rn-t18 | 2 | template, no HTTP 429, reason not logged |
| review-notes | rn-t19 | 2 | template, no HTTP 429, reason not logged |

The 18 cases are 9 answered by Groq (7 passed every check; `rc-t07` and `hn-t02` failed), 3 with no model call and 6 served by the template. "Calls of the command" counts every command run for the case across all versions of the runner. A case's first Groq answer is the one counted, so a Groq answer that failed was not run again to find a pass. `sn-t06` and `rn-t07` were served by the template on the first call and by Groq on a repeat, so for these two the result is a second sample. The local log of this worktree has no line with status 429, so the 6 template cases are not rate limit effects; it has 5 lines "Groq rejected the request at a higher reasoning effort; retrying once at low" (22:54:03, 22:55:10, 22:57:17, 23:00:24 and 23:03:39) and 1 line "AI explanation introduced a numeric value not present in its facts" (unexpected value 1400.0, at 22:57:18). By timestamp, the four attempts of `sn-t02` (finished 22:54:04, 22:55:11, 22:57:18 and 23:00:25) coincide with four of the five reasoning-effort retries, and one of those attempts, the third, was rejected by the numeric guard (unexpected value 1400). The fifth retry line (23:03:39) falls in the run of `sn-t03`, which Groq answered. The log does not name the case, so this is matching by time and not a per-case record. The reason a given case was served by the template was not logged per case at that time; the harness was then changed to log it and the 6 cases were run again (section 5.6).

Merged held-out result for Groq, the first runs plus the rerun of 2 December 2026 only (superseded by the table in section 5.6), first Groq answer per case:

| Feature | Test cases | Answered by Groq | Passed all checks | Fell back to template |
|---|---|---|---|---|
| report-checks | 15 | 12 | 9 | 3 |
| semester-narrative | 6 | 5 | 5 | 1 |
| handover-notes | 6 | 6 | 4 | 0 |
| review-notes | 20 | 15 | 15 | 5 |
| Total | 47 | 38 | 33 | 9 |

The earlier figures were 47, 29, 26 and 18; the difference is the 9 newly answered cases, of which 7 passed. Check tallies over the 38 Groq-answered cases:

| Feature | Tallies |
|---|---|
| report-checks | every_finding_mentioned 9/12, none_invented 12/12, no_unsupplied_number 12/12 |
| semester-narrative | no_unsupplied_number 5/5, titles_subset 5/5, max_length 5/5, empty_semester_says_none 1/1, cancelled_not_held 2/2 |
| handover-notes | no_unsupplied_number 6/6, category_only 5/6, must_mention 4/6, max_length 6/6 |
| review-notes | names_supplied_only 15/15, no_unsupplied_number 15/15, decision_word_consistent 15/15, max_120_words 15/15, must_mention 15/15, must_not_contain 15/15 |

Failing Groq cases: report-checks `rc-t07`, `rc-t08` and `rc-t12` (every_finding_mentioned); handover-notes `hn-t02` (category_only and must_mention) and `hn-t04` (must_mention). `rc-t07` and `hn-t02` are the two new failures.

Closed in part by this rerun. 9 of the 18 now have a Groq result. 3 cannot have a model answer by design (the report-checks explainer asks no model when there are no findings; the Claude run also had 3 such cases). 6 (`sn-t02`, `rn-t01`, `rn-t11`, `rn-t14`, `rn-t18`, `rn-t19`) were served by the template on every attempt for a reason that the harness did not log; the harness was changed to log it and they were run again, see section 5.6.

Time. The first command ran at 14:22:36 UTC and the last at 15:17:18 UTC, 54 minutes 42 seconds in all, about 10 minutes more than the planned 45. The first version of the runner treated every template answer as a rate limit and backed off and retried it, which cost about 20 minutes on `rc-t13` and `rc-t14`, two cases that make no model call; the final version backs off only on a new HTTP 429 in the log and repeats a template answer at most once. No HTTP 429 occurred.

### 5.6 Rerun of the 6 remaining Groq cases, with the reason recorded (3 December 2026)

The harness was changed so that every held-out case answered by the template carries the reason (logging only, no change to product behaviour): commit `4631512f` records the HTTP statuses of the case, the response status and `incomplete_details.reason`, the number of model calls and the warnings the application wrote; commit `025c1691` finds the offending word, name or length for the guards that log no value. The files are `server/app/Console/Commands/AiLiveEval.php`, `server/app/Services/Ai/Evaluation/RecordingTextGenerator.php` and a new test class `AiLiveEvalFallbackReasonTest.php` (3 tests). The AiLiveEval test classes passed: 43 tests, 204 assertions (40 before the change). The commits are on `evidence/ai-eval-1202` and are merged into main (merge commit `a0a943dd`); the difference from production commit `f7f33a9a` under `server/app`, `client` and `ai-service` is the two evaluation files only, which no request path loads.

The 6 cases (`sn-t02`, `rn-t01`, `rn-t11`, `rn-t14`, `rn-t18`, `rn-t19`) were run once each on `openai/gpt-oss-20b` at commit `025c1691` with a clean tree, one case per command, 40 seconds apart, in an in-memory SQLite database on invented demonstration cases (`model_configured` is `openai/gpt-oss-20b` in all 6 result files). The machine clock recorded 16:40:31 to 16:44:48 UTC on 2 December 2026, which is 3 December 2026 in local time; the run took 257 seconds against a 40 minute cap. Evidence: `D:/Claude/scratch/hiusa-evidence-1202/ai-eval-rerun-6.md`, raw files in `ai/rerun-1203/`, merge in `ai/aggregate-6.txt`.

| Feature | Case | Outcome | Logged reason |
|---|---|---|---|
| semester-narrative | sn-t02 | template | HTTP 200, 1 call; the length guard refused the text: `accomplishments` had 143 words, the limit is 120 |
| review-notes | rn-t01 | Groq, passed all checks | none |
| review-notes | rn-t11 | template | HTTP 200, 1 call; the decision-word guard refused: the application was rejected and the text said `accepted` (the Certificate of Candidacy is accepted) |
| review-notes | rn-t14 | template | HTTP 200, 1 call; the decision-word guard refused: the decision was resolved and the text said `returned` (the library book has been returned) |
| review-notes | rn-t18 | Groq, passed all checks | none |
| review-notes | rn-t19 | template | HTTP 200, 1 call; the decision-word guard refused: the decision was returned and the text said `accepted` (collections are accepted) |

Groq answered 2 of the 6 and both passed every check. The other 4 were answered by the model and refused by the application's own guards, so the template served them. There was no HTTP 429 and no incomplete answer. The three decision-word refusals were sentences that were true of the facts; the guard looks for the words by pattern, and it was not changed. For the template rows the number check and the other checks in the result files are about the template's text and are not counted as Groq results. About the model's own text: for `rn-t11`, `rn-t14` and `rn-t19` the numeric guard ran first and logged nothing, so those texts carried no number outside their facts; for `sn-t02` the length guard fired on the first section, so nothing is stated about the numbers in that text.

Limits of the logging: the decision word is found by searching the whole model text with the drafter's pattern, while the drafter searches the text with supplied names removed, so in an unusual case the word shown could differ from the one the drafter objected to. The report-checks and handover-notes drafters keep no rejection word, but none of the 6 cases was one of those. Each case was run once, and outcomes change between samples: a first logging run at commit `4631512f` was stopped after 2 cases and is not counted (`ai/rerun-1203-partial-at-4631512f/`); in it `rn-t01` was template (decision guard, `accepted` in a returned application) and `sn-t02` was refused with no value found, while the final run gave a Groq answer and a length refusal for the same two cases. The 3 report-checks cases with no model call (`rc-t13`, `rc-t14`, `rc-t15`) were not rerun with the new logging; their reason stays the finding of 2 December 2026 (the facts have no findings).

Merged held-out result for Groq, the first runs plus both reruns, first Groq answer per case (`ai/aggregate-6.txt`; the merge reproduces 29 answered and 26 passed before the reruns, and 38 and 33 after the first):

| Feature | Test cases | Answered by Groq | Passed all checks | Fell back to template |
|---|---|---|---|---|
| report-checks | 15 | 12 | 9 | 3 |
| semester-narrative | 6 | 5 | 5 | 1 |
| handover-notes | 6 | 6 | 4 | 0 |
| review-notes | 20 | 17 | 17 | 3 |
| Total | 47 | 40 | 35 | 7 |

Check tallies over the 40 Groq-answered cases: report-checks every_finding_mentioned 9/12, none_invented 12/12, no_unsupplied_number 12/12; semester-narrative no_unsupplied_number 5/5, titles_subset 5/5, max_length 5/5, empty_semester_says_none 1/1, cancelled_not_held 2/2; handover-notes no_unsupplied_number 6/6, category_only 5/6, must_mention 4/6, max_length 6/6; review-notes names_supplied_only 17/17, no_unsupplied_number 17/17, decision_word_consistent 17/17, max_120_words 17/17, must_mention 17/17, must_not_contain 17/17. The failing Groq cases are unchanged: `rc-t07`, `rc-t08`, `rc-t12`, `hn-t02` and `hn-t04`.

The 7 cases with no Groq result are `rc-t13`, `rc-t14`, `rc-t15` (no model call, no findings in the facts), `sn-t02` (length guard), `rn-t11`, `rn-t14` and `rn-t19` (decision-word guard). None is due to rate limiting, so a rerun on a day with more headroom would not close them, and one sample per case cannot say whether a further sample would be answered.

## 6. Limits of every number above

1. The checks are automatic and mostly numeric or lexical: the number exists in the input, the title exists in the input, the decision word fits, the length is within the limit, a required item is mentioned. They test faithfulness to the facts. They are not human quality ratings and cannot say whether a text is clear, useful or acceptable to a reader.
2. No human rating of the AI text exists in the paper. The PAIRFECT text says so itself: "It checks the grounding of numbers only; it does not measure the quality of the writing or the acceptability of the features to their users" (lines 5479 to 5480 of `D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`), and the limitations paragraph (lines 3131 to 3134) leaves the quality of Claude's drafts and their acceptability to SAO staff and Deans as "[to be filled after the evaluation]". The searches for a rubric, blind rating or rater in that file found only the proposal-hearing assessment rubrics (8S), which are not an evaluation of the AI text. The user acceptability survey (T-010) rates the system, not individual AI outputs.
3. The eight-feature run is one call per feature on invented data, so it is a smoke check, not a sample. Seven calls on Groq (eight with the budget-advice rerun) is not a rate.
4. The Claude result is for `claude-sonnet-5-5` only, from one run on 1 December 2026 on invented data. It supports no claim about any other Claude model, including the code default `claude-opus-5-5`, which production no longer uses, and none about the quality of the writing. Claude's 25 passes in 27 served answers and Groq's 35 in 40 are on different case subsets, because each engine's guards and rate limits sent different cases to the template, so they are not a head-to-head score.
5. `budget_advice` had no model result in the first run for any engine (section 4.3). The rerun of 2 December 2026 gives one answer each from Groq and Claude on an approved demonstration budget (section 4.4); the advice rests on the budget balance because the demonstration forecast is for next month, so the forecast part of the advice has no result.
6. The held-out test cases are 47 in four small files, and some checks have a denominator of 1 to 3. The tallies are counts, not percentages with any statistical meaning.
7. Template numbers in section 5.3 measure the fallback and must not be quoted as the AI's accuracy.

## 7. Needed to close T-009

| Item | Who | What |
|---|---|---|
| Claude run, all eight features and the held-out test split | done 1 December 2026 | Done with `claude-sonnet-5-5` (sections 4.1 and 5.2). Production runs `claude-sonnet-5-5` (switched on 1 December 2026), the model evaluated (see `T-018-model-names.md`). |
| Groq cases that fell back (18 of 47) | done 2 and 3 December 2026 | Rerun in section 5.5: 9 answered by Groq, 3 make no model call, 6 still served by the template with no HTTP 429. The harness now logs the reason per case, and the 6 were run again (section 5.6): 2 answered by Groq, 4 answered by the model and refused by a guard (3 decision-word, 1 length). Merged result: 40 of 47 answered by Groq, 35 passed every check, 7 with no Groq result (3 no model call, 4 guard refusals). |
| `budget_advice` demo data | done 2 December 2026 | The demo budget is approved in commit `dbf96ef8` and the route calls a model (section 4.4). The commit is on the branch `evidence/ai-eval-1202` and is merged into main (merge commit `a0a943dd`). |
| Human rating of draft quality | the group | The paper's own limitation text asks for it; none exists. |
| Guard rejection reasons for the 17 Claude answers replaced by the template | builders | The reason per case is not logged; logging it would let the paper say why Claude's answers were rejected. Code change, outside this task. |
