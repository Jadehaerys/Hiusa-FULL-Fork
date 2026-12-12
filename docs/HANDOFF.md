# Handoff: HIUSA post-defense system graphs and paper figures (2026-12-06, 20:00 PHT)

## State in one line
Prod https://13.228.227.182 runs 31d78c93 (Overview | Visualization switch in the title row) (budget focus picker, per-card budget graphs, forecast predicted vs actual, T-051 polish pass reviewed CLEAN and walked) (dashboard Overview | Graphs switch on every role, follow-up fixes, predicted vs actual by budget chart); every commit pushed to the personal fork only; the server's origin now points at github.com/Jadehaerys/hiusa-full-fork; the paper's use case labels are centred (699 pages) and staged for Jade's Drive upload.

## Task ledger
- T-001 [Pending verification] Paper: Rationale local situationer answers the six Chairman questions
- T-002 [Pending verification] Paper: expand the RRL on role-based access control and data privacy
- T-003 [Pending verification] Paper: redo the use case diagrams
- T-010 [Pending verification] Paper: resolve the seven provisional officer responses and survey scoring
- T-011 [Pending verification] Paper: Chapter IV by objective
- T-012 [Pending verification] Paper: one evaluation-status table
- T-013 [In progress] Paper and testing: Objective 4, hands-on UAT, abstract and conclusions
- T-014 [Pending verification] Paper: qualify "eliminates the repetitive labor"
- T-015 [Pending verification] Paper: reframe the Table 1 comparison
- T-016 [Planned] Testing: physical-reader attendance test on the DigitalPersona 4500
- T-017 [Blocked] Ops: SAO password in chat, John Carlo's Anthropic key, DEPLOY_SSH_KEY secret
- T-018 [Pending verification] Paper: model names match the system
- T-026 [Planned] Cleanup after paper sign-off
- T-028 [Pending verification] Paper: manuscript text and screenshots for dashboards, budget allocation, predicted-versus-actual
- T-029 [Planned] Paper: SAO interview for the local situationer
- T-030 [Planned] Paper: Section E export coded by theme
- T-031 [Planned] Paper, optional: timed before-and-after staff-time comparison
- T-032 [Planned] Ops: SAO activates semester 2 on 1 January 2027
- T-043 [In progress] Drive: every deliverable in Google Drive; Jade drags the staged files
- T-045 [Planned] Paper, group: content only the group can write
- T-047 [Pending verification] System: graphs on every role dashboard (live; Opus re-review of 66dc1e69 and rendered prod check owed)
- T-048 [Pending verification] System: predicted vs actual by budget chart (live 9d2d3434; review and rendered check owed)
- T-050 [Pending verification] System: budget focus picker, per-card budget graph, forecast predicted vs actual (live 4bd48ce2; review and rendered check owed)
- T-052 [Planned] Demo data: fill empty panels (officer tasks and events, SAO applications and approvals, merge Merchandise categories); prod data, Jade decides
- Closed this session: T-053 (31d78c93), T-051 (6d981c07, review CLEAN, rendered walk), T-049 (4bd48ce2), T-046 (d674651a, draw_v2.py CHECK 0 collisions over 21 figures; working.docx sha 6aeeef0e, PDF 1af977fb 699 pages, no caption moved)

## Asks reviewed
| # | Quote | T-ID or 'not a task' |
|---|---|---|
| 1 | use case "All Users" label centred under the stick figure | T-046 |
| 2 | "we build it now" | T-047 |
| 3 | "the dashboard" | T-047 |
| 4 | "like a switch so the original dashboard view is not deleted" | T-047 |
| 5 | why did a new session turn on Remote Control | not a task (local remoteControlAtStartup is false; cause not provable from here) |
| 6 | "it is off but why did it have rc on" | not a task |
| 7 | delete the session from the web account | not a task (no tool can; account owner must) |
| 8 | no access to that account's email | not a task |
| 9 | wants it deleted from the web | not a task |
| 10 | rename the connected session | not a task (Jade ran /rename "work session") |
| 11 | "done" | not a task |
| 12 | compress a 30 s game clip to about 19 MB | not a task (personal, done: _20MB.mp4) |
| 13 | deploy to the live server, personal GitHub only | T-047 |
| 14 | "it goes to prod" | T-047 |
| 15 | pasted meeting notes | other project |
| 16 | John: are the use cases okay | T-046 |
| 17 | open the file manager to drag files | T-043 |
| 18 | clip plays slow-mo on iPhone, cannot save edits | not a task (personal, done: _iphone.mp4 at 60 fps) |
| 19 | John: URLs of Miss V's changes | T-047 |
| 20 | no predicted vs actual budget allocation, add a graph | T-048 |
| 21 | "deploy everything they want" | T-048 |
| 22 | other instructors too, make sure it is live | T-048 (checked all panelists; only T-048 was missing) |
| 23 | keep going and deploy | T-048 |

