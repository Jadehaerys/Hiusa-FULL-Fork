# T-009: AI evaluation per provider

Run on 30 November 2026 (the last Groq retry batches finished after midnight) from the worktree `D:/Claude/worktrees/hiusa-r28` at commit `ba3660e4`, on a local machine with PHP 8.2.12. The live evaluation uses invented demonstration data in an in-memory SQLite database. It never touched a real database, and no real student data was used. No key was printed, copied or written.

All raw output is under `D:/Claude/scratch/hiusa-r28/eval/ai/`. Every number below is copied from a file named beside it.

## 1. Result in one paragraph

Claude was not run: `ANTHROPIC_API_KEY` is not set on this machine, so the command refused to start (`D:/Claude/scratch/hiusa-r28/eval/ai/claude.console.txt`: "ANTHROPIC_API_KEY is not set in the environment."). Groq was run with a key that is set, and the template path was run with no key. Groq answered all seven calls that the eight-feature run can make on the demo data, and every one passed the numeric check. On the held-out test split Groq answered only 29 of 47 cases, because the provider returned HTTP 429 (rate limit) and the system then used its template, as designed; of those 29, 26 passed every automatic check. Nothing here measures how well the text is written. There is no Claude result of any kind, so the paper cannot yet say anything measured about Claude.

## 2. Which keys were configured

Checked with `php artisan tinker` after `php artisan config:clear`, printing only set or missing:

| Provider | Config key | Result |
|---|---|---|
| Anthropic (Claude) | `services.anthropic.key` | missing |
| Groq | `services.groq.key` | set |

## 3. Models

From `D:/Claude/worktrees/hiusa-r28/server/config/services.php`:

| Setting | Default in the code | Line |
|---|---|---|
| `services.groq.model` (`GROQ_MODEL`) | `openai/gpt-oss-120b` | 57 |
| `services.anthropic.model` (`ANTHROPIC_MODEL`) | `claude-opus-5-5` | 69 |
| `services.anthropic.chat_model` (`ANTHROPIC_CHAT_MODEL`) | `claude-opus-5-5` | 79 |

The model Groq actually used in these runs was `openai/gpt-oss-20b`. The command printed "Engine groq: model openai/gpt-oss-20b" (`D:/Claude/scratch/hiusa-r28/eval/ai/groq-run1-ratelimited.console.txt`, line 1, and `model_configured` in every `eval-*.json` and `heldout-*.json` under the groq folders). That differs from the default in `services.php`, so this machine's environment file sets `GROQ_MODEL`; its value was not opened or copied. The paper names the same model (`openai/gpt-oss-20b`, see `T-018-model-names.md`), so these runs match the paper and not the code default. `claude-opus-5-5` is what Claude would have been asked, but it was not called. Groq reasoning effort is `medium` in config; the log shows five requests where Groq rejected that effort and the system retried once at `low` (`D:/Claude/worktrees/hiusa-r28/server/storage/logs/laravel.log`).

## 4. Eight-feature live evaluation (`ai:live-eval`)

Command, per engine: `php artisan ai:live-eval --engine=<engine> --out=<folder>`. One call per feature, on demo data, checking that every number in the answer exists in the input.

### 4.1 Claude

Not run. Reason: no `ANTHROPIC_API_KEY`. Evidence: `D:/Claude/scratch/hiusa-r28/eval/ai/claude.console.txt`. Folder `claude/` was not created.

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

- `budget_advice` never reached a model. The route answered HTTP 409 with "Advice is available once the budget is approved", because the demo budget is not approved. The feature is therefore untested in this run, for every engine. That is a gap in the harness's demo data (code, not edited here), so it needs a fix by the builders before the paper can claim eight features were evaluated.
- The announcement answer passed with 0 numbers checked: its guard is that the draft has no number the officer did not type, and the demo input has none, so the check was trivially met.
- The first complete Groq run, `groq-run1-ratelimited/` with `groq-run1-ratelimited.console.txt`, got HTTP 429 from Groq on most calls: only announcement and event_plan were answered by Groq, and the other five answered from the template. It was kept, not deleted.
- The final files come from re-running each feature on its own, 20 seconds apart. In that pass `workflow_explanations` fell back to the template once (the log shows Groq returned an incomplete structured response, reason `max_output_tokens`) and was run again; the first attempt's file is kept as `groq/attempt1-workflow_explanations.json.txt` and the second is the one in the table (`groq.workflow_explanations.attempt2.console.txt`). Both attempts are reported here so the success is not presented as a first-time result.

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

