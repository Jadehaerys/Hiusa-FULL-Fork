# Handoff: HIUSA paper revisions final, system revisions deployed, 2026-12-03 (session 18 end)

## State in one line
Prod runs 024b7e45 (deployed 2026-12-03, health sha 024b7e457819, /up and /login 200, six units active, backup /var/backups/hiusa/hiusa_db-pre-deploy-20261202T185741Z.sql.gz). main = origin/main = fork/main after the handoff commit. Jade uploads ONE file: "C:/Users/JM/Downloads/HIUSA Revisions for Drive (2026-12-02)/HIUSA Revisions (Final, 2026-12-02).docx" (156 pages, Parts 1 to 10, 21 images). The 15 separate docx and supporting evidence sit in its "Separate parts (same content)" subfolder.

## Done and verified this session (each round closed by one Opus review)
- Evidence notes the system can prove are closed: CI counts, Tables 92/93 tallies, cross-org refusal, duplicate vote and tally, claim once, payment once in ledger and report, lapsed stock, audit entries (4 new test classes, each watched red), deployed-build rerun, restore report, Python forecast path, Groq rerun with per-case reasons, budget advice on an approved budget. Evidence: D:/Claude/scratch/hiusa-evidence-1202/.
- FINDING: the pre-reset "real ledger" is 12 seed + 6 test rows; every draft says "pre-reset database (seed and test entries)". Memory project_preset_ledger_not_real.
- Coverage audit of all 26 panel comments: none missing; three group-owned (SAO interview, Section E coding, acceptance forms).
- New Part 6 (docs/revisions/T-028-system-revisions.md, 11 screenshots in T-028-screens/): manuscript text for the dashboards, budget allocation and predicted-versus-actual, placed in Chapter III Storyboard screens, the AI architecture paragraph and the Level 2 Figure 21 and 22 descriptions. Screens are from a local copy of the deployed build; demonstration data is labelled.
- Use cases labelled Level 1 (Figure 20) and Level 2 (Figures 21 to 29). Contradictions fixed (Claude 8 of 8, page 6, conclusion at page 675 not Chapter V, session notes out of paste-ready text).
- System: forecast accuracy chart fixed (peso labels clipped; actual line stopped a month early because the draw-in dash length went stale after the width measure), 3 tests red then green, deployed. CI fixed: e2e dates read the active semester from the API (Dec 31 / Jan 1 edge proven by client/e2e/support/semester.check.mjs, 12 of 12), Pint on the audit test. CI run 46942487272 green, six jobs.
- Prod data: semester 2 created upcoming (id 3, 2027-01-01 to 2027-05-31) through the SAO's store action with its audit row; dump /var/backups/hiusa/pre-semester2-20261202T172834Z.sql.gz. Planning roles can pick it in the period picker to file January events.

## The very next action
Nothing for the session until the group answers. Jade's hand: upload the final docx; T-016 fingerprint reader; T-017. SAO's hand: activate semester 2 on 1 January 2027 (T-032). Group: 33 [EVIDENCE NEEDED] markers (Section E, Table 95 forms, SAO interview, fingerprint sheet, ethics, timing, real PSITS ledger).

## Commands to get back to green
```bash
curl -sk https://13.228.227.182/api/health                    # sha 024b7e457819
gh run list -R prodoc-zen/Hiusa-FULL -L 1 --workflow Tests      # 024b7e45 success
node --test C:/BSIT/React/Hiusa-FULL/client/e2e/support/semester.check.mjs   # 12 pass
```

## Rebuild recipe (if a part changes)
D:/Claude/scratch/hiusa-t027: build-1203c.py, convert-1203c.ps1, merge-final-1203c.ps1, verify_1203c.py (latest copies; the older convert_t027c/build-final target the superseded flat folder). Back up the Drive folder first. check.py's 10 FAIL lines are all against the superseded 2026-12-01 folder; the figures docx checks pass.

## Decisions already made, do not relitigate
- Groq results stay on gpt-oss-20b; production falls back to gpt-oss-120b.
- Screenshots never come from production; local copy of the deployed build, demonstration data labelled.
- Semester 2 is not activated early (the 11-06 rollover had to be reverted).

## Gotchas found the hard way
- SSH: `-i ~/.ssh/hiusa-lightsail.pem ubuntu@13.228.227.182`; DB is hiusa_db. Tinker scripts: write to /tmp and run `hiusa-artisan tinker /tmp/x.php`; to act as a user set Auth::setUser and call the controller directly (app()->call left the request user null).
- Never `git worktree remove` raw; use C:/BSIT/PrimeAiWork/_tooling/worktrees/wt-remove.mjs. Worktrees left: hiusa-r28, hiusa-aieval, hiusa-shots (clean up under T-026).
- Agents cannot read server/.env in worktrees; pass settings as process env (D:/Claude/scratch/hiusa-shots/shotsenv.sh).
- Any e2e date must go through client/e2e/support/semester.js; plain today+N breaks every December and May.
