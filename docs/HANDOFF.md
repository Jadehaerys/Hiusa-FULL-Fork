# Handoff: HIUSA paper revisions, group folder delivered, Claude evaluated, use cases cut to 10 figures, 2026-12-01 15:10 PHT (session 16 end)

## State in one line
Prod unchanged at f7f33a9a8ad4 (no code work this session); main = origin/main = 9bebcf16 (docs only: faea5b69 T-009 results, 9bebcf16 T-003 figures); the group has "C:/Users/JM/Downloads/HIUSA Revisions (2026-12-01)/" (check.py RESULT PASS); graph C:/BSIT/React/Hiusa-FULL/graphify-out/graph.json refreshed after the last commit.

## Task ledger
- T-001 [Pending verification] Paper: local situationer draft (group edits)
- T-002 [Pending verification] Paper: RRL on access control and data privacy (group edits; T-024 owed)
- T-003 [Pending verification] Paper: use cases as 10 one-page figures in the group's sample look (9bebcf16); group reviews; descriptions are T-027
- T-011 [Pending verification] Paper: Chapter IV by objective draft (now carries the Claude results)
- T-012 [Pending verification] Paper: evaluation-status table draft (now carries the Claude results)
- T-013 [In progress] Paper and testing: Objective 4, abstract, conclusions drafted; group runs the hands-on test (section 6 of the draft)
- T-014 [Pending verification] Paper: qualified claims draft
- T-015 [Pending verification] Paper: Table 1 reframe draft
- T-016 [Planned] Testing: physical DigitalPersona reader test (Jade's hand)
- T-017 [Blocked] Ops: SAO password, John Carlo's key, DEPLOY_SSH_KEY (Jade)
- T-018 [Pending verification] Paper: model names; PROD SWITCHED to claude-sonnet-5-5 (2026-12-01 07:11Z, env backup env-pre-sonnet-20261201T071149Z); drafts still carry [DECISION FOR JADE] lines to replace
- T-024 [Planned] Paper: Scopus coverage of ISSN 1112-5209 (Jade, browser)
- T-026 [Planned] Cleanup of real-data local copies and stale worktrees after sign-off
- T-027 [Planned] Paper: nine merged use case descriptions, one per level 2 figure, in the sample format, replacing the 23 old ones
- Closed this session: T-007 (delivered to the group; t007-backtest.txt and t007-backtest-dec01.txt), T-009 (Claude claude-sonnet-5-5 run, D:/Claude/scratch/hiusa-r28/eval/ai/claude-summary.txt, commit faea5b69), T-010 (delivered; t010-exact/results.txt)

## Asks reviewed
| # | Quote | T-ID or 'not a task' |
|---|---|---|
| 1 | masterprompt: package docs/revisions for the group | T-007, T-009, T-010 closed; folder delivered |
| 2 | "group has the folder and tell me where to paste the anthropic key" | T-007, T-010 closed; T-009 |
| 3 | "open it in notepad and you put it" | T-009 (opened the worktree .env in Notepad) |
| 4 | "use sonnet ... dont use opus unless necessary" | T-009 (ran on claude-sonnet-5-5); T-018 |
| 5 | "added anthropic key" | T-009 |
| 6 | group chat paste (use case format, meeting today) | T-003, T-027; meeting is not a task |
| 7 | "too many pages ... generalised and make it shorter" | T-003, T-027 |
| 8 | sample PDF path | T-003, T-027 |

## Done and verified
- T-007, T-010: in the group's folder; check.py set difference empty both ways, md copies byte-identical, docx tables and headings equal the markdown, words at least 97% of the rendered text; watched FAIL with one docx hidden.
- T-009: claude.console.txt line 1 "Engine claude: model claude-sonnet-5-5"; 52 "Claude answered" log lines, all end_turn; main 7 of 7 passed; held-out 44 calls, 27 served by Claude (25 passed), 17 rejected by the system's guards and replaced by the template, 3 no call, 42/47; five drafts updated (faea5b69), diff read against claude-summary.txt.

## In flight
- Nothing running. No background agents or workflows.

## The very next action
T-027: brief one Sonnet builder-lean to write the nine merged use case descriptions (masterprompt below), then read its output against the old descriptions.

## Commands to get back to green
```bash
curl -sk https://13.228.227.182/api/health      # sha f7f33a9a8ad4
git -C C:/BSIT/React/Hiusa-FULL rev-parse --short=8 HEAD   # 9bebcf16
python C:/Users/JM/AppData/Local/Temp/claude/93fec0f62ef9bdb1/95cff017-a193-4bb0-9ff9-0878c26443bc/scratchpad/check.py   # RESULT PASS (scratchpad may be cleared; packaging recipe below)
```

## Decisions already made, do not relitigate
- Group format = the sample (Proficiency PDF pages 92 to 94): half-page diagram per module, separate role stick figures on both sides, mixed-case title, then the written description. 10 figures, not 27.
- The Claude evaluation ran on claude-sonnet-5-5 by Jade's cost ruling; never Opus unless necessary (also for subagents).
- Guard-rejected Claude answers count as template-served, as production would serve them; the drafts say rejection reasons are not logged.
- .docx for the group (pandoc install was blocked; Word COM conversion is the recipe).

## Open questions for Jade
- D1 and office staff on prod: decided leave (Jade 2026-12-01: act on standing permission, do not wait). Only T-016 (physical reader) and T-017 (990001 password ruling, prodoc-zen owns DEPLOY_SSH_KEY) need Jade.

## Gotchas found the hard way this session
- Installing pandoc via scoop is blocked by the auto-mode classifier. Use Word COM: markdown to HTML (python markdown, tables extension), Word Documents.Open then SaveAs2 format 16; landscape at 6+ columns.
- Never grep or cat a .env: a hook blocks it. Edit by key with a node one-liner that prints names or lengths only.
- ai:live-eval reads the key from config('services.anthropic.key'), so the worktree server/.env works; the worktree .env now holds the key and the Sonnet model lines (gitignored).
- A held-out case answered by Claude but rejected by the guards is recorded as engine template; count "Claude answered" log lines per run window to tell calls from skips.
- The Google Drive connector signs in as the work account now; the group's Drive folder is shared with the personal account, so ask Jade to download files.
- The plantuml Docker image only has DejaVu Serif; mount times*.ttf at /usr/share/fonts/tnr for Times New Roman (README in T-003-use-cases documents it).

## Files touched
- docs/revisions/eval/T-009-ai-evaluation.md, T-011, T-012, T-013, T-018: Claude results (faea5b69)
- docs/revisions/T-003-use-cases/: 10 figures, README merge lists, 26 old parts deleted (9bebcf16)
- docs/TASKS.md (untracked, as before): T-003, T-007, T-009, T-010, T-018 updated, T-027 added
- D:/Claude/scratch/hiusa-r28/eval/ai/claude*, heldout-claude/, run-claude-sonnet.sh: Claude run evidence
- C:/Users/JM/Downloads/HIUSA Revisions (2026-12-01)/: the group's folder (rebuilt after each change)

## Masterprompt for the next session
```
Opus 5.5 plans and talks to Jade; builders are Sonnet builder-lean; Jade's 2026-12-01 ruling: no Opus unless necessary (skip the Opus reviewer for docs, check the output yourself). HIUSA is personal: no Prime skills. Read docs/HANDOFF.md and docs/TASKS.md (authoritative ledger); panel words in docs/PANEL-COMMENTS-1129.md.
Objective: finish the use case section of the paper (T-027) so the group can paste it, then close what Jade rules on.
Tasks in order:
1. T-027: one builder-lean writes docs/revisions/T-003-use-cases/descriptions.md: nine descriptions, one per level 2 figure (L2-1 to L2-9), in the sample format: Use Case Name, Purpose, Triggering Actor, Brief Description, Precondition, Post-condition, Steps as a two-column USER/S vs SYSTEM table with numbered steps (sample: "C:/Users/JM/Downloads/Proficiency_Main & Official & Actual (1).pdf" pages 93 to 94). Sources: the merge lists in docs/revisions/T-003-use-cases/README.md (which old use cases each oval covers) and the 23 old descriptions in "C:/BSIT/React/Hiusa-FULL/HIUSA - FINAL PAPER (2).txt" from line 1195 (grep -n "Use Case Name"). Merge, never invent: every step must come from an old description or the README; each description names the old use cases it replaces. Keep each to about two pages. No em dashes.
2. Check it yourself: nine sections, every heading present, each oval of its figure mentioned, no step without a source. Then add it to the group folder: copy to "C:/Users/JM/Downloads/HIUSA Revisions (2026-12-01)/T-003-use-cases/", convert to .docx with Word COM (gotcha in HANDOFF), and best of all build one "T-003 use cases (figures and descriptions).docx" with each figure followed by its description, as in the sample. Commit by path with the John Carlo Co-Authored-By trailer, push.
3. T-018: prod already runs claude-sonnet-5-5. Replace every [DECISION FOR JADE] line in docs/revisions (T-009, T-011, T-012, T-013, T-018) with a plain statement that production runs claude-sonnet-5-5, the model evaluated and the one the paper names; T-018 then says the Claude rows need no paper edit. Rebuild the group folder, commit, push.
3b. T-024: check Scopus coverage of ISSN 1112-5209 yourself in Jade's Chrome (claude-in-chrome; scopus.com sources and scimagojr.com), record the result with the URL and date in T-002, close T-024.
3c. Waiting on Jade only: T-016 physical reader test, T-017. Act on standing permission for everything else; never list a recommended default as waiting on Jade.
4. Waiting on the group: T-013 hands-on test, edits to every draft, review of T-003.
5. T-026 after sign-off.
Green: curl -sk https://13.228.227.182/api/health prints sha f7f33a9a8ad4 .
Never: git add -A, grep or cat a .env, real student data on prod, em dashes, an accuracy number no run produced, a done-claim without a check that can fail.
```