Not run, no key (section 4.1). Folder `heldout-claude/` does not exist.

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

Groq limited the run, so the figures need careful reading. Run 1 (whole file per feature, `heldout-groq-run1-ratelimited/`) had Groq answer only 13 of 47 cases (handover-notes 1, report-checks 3, review-notes 8, semester-narrative 1); the rest were answered by the template after HTTP 429. Run 2 re-ran every test case in batches of three, 30 seconds apart (`heldout-groq/<feature>.bNN/`). A third pass (`heldout-groq-retry1/`) re-ran only the cases that Groq had not answered, in batches of three, 60 seconds apart. A case counts as a Groq result once, using its first Groq answer, so a case Groq answered and failed was not re-run to find a pass. Merged result, from `D:/Claude/scratch/hiusa-r28/eval/ai/heldout-groq-merged-summary.txt` (script `agg2.php` in the same folder):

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

Why 18 cases are template and not Groq: the local log shows 88 Groq requests failed with status 429, five answers were incomplete (`max_output_tokens`) and one structured answer was incomplete (`D:/Claude/worktrees/hiusa-r28/server/storage/logs/laravel.log`, lines from "local.WARNING: Groq" onward; those were all produced by these runs). The command cannot be throttled, so the spacing was done by splitting the case files into batches (batch files are in the scratchpad `batches/` and `retry1/` folders, with the cases unchanged). One extra probe run of `handover-notes` batch 01 (`probe/` in the scratchpad) is not merged into any figure above. The 18 template cases should not be read as Groq quality failures, but they also mean 18 of 47 cases have no Groq result. A rerun on a day with more rate-limit headroom, or on a paid tier, would close them.

## 6. Limits of every number above

1. The checks are automatic and mostly numeric or lexical: the number exists in the input, the title exists in the input, the decision word fits, the length is within the limit, a required item is mentioned. They test faithfulness to the facts. They are not human quality ratings and cannot say whether a text is clear, useful or acceptable to a reader.
2. No human rating of the AI text exists in the paper. The PAIRFECT text says so itself: "It checks the grounding of numbers only; it does not measure the quality of the writing or the acceptability of the features to their users" (lines 5479 to 5480 of `D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`), and the limitations paragraph (lines 3131 to 3134) leaves the quality of Claude's drafts and their acceptability to SAO staff and Deans as "[to be filled after the evaluation]". The searches for a rubric, blind rating or rater in that file found only the proposal-hearing assessment rubrics (8S), which are not an evaluation of the AI text. The user acceptability survey (T-010) rates the system, not individual AI outputs.
3. The eight-feature run is one call per feature on invented data, so it is a smoke check, not a sample. Seven calls on Groq is not a rate.
4. The model that answered was Groq's `openai/gpt-oss-20b`, not Claude. The paper names Claude as primary. Nothing here supports a claim about Claude's output.
5. `budget_advice` has no model result for any engine (section 4.3).
6. The held-out test cases are 47 in four small files, and some checks have a denominator of 1 to 3. The tallies are counts, not percentages with any statistical meaning.
7. Template numbers in section 5.3 measure the fallback and must not be quoted as the AI's accuracy.

## 7. Needed to close T-009

| Item | Who | What |
|---|---|---|
| Claude run, all eight features and the held-out test split | the group, with an Anthropic key | Set `ANTHROPIC_API_KEY` locally (not on the shared server), then run `php artisan ai:live-eval --engine=claude --out=<folder>` and the four `--heldout` runs. |
| Groq cases that fell back (18 of 47) | the group | Re-run the same commands when Groq's rate limit allows; see section 5.4. |
| `budget_advice` demo data | builders | The demo budget must be approved so the route calls a model; code change, outside this task. |
| Human rating of draft quality | the group | The paper's own limitation text asks for it; none exists. |
