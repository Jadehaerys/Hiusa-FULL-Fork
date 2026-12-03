# Handoff: HIUSA full revised paper, apply run v2 at stage S6H, 2026-12-03 22:05 PHT (session 21)

## State in one line
IEEE and ACM LaTeX are reviewed, fixed, committed (3fe5dd28) and in Drive; the T-003 part and the combined revisions docx carry the 11 Organization Admin renames and replace the old Drive copies; the group paper apply run wf_567d92be-db8 has passed S0 to S6G (698 pages) and is running S6H (re-audit fixes), then S7, SA re-audit, one Opus review, deliver to Downloads only if clean. Prod unchanged on 024b7e45. No code changed, so no graphify run.

## Task ledger
- T-001 [Pending verification] Paper: Rationale local situationer answers the six Chairman questions
- T-002 [Pending verification] Paper: expand the RRL on access control, security, privacy
- T-003 [Pending verification] Paper: use cases v2 (now with Organization Admin in all 11 spots)
- T-010 [Pending verification] Paper: seven provisional officer responses and survey scoring
- T-011 [Pending verification] Paper: Chapter IV by objective
- T-012 [Pending verification] Paper: one evaluation-status table
- T-013 [In progress] Paper and testing: Objective 4, UAT, abstract and conclusions
- T-014 [Pending verification] Paper: qualify overclaims
- T-015 [Pending verification] Paper: reframe the Table 1 comparison
- T-016 [Planned] Testing: physical-reader attendance test (Jade's hand)
- T-017 [Blocked] Ops: SAO password, separate Anthropic key, DEPLOY_SSH_KEY secret (Jade's hand)
- T-018 [Pending verification] Paper: model names match the system
- T-026 [Planned] Cleanup after paper sign-off
- T-028 [Pending verification] Paper: dashboards, budget allocation, predicted-versus-actual
- T-029 [Planned] Paper: SAO interview for the local situationer (group)
- T-030 [Planned] Paper: Section E export coded by theme (group)
- T-031 [Planned] Paper, optional: timed before-and-after staff-time comparison (group)
- T-032 [Planned] Ops: SAO activates semester 2 on 1 January 2027
- T-035 [In progress] Paper: full revised paper (apply run wf_567d92be-db8, stage S6H)
- T-038 [In progress] Paper: testing screenshots (Appendices D and E) to bulleted links; evidence pushed
- T-041 [In progress] Paper: one name per role; paper and both part files done, closes when the delivered paper passes review
- T-043 [In progress] Drive: every deliverable in Google Drive; final paper still to come
- T-044 [In progress] Paper: 5 of 9 citations verified; 4 unfound go to the group list
- T-045 [Planned] Paper, group: content only the group can write (addendum section 14)
- Closed this session: T-039 (commit 3fe5dd28, tectonic 0 errors / 0 overfull / 0 undefined, Drive 1rQjLTZXFpvlR2yY_XglibOLg7I1S5-67), T-042 (commit 3fe5dd28, Drive 1TxUxrOrvfK2NQPTdNI7-scDjj8olFCjc)

## Asks reviewed
| # | Quote | T-ID or 'not a task' |
|---|---|---|
| 1 | "Go hiusa ... please be done with everything fast" | T-035, T-039, T-042, T-043, T-045 |
| 2 | "I want those done thank you lets complete it" (Chapter IV long sentences and four-decimal means, landscape 58, T-003 part renames) | T-035 (stage S6G), T-041 |

## Done and verified
- T-039 / T-042: `grep -c Overfull docs/ieee/hiusa-ieee.log` prints 0; ACM final pass 0 errors; dash scan 0; `git log --oneline -1 -- docs/ieee` prints 3fe5dd28; Drive sizes equal local (1225071, 1267480).

## In flight
- wf_567d92be-db8 (task wuc6xjeki, script D:/Claude/scratch/hiusa-fullpaper/map/apply-v2.js, journal now under this session: C:/Users/JM/.claude/projects/C--BSIT-React-Hiusa-FULL/fa5ee227-a716-4d80-a180-612b0501a1ff/subagents/workflows/wf_567d92be-db8/journal.jsonl). Stages done: S0, G1, S1, S2, S3, SF, SR (page window +6 accepted), S4 (with S4-X1 C85 cut and S4-X2 renames), S5, S6, S6F (ERD caption fix, 698 pages), S6G (32 long sentences split, means to two decimals, landscape stays 59). Running S6H: K04 finance wording at pp. 211, 219, 32, 448; "Hiusa" to "HIUSA" in 13 paragraphs; Table 1 widths 1900/2000/1300/1500/900/1040. Then S7, SA (landscape 59 marked held by ruling), review, deliver.
- Part files: Downloads T-003 part sha 2ac5af50..., combined revisions sha 88f5853c...; Drive copies replaced.

## The very next action
When wf_567d92be-db8 finishes: status delivered or clean means check Downloads for "PAIRFECT - HIUSA - ... (revised 2026-12-03).docx" and the PDF, copy both into "C:/Users/JM/Downloads/HIUSA Drive upload (2026-12-03)/", confirm the 5 verified citations are in the References (T-044), then diff the facts docs/ieee/body.tex states against the delivered paper (T-039 follow-up). Any other status: read the last result in the journal with a python filter, add or fix a stage in apply-v2.js (insert before S7, keep earlier stages unchanged so they replay from cache), resume with resumeFromRunId.

## Commands to get back to green
```bash
node ~/.claude/wf-alive.mjs wf_567d92be-db8                    # RUNNING or DONE
curl -sk https://13.228.227.182/api/health                    # sha 024b7e457819
sha256sum D:/Claude/scratch/hiusa-fullpaper/PAIRFECT-HIUSA-shared-snapshot-2026-12-03.docx   # starts 2f86869d531995be
git -C C:/BSIT/React/Hiusa-FULL log --oneline -1               # 3fe5dd28 or later
```

## Decisions already made, do not relitigate
- Everything in the session 20 list stands (precedence, testing cut, role names, references, matrix, LaTeX both, never edit the live OneDrive paper or the master).
- SR page window +6 and landscape 59 pages accepted (addendum section 15 rulings); later windows widened by 6.
- One name per role overrides exception 7: the T-003 block says Organization Admin in the paper and in both part files.
- LaTeX: no check-mark grid (its rows cite unlisted and banned sources) and no 11.5 additions (the body carries none of the supporting sentences); HIUSA Table I Monetization cell blank until the group reads Figure 9.

## Open questions for Jade
- Drag "C:/Users/JM/Downloads/HIUSA Drive upload (2026-12-03)/" into Drive once the final paper lands (connector limit about 7 MB per file).
- End the stray WINWORD processes in Task Manager (one from 17:33 is not the run's).

## Gotchas found the hard way this session
- A workflow journal lives under the session that launched it: after /clear, copy the run folder from the old session's subagents/workflows into the new session's before resumeFromRunId.
- Stop a running workflow with TaskStop before resuming with an edited script, or the old copy keeps going on the old stage list.
- Bash heredocs here collapse `\\` to `\`: use raw python strings (r"...") for LaTeX text in fix scripts.
- wf-alive can show a stopped agent as the current stage; the newest agent-*.meta.json in the run folder names the real stage.
- Drive connector cannot replace file content: upload a new copy, then trash the old (recoverable).

## Files touched
- docs/ieee (body.tex, abstract.tex, refs.bib, CHECK.md, SOURCES.md, PDF) and docs/acm (refs.bib, PDF): committed 3fe5dd28.
- docs/TASKS.md: T-039, T-042 closed; T-041, T-043 evidence added.
- D:/Claude/scratch/hiusa-fullpaper/map/apply-v2.js (stages S6F, S6G, S6H; SR accept; S4-X1/X2 pointer; re-audit reads working.docx), EDIT-PLAN-ADDENDUM.md (section 15 rulings).
- Downloads part files (2) renamed; Drive copies replaced.

## Masterprompt for the next session
```
HIUSA (personal project, no Prime conventions). Opus plans and talks to Jade; Sonnet builder-lean agents do the work; one Opus reviewer judges; workflows allowed (ultracode on). Permission prompts are answered, never bypassed.

Read first: docs/HANDOFF.md, then the top and section 15 of D:/Claude/scratch/hiusa-fullpaper/map/EDIT-PLAN-ADDENDUM.md, then memory project_paper_format_rulings_1203.

Objective: deliver the group's capstone paper with every post-defense revision applied, accurate on every page, formatted to the school manual, in Jade's Drive for him to check; IEEE and ACM are done (3fe5dd28).

Tasks in order:
1. T-035: `node ~/.claude/wf-alive.mjs wf_567d92be-db8`. If DONE, read the last result in its journal.jsonl with a python filter (path in HANDOFF In flight; if the journal is missing in this session, copy the run folder in first). Delivered: copy the PDF and docx into "C:/Users/JM/Downloads/HIUSA Drive upload (2026-12-03)/". Failed: fix the owning stage by inserting a stage before S7 in apply-v2.js and resume with resumeFromRunId.
2. T-044: confirm the 5 verified citations are in the delivered References; the 4 unfound go to the group list.
3. T-039 follow-up: compare the facts in docs/ieee/body.tex with the delivered paper; if any differ, fix, recompile with D:/Claude/tools/tectonic/tectonic.exe (0 errors, 0 overfull, 0 dashes), commit by path, re-upload.
4. T-041, T-043: close with evidence once the paper is delivered; tell Jade what is in Drive and what he drags from Downloads.
5. T-045: give Jade the group list (addendum section 14 plus the 47 pictures with old role labels in checkpoints/SR.manifest.json and the blank Table I Monetization cell).

Never: edit the live OneDrive paper or the read-only master; em or en dashes; a done-claim without a check that can fail; git add -A.
```
