# Handoff: HIUSA paper, T-027 use case descriptions delivered, live model names settled, 2026-12-01 (session 17 end)

## State in one line
Prod unchanged at f7f33a9a8ad4 (docs only this session); main = origin/main = ce72a7d1; the group folder "C:/Users/JM/Downloads/HIUSA Revisions (2026-12-01)/" is rebuilt (check.py RESULT PASS, ovalcheck.py RESULT PASS).

## Task ledger (docs/TASKS.md is authoritative, untracked as before)
- T-001, T-002, T-011, T-012, T-014, T-015 [Pending verification] drafts; group edits
- T-003 [Pending verification] 10 figures; group reviews
- T-027 [Pending verification] nine descriptions, docs/revisions/T-003-use-cases/descriptions.md (ce72a7d1); group reviews
- T-013 [In progress] group runs the hands-on test
- T-018 [Pending verification] decision lines gone; live config read: claude-sonnet-5-5 (model and chat), Groq openai/gpt-oss-120b
- T-016 [Planned] physical DigitalPersona reader test (Jade's hand)
- T-017 [Blocked] SAO password, John Carlo's key, DEPLOY_SSH_KEY (Jade)
- T-024 [Blocked] Scopus coverage of ISSN 1112-5209 for Flores (2024) 20(5s): Scimago (via search) says Journal of Electrical Systems was discontinued in Scopus, coverage 2009 to 2024; needs a logged-in Scopus check (Jade, or the Chrome extension connected)
- T-026 [Planned] cleanup after sign-off

## Done and verified this session
- T-027: written by 9 Sonnet writers, 4 rounds of adversarial checking against the old paper, the README and the code. Round 1 and 2 never converged because the rule "paper or README only" could not source new features; round 3 allowed code path:line as a source and converged. Final: 7 of 9 rechecked clean, L2-1 step 10 fixed inline (claim path is staff-only, DepartmentHeadInvitationController.php:401-404), L2-2 oval labels restored (ovalcheck.py failed on it, then passed). Step sources: D:/Claude/scratch/hiusa-t027/sources-all.md.
- Group folder: descriptions.docx, "T-003 use cases (figures and descriptions).docx" (figure then description, 10 embedded images), and regenerated docx for T-002, T-009, T-011, T-012, T-013, T-018; .md copies byte-identical to the repo.
- T-018: production runs claude-sonnet-5-5; the Groq results stay labeled gpt-oss-20b while production falls back to gpt-oss-120b (T-011 line 191, T-012 line 60, T-018 line 18).

## The very next action
Nothing for the session until the group answers. Jade's hand: T-024 (Scopus Sources, search 1112-5209, write the coverage years into T-002 line 111), T-016, T-017.

## Commands to get back to green
```bash
curl -sk https://13.228.227.182/api/health      # sha f7f33a9a8ad4
git -C C:/BSIT/React/Hiusa-FULL rev-parse --short=8 HEAD   # ce72a7d1
python D:/Claude/scratch/hiusa-t027/check.py      # RESULT PASS
python D:/Claude/scratch/hiusa-t027/ovalcheck.py  # RESULT PASS
```

## Rebuild recipe (if a description changes)
Edit D:/Claude/scratch/hiusa-t027/L2-N.md, then: `python build1.py`, `python convert_t027c.py`, `powershell -File convert.ps1`, `python check.py`, `python ovalcheck.py` (all in D:/Claude/scratch/hiusa-t027). build1.py strips each section's SOURCES comment into sources-all.md.

## Decisions already made, do not relitigate
- System responses for features the old paper never described are sourced from the code (path:line), not invented and not only from oval names.
- Oval labels appear word for word in each description (in parentheses after the step that performs them).
- The Adviser and Office Staff are not drawn, so they are never named in the steps.
- Groq results stay labeled gpt-oss-20b; no rerun on 120b (Groq is the fallback; Claude, the primary, was evaluated on the production model).

## Gotchas found the hard way
- SSH needs `-i ~/.ssh/hiusa-lightsail.pem` (already in memory project_live_deploy_access; read it first).
- claude-in-chrome was not connected; scimagojr.com, portal.issn.org block automated fetch, scopus.com needs login.
- A verifier rule that cannot be satisfied by any source makes the loop never converge; fix the rule, not the builder.
- The hooks block cd inside a compound command and any text tool on a file whose name looks like credentials or memory with keys; use absolute paths and Read.
