# Handoff: HIUSA full revised paper DELIVERED, 2026-12-04 01:00 PHT (session 21)

## State in one line
The revised group paper is delivered: 699-page PDF (sha256 ae7305d8) over the old Downloads PDF (old backed up, f898c192) and the revised docx (5a84bd79), copies in "C:/Users/JM/Downloads/HIUSA Drive upload (2026-12-03)/" for Jade to drag into Drive; Opus review then re-review clean on the paper; IEEE/ACM done (3fe5dd28). Prod unchanged on 024b7e45.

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
- T-043 [In progress] Drive: every deliverable in Google Drive; final paper still to come
- T-046 [Planned] Paper: use case actor labels centered under the stick figures, all 21 figures, swap in paper and part files
- T-047 [Planned] System: graphs on every role dashboard (Jade's reference style), deploy, refresh paper screenshots
- T-045 [Planned] Paper, group: content only the group can write (addendum section 14)
- Closed this session: T-035 (delivered, review clean, sha256 ae7305d8 / 5a84bd79), T-038 (13 evidence links, HTTP 200), T-041 (role names), T-044 (5 added, 4 to group list), T-039 (commit 3fe5dd28, tectonic 0 errors / 0 overfull / 0 undefined, Drive 1rQjLTZXFpvlR2yY_XglibOLg7I1S5-67), T-042 (commit 3fe5dd28, Drive 1TxUxrOrvfK2NQPTdNI7-scDjj8olFCjc)

## Asks reviewed
| # | Quote | T-ID or 'not a task' |
|---|---|---|
| 1 | "Go hiusa ... please be done with everything fast" | T-035, T-039, T-042, T-043, T-045 |
| 2 | "I want those done thank you lets complete it" (Chapter IV long sentences and four-decimal means, landscape 58, T-003 part renames) | T-035 (stage S6G), T-041 |

## Done and verified
- T-039 / T-042: `grep -c Overfull docs/ieee/hiusa-ieee.log` prints 0; ACM final pass 0 errors; dash scan 0; `git log --oneline -1 -- docs/ieee` prints 3fe5dd28; Drive sizes equal local (1225071, 1267480).

## In flight
- Nothing running.

## The very next action
T-047: write the per-role dashboard graph spec from the real dashboard endpoints, then build.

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
1. T-047 (first, group is filming soon): graphs on every role dashboard. Panel 1 said "improve the dashboard for each user, reflect the important information"; the group says the dashboards still have no graphs; Jade ruled 2026-12-06 with a reference picture (Metabase-style): a big KPI number with change vs the previous period, a progress-to-goal bar, bars plus a line over time, a donut by category, stacked bars per period. Map to each role's real data (SAO: organizations and approvals by status, college comparison; Department Head: college orgs, events, budgets; Organization Admin and finance officer: income vs expense per month, budget used vs allocated, collections by category, forecast vs actual; officer: tasks by status, events; student: fees paid, events attended, elections). Reuse client/src/components/charts (TrendChart, FinancialForecastChart) and the existing dashboard endpoints first; HIUSA palette only (CLAUDE.md), Poppins, plain labels, empty states, mobile one column. Plan the per-role spec first (ui-ux-architect gate), build with builder-lean slices on disjoint role folders under client/src/pages/roles, one Opus review, vitest --maxWorkers=4, e2e per tests.yml, deploy per CLAUDE.md established patterns (dump first), prove with screenshots of each role's dashboard on https://13.228.227.182. Then refresh the dashboard screenshots in the paper (T-028).
2. T-046: use case figures: every actor label (e.g. "All Users") centered under its stick figure in all figures; sources docs/revisions/T-003-use-cases (draw_figures.py, _style.iuml, *.puml, v2/). Re-render, look at every PNG, then swap the pictures (same size) in D:/Claude/scratch/hiusa-fullpaper/working.docx, the T-003 part and the combined revisions docx in Downloads, re-export the PDF, page count unchanged, copy to "C:/Users/JM/Downloads/HIUSA Drive upload (2026-12-03)/".
3. T-043: ask Jade whether he dragged the Drive upload folder into Drive folder 1UbSSRO-LOLVZJ-ScGo998AQvjt6WPMVh; close with links.
4. T-045: give the group the list (addendum section 14, the 47 pictures with old role labels in checkpoints/SR.manifest.json, 4 unfound citations, blank IEEE Table I Monetization cell, held items in checkpoints/CHANGE-LOG.md).
5. T-026: cleanup after sign-off.
Evidence PDFs already number their own figures (D.n, E.n), commit c12db74b.

Never: edit the live OneDrive paper or the read-only master; em or en dashes; a done-claim without a check that can fail; git add -A.
```