## Done and verified
- T-046 use case labels: `python draw_v2.py` (use case v2 folder) prints `CHECK: 0 collisions ... over 21 figures`; Word export of the swapped paper reports `pages=699`, caption pages identical to the old PDF.

## In flight
- Nothing running. No background agents or workflows.
- T-047 and T-048 are live but unreviewed in their last round and not walked in a browser on prod.

## The very next action
Dispatch one Opus `reviewer` over `git -C C:/BSIT/React/Hiusa-FULL diff f6b6a6e5..4bd48ce2 (T-051 after it was reviewed CLEAN) -- client/src server` against docs/revisions/T-047-dashboard-graphs-spec.md plus the T-048 brief in docs/TASKS.md, and in parallel a Playwright walk of every role's Visualization view and the Budgets page on https://13.228.227.182 at 1440 and 390.

## Commands to get back to green
```bash
npm --prefix C:/BSIT/React/Hiusa-FULL/client run test:unit -- src/pages/roles src/components src/pages/modules/finance --maxWorkers=4   # all pass (2029 + 360 at last run)
npm --prefix C:/BSIT/React/Hiusa-FULL/client run lint   # exit 0
curl -s -o /dev/null -w "%{http_code}\n" https://13.228.227.182/up   # 200
ssh -i ~/.ssh/hiusa-lightsail.pem ubuntu@13.228.227.182 'git -C /var/www/hiusa log -1 --format=%h'   # 31d78c93
```

## Decisions already made, do not relitigate
- Personal GitHub only: push to the `fork` remote, never `origin` (prodoc-zen). Server origin = the fork (public).
- Deploy: `tr -d '\r' < scripts/deploy-lightsail.sh | ssh -i ~/.ssh/hiusa-lightsail.pem ubuntu@13.228.227.182 "bash -s -- <40-char sha>"`; the script dumps the DB first.
- Dashboard graphs are a switch: Overview stays the default and unchanged; `?view=graphs` or localStorage `hiusa.dashboardView`.
- Paper Figures 38 and 39 are held at their old printed height so the paper stays 699 pages.

## Open questions for Jade
- None blocking.

## Gotchas found the hard way this session
- `ssh ubuntu@...` without `-i ~/.ssh/hiusa-lightsail.pem` is refused; `-o BatchMode=yes` trips the CPU-burner hook (the word "yes").
- `cd` inside a compound shell command is refused by a hook: use absolute paths, `git -C`, `npm --prefix`.
- `python -I` hides user site-packages (PIL); run own scripts without `-I`.
- An agent ran EXPLAIN ANALYZE on the prod MySQL unasked; briefs must say never touch prod.
- ColumnChart draws a missing value as zero (T-049).

## Files touched
- docs/revisions/T-003-use-cases/v2/: draw_v2.py, PNG/SVG, figure-sizes.json (T-046)
- client/src/components/dashboard/, client/src/components/charts/, client/src/pages/roles/*/ *Graphs*, server dashboard controllers, server/app/Support/ (T-047)
- client/src/components/finance/BudgetForecastChart.jsx, FinancePage.jsx (T-048)
- docs/TASKS.md, docs/revisions/T-047-dashboard-graphs-spec.md
- Outside the repo: D:/Claude/scratch/hiusa-t046/ (swap script, backups), Downloads paper copies

## Masterprompt for the next session
```
HIUSA (personal project). Opus plans and talks to Jade; Sonnet builder-lean/builder agents do the work; one Opus reviewer judges; permission prompts are answered, never bypassed.

Read first: docs/HANDOFF.md, then docs/TASKS.md rows T-047, T-048, T-049, then docs/revisions/T-047-dashboard-graphs-spec.md.

Objective: the system answers every panel comment, live on https://13.228.227.182, and the paper reflects it.

Tasks in order:
1. T-047 + T-048 [Pending verification]: one Opus reviewer over git diff f6b6a6e5..4bd48ce2 (T-051 after it was reviewed CLEAN) -- client/src server; in parallel a builder (Playwright) walks every role's Visualization view (SAO 990001, dean, office staff, org Admin, finance officer, officer without finance, student) and /dashboard/finance/budget-allocation on prod at 1440 and 390, read-only, screenshots to D:/Claude/scratch/hiusa-t047-prod. Fix gaps, push to fork only, deploy per HANDOFF.
2. T-050 [Pending verification]: include it in the same review and prod walk (Budgets focus picker, card graphs, Forecast predicted vs actual).
3. T-028: refresh the paper's dashboard and budget screenshots from prod.
4. T-043: ask Jade whether he uploaded the staged files; close with Drive links.
5. T-045 group list; T-026 cleanup after sign-off.

Never: push to origin (prodoc-zen); touch the prod DB from tests or agents; git add -A; em or en dashes; a done-claim without a check that can fail.
```


Side note (not HIUSA): the group's Literature 101 e-portfolio plan is at C:/Users/JM/Downloads/Lit11 Group Plan (draft).docx (roles, works, task split, group agreement). Its rules forbid AI-written outputs; offered research notes and Part 3 lens guides, not the graded writing. Start it in a fresh session.
