# Sources for hiusa-ieee.tex and hiusa-acm.tex

The body, abstract and index terms are shared: `body.tex`, `abstract.tex` and `keywords.tex` in this folder are input by both `hiusa-ieee.tex` and `../acm/hiusa-acm.tex`. The section tables below cite `hiusa-ieee.tex` by section; the text now sits in `body.tex`. The section "Revision of 3 December 2026" at the end records what changed after the independent check.

Short names. REV = `C:/BSIT/React/Hiusa-FULL/docs/revisions/`. PARA = `D:/Claude/scratch/hiusa-fullpaper/map/paragraphs.jsonl` (paragraph index `i`; its text field is cut at 160 characters, so full text was read from the same paragraph in `D:/Claude/scratch/hiusa-fullpaper/working.docx`, read only, and from `D:/Claude/scratch/hiusa-fullpaper/audit/_c1.txt`, `_c2.txt`, `_c3a.txt`, `_c4.txt`, `_s1.txt`). PDF = `D:/Claude/scratch/hiusa-fullpaper/map/baseline.pdf`. T-0xx = file in REV. Printed page = PDF page minus 44 from Chapter I.

Lines marked [EVIDENCE NEEDED] or [NOTE FOR THE GROUP] in the sources were not used as facts. Where a source line was an open item, the paper states it as a limitation.

## Title block

| Claim | Source |
|---|---|
| Title "HIUSA: An AI-Integrated Student Governance and Financial Management System" | PARA 0 (printed in capitals with "AI - INTEGRATED"); the casing and hyphen follow the abstract title in PARA 45 |
| Authors John Carlo L. Borgueta, Ayn Lorebelle E. Cavan, Mary Jasmin P. Ompad, Jade Mykel R. Ventic | PARA 11 to 14, printed "Borgueta, John Carlo L." and so on; reordered to given name first as IEEE requires, spelling and initials unchanged |
| Affiliation College of Computer Studies, University of Cebu Lapu-Lapu and Mandaue, Philippines | PARA 4 ("College of Computer Studies, University of Cebu - Lapu-Lapu and Mandaue"); "Philippines" from the task brief. No emails: none are printed. The adviser (PARA 18) is not an author and is not listed |

## Abstract (244 words)

Taken from the T-013 revised abstract (section 2), trimmed as T-013 allows for a 250 word cap.

| Sentence starts | Source |
|---|---|
| "This study presents HIUSA ..." through "... event planning." | T-013 section 2, first paragraph (twelve modules, OLS, Rule-Based Weighted Scoring, rule-based budget advisory, biometric attendance verification, LLMs); also PARA 45 |
| "The study used a descriptive-quantitative design ..." | T-013 section 2, second paragraph; PARA 46 |
| "Survey data came from 398 included respondents: 186 ... 204 ... eight" | T-013 section 2; PARA 3497 (Chapter III, Research Respondents) |
| "Respondents reported ... grand means 4.42, 4.39, and 4.45 ... 4.40, 4.37, and 4.56" | T-013 section 2; PARA 46; paper Tables 112 to 117 |
| "These means show perceived acceptability." | T-013 section 2 |
| "On invented test data, an approved merchandise payment reached the ledger and the financial report once (42 automated tests passed), and a reconciliation ... passed 13 checks and failed none" | T-013 section 2; T-012 rows "Ledger parity" and "Reconciliation on the pre-reset database"; reworded on 3 December 2026 after CHECK row 1 (data qualifier added, ledger and financial report named as in the Conclusion) |
| "Forecast accuracy ... only one month was scored" | T-013 section 2; T-012 row "Financial forecast accuracy" |
| "The AI features were checked automatically ... Claude Sonnet 5.5, Groq, and a built-in template; writing quality was not rated." | T-013 section 2; T-018 section 1 |
| "Hands-on acceptance testing and physical fingerprint-reader testing are pending." | T-013 section 2; T-012 rows "Fingerprint attendance", "Alpha testing", "Hands-on user acceptance testing" |

Index Terms: the paper's keywords, PARA 48 ("Keywords: Student Governance; Financial Management; AI-Integrated System; Ordinary Least Squares Regression; Rule-Based Weighted Scoring; Digital Elections; Agile Development").

## I. Introduction

| Sentence starts | Source |
|---|---|
| "Student governance gives students a formal means ..." | PARA 3133 (cites Matthews & Dollinger, 2023) |
| "In Philippine higher education institutions, Student Body Organizations (SBOs) commonly serve ..." | PARA 3133 (same paragraph); "at UCLM they conduct governance, financial, and organizational functions": PARA 3492 (Research Environment) |
| "The study's own survey ... 398 ... 186 ... 204 ... eight" | T-001 section "Local situation at UCLM", first paragraph |
| officers "review financial transactions ... (M = 4.38, SD = 0.79)", "preparing financial reports ... (M = 4.35, SD = 0.81)" | T-001, "How SBOs currently manage their financial transactions" (Table 110 items 1 and 3) |
| students "receive announcements ... (M = 4.44, SD = 0.69)" | T-001, "How announcements ..." (Table 109 item 1) |
| advisers "highest rating ... (M = 4.75, SD = 0.46)" | T-001, "How organizational records are preserved" (Table 111 item 13) |
| "Means of 4.21 to 5.00 are read as Strongly Agree." | T-001; PARA 3528 to 3547 (Table 3) |
| "127 of the 204 officers (62.25%) use digital tools ..." | T-001, "Evidence that these processes are fragmented" (Table 107) |
| "These are respondents' perceptions ... do not measure time lost, errors, or approval turnaround." | T-001, last paragraph of that section |
| "The literature reports similar conditions. Governance structures can keep records ..." | PARA 3134 (Mujahidin et al., 2026; Cheong & Nyaupane, 2022); wording "can keep" follows the T-014 qualification |
| "Philippine student organizations are described as relying on spreadsheets ... [Alarcon, Aquino]" | PARA 3135 |
| "difficulties in financial recording ... [Defianto]" | T-001, financial transactions subsection |
| "Students rely on several channels ... [Gilani]" | T-001, announcements subsection |
| "leadership transitions put institutional knowledge at risk [Mutya, van der Walt]" | T-001, records subsection |
| "Earlier systems improved specific functions ... standalone solutions that lack integration" | PARA 3141 |
| "HIUSA responds to this gap with one platform ..." | PARA 3142 |
| "The system is intended to bring the records ... The study does not measure staff time before and after adoption." | T-014 section 3, Priority A first row, revised sentence |
| General objective | PARA 3167 |
| Specific objectives 1 to 4 | PARA 3170 to 3183 |

## II. Related Work

| Sentence starts | Source |
|---|---|
| "OLS fits a straight-line model ..." | PARA 3280 |
| "Hjalmarsson and Kiss used OLS ... Caboverde applied it ..." | PARA 3281, 3282 |
| "Rule-based decision support with weighted criteria ..." | PARA 3285 |
| "Zhu et al. combined ... Chen and Utama combined ..." | PARA 3286 |
| "Large language models (LLMs) condense and generate structured text. Zhang et al. found ..." | PARA 3292, 3293 |
| "Zytek et al. and Martens et al. ... more than 90%" | PARA 3294 |
| "HIUSA uses an LLM only to draft or explain ..." | PARA 3298 (last two sentences); T-014 row on Chapter II Large Language Models, revised sentence ("has not measured whether the drafts ... save officers time") |
| II-B: all sentences | T-002 section 2 (proposed RRL subsection), paragraphs 1 to 6: access control definition (Mollakuqe & Dimitrova), Saltzer & Schroeder, Sandhu et al., Ferraiolo et al., OWASP 94%, Flores 94.12% of 17 websites, Mollakuqe & Dimitrova, Chaabane et al., RA 10173 Section 20, and the four design expectations |
| II-C: "Table I compares HIUSA ... does not show that HIUSA performs any of them better" | T-015 section 5, proposed replacement text, paragraph 1 |
| "HIUSA combines these functions in one system for four reasons ..." and the costs sentence | T-015 section 5 paragraph 2 and section 4 (the four reasons; paragraph beginning "State the costs as well") |
| Table I rows | T-015 section 2 (Table 1A). Voting: Tabanao & Cece (2025), Table 115 item 10 M = 4.48, `ElectionCastBallotTallyTest.php` six voters. Events: Table 112 item 1 M = 4.34, Table 113 item 3 M = 4.47, UTHM 84.8% (paper page 48). Merchandise: Table 113 item 8 M = 4.43, `MerchandiseClaimVerificationTest.php`, `MerchandiseClaimOnceTest.php`; "payment proof is verified by hand" from the "Same function with one difference" cell. Sales and inventory: Table 116 item 8 M = 4.39, `MerchandisePaymentReachesReportOnceTest.php`, `StoreNoticesTest.php` |

## III. Methodology

| Sentence starts | Source |
|---|---|
| "The study used a descriptive-quantitative design ... Input-Process-Output ... Mactan Bridge ... iterative" | PARA 3482, 3486, 3492, 3484 |
| "Respondents were students ... Senior High School Department and eight colleges" | PARA 3495 (nine departments listed: SHS plus eight colleges) |
| "Sincerity-checking questions ... failed two or more direct checks" | PARA 3496 |
| "Of 456 responses ... 398 (87.28%) ... 58 (12.72%) ... 391 strictly valid ... seven provisionally included ... 186 (46.73%), 204 (51.26%) ... eight (2.01%)" | PARA 3497; Table 2 (PARA 3499 to 3514) |
| "The paper states neither the sampling method nor the population sizes." | T-001 note 6 |
| "Recomputed from the raw officer export ... none of the 52 officer items ... 0.088" | T-011 section 2; T-012 row for SBO Officers (T-010-exact-recompute.md sections 1, 4, 7) |
| Instrument sections A to E | PARA 3517 |
| Likert scale and weighted mean | PARA 3518, 3526; Table 3 bands PARA 3528 to 3547 (the paper labels the lower bands "No strong opinion or undecided", "Disagreed but not completely", "Completely disagreed") |
| "This scale is the only rule the study uses to read acceptability; it sets no separate threshold." | T-013 section 1 |
| PSITS records | PARA 3519, 3567 |
| RA 10173 and ethics approval of 2 September 2026 | PARA 3568, 3567 |
| Agile, six phases, Business Model Canvas, functional decomposition, user stories, Gantt chart | PARA 3572, 3576 to 3581 (Ghimire & Charters, 2022) |
| React.js, Laravel, sprints | PARA 3579 |
| Vitest, PHPUnit, pytest, Playwright, 791 manual test cases, alpha testing by the four proponents, user acceptance testing | PARA 3580; T-012 rows "Alpha testing", "Hands-on user acceptance testing" (rating forms blank: T-013 section 1) |

## IV. System Design and Implementation

| Sentence starts | Source |
|---|---|
| "HIUSA is a client-server web application ... React.js ... Laravel ... MySQL ... Python service" | PARA 3579, 3658 (Python service called by the Laravel server), Fig. 1 (storage "MySQL Database") |
| "The system has twelve functional modules: ..." | PARA 3579 (module order in the Development Phase); count of twelve: PARA 45 |
| "Biometric attendance uses the DigitalPersona 4500 fingerprint reader." | PARA 3142 |
| Fig. 1 | Redrawn as vector (TikZ, `figures/architecture-tikz.tex`) from Figure 19 of the paper (PARA 3686), same layers, boxes and arrows, with the forecast facts corrected to the server code. The first build used a crop of PDF page 136 of baseline.pdf; it is replaced. See "Revision of 3 December 2026" |
| "The use case diagram (Fig. 2) has five actors ..." | T-003-use-cases/v2/L1-main.png; task brief (five actors, Treasurer is an SBO Officer position); PARA 3689 (adviser holds an Admin seat; office staff act in the Department Head's name) |
| "The SAO is the institution-level user; it opens the academic year ... approves ... financial reports with the Department Head." | PARA 3192, 3200 (Scope and Limitations) |
| "The Department Head oversees one college, and the Organization Admin heads one organization." | PARA 3689 |
| "Officers work only in the modules the Organization Admin opens ... an officer whose position does not handle finance does not see the finance tiles on the dashboard and cannot propose a budget." | PARA 3689; T-028 section 2.2 (Screen 11: only the dashboard finance tiles are hidden) and section 3.3 (only an officer whose position handles finance can propose a budget); reworded after CHECK row 3 |
| "Access control is applied in the server ..." (role check, college scope, archived organization, privacy consent, protected documents, audit log, session expiry) | T-002 section 3 (control map), rows 1 to 8 |
| "Newly cast ballots do not carry the voter's identity ... not unlinkable ... votes cast before keep the voter's identity" | T-002 section 3, "Ballot secrecy" row and limits list |
| "It is not a penetration test or an independent security review." | T-002 section 3, first limit |
| Forecasting paragraph and equation (1) | PARA 3283 (formula) and PARA 3658 (monthly totals, excluding cash advances; PHP fallback; tests run both engines) |
| Budget advisory paragraph | T-028 section 3.2 (replacement sentence); code check `server/app/Services/BudgetAdviceRules.php` lines 32 to 37 (`safety_ratio` 0.8, `recommended_allocation = min(currentFunds, safeLimit)`) |
| Task delegation paragraph and equation (2) | PARA 3659; code check `server/app/Services/TaskDelegationService.php` line 185 (defaults 0.35, 0.30, 0.20, 0.15) |
| "Claude Sonnet 5.5 (claude-sonnet-5-5) is asked first ... Groq ... openai/gpt-oss-120b ... 25 second share and Groq 12 seconds of one 37 second deadline, except that a streamed Ask AI answer may stay open for up to 75 seconds and the event plan has its own 45 second deadline" | T-018 sections 1 and 2 (rows 3 and 4 corrected wording); code: `server/config/services.php` (`anthropic.timeout` 25, `groq.timeout` 12, `ai.plan_deadline_seconds` 45), `FallbackTextGenerator.php` (`CHAT_MARGIN_SECONDS` 15 over the 60 second `anthropic.chat_timeout`, so 75) |
| "Four controls limit generated text ..." | PARA 3661 |
| "The language model supports eleven features ..." | PARA 3662 |
| "After the final defense, three changes were made in answer to the panel." | T-028 section 1 |
| Budget form recommendation, saved with the proposal, approver sees difference, "advice and not a limit" | T-028 section 3.3 and 3.5 |
| "How close the forecast comes" section, two plain guesses, "at least two earlier months ... results only once three months have been measured" | T-028 section 4.2, 4.3, 4.5 |
| Dashboards by role | T-028 section 2.2 (Screens 8 to 12), 2.4 |
| Fig. 3 (forecast chart) | `T-028-screens/09-forecast-predicted-vs-actual.png`, cropped; caption states the figures are demonstration data (T-028 note after 4.5: the accuracy figures "must not be quoted as a result") |
| Fig. 4 (dashboard) | `T-028-screens/03-dashboard-admin.png`, cropped; demonstration data (T-028 section 2.5) |

## V. Results by Objective

| Sentence starts | Source |
|---|---|
| "Three kinds of evidence are kept apart ..." | T-011 section 1, opening paragraph of the revised Chapter IV |
| Table II (186, 204, 8; 4.42/0.68, 4.40/0.72; 4.39/0.76, 4.37/0.77; 4.45/0.49, 4.56/0.50; all Strongly Agree) | T-012 first three rows (paper Tables 112 to 117, Table 96) |
| Objective 1 paragraph: students' attendance M = 4.45 SD 0.69; officers' events M = 4.28 SD 0.83; transitions M = 4.40 SD 0.79 | T-001 events subsection (Table 109 item 4, Table 110 item 4) and records subsection (Table 110 item 20) |
| "means from 1.63 to 1.88, which fall across the two lowest bands"; the groups agree, each group disagreed with the reverse-worded counterparts, and respondents who failed two or more sincerity checks were excluded | T-001 "Evidence that these processes are fragmented or inefficient"; the bands are the paper's own Table 3 (1.00 to 1.80 Completely disagreed, 1.81 to 2.60 Disagreed but not completely), so 1.63 and 1.88 sit in different bands; reworded after CHECK rows 5 and 6 |
| "The SAO was not a respondent group ..." | T-001 "Specific problems experienced ..." |
| Forecast paragraph (12 and 6 of 18 entries; first run no month; second run one month, November 2026; income MAE 9005 vs 995 and 5245; expense MAE 200 vs 24800 and 31050; Python path same numbers; system now measures accuracy) | T-012 row "Financial forecast accuracy"; T-013 section 3, Objective 2 paragraph |
| Language model paragraph: eight features, 8 of 8; 47 test cases; Claude 44 calls, 27 served, 25 passed, 17 rejected; Groq 40 and 35; template 47 and 42; "reason ... not logged" | T-013 section 3 (Objective 2); T-012 rows for the four held-out features (Claude 7+4+5+11 = 27 and 5+2+1+9 = 17 rejected, Groq 12+5+6+17 = 40 and 9+5+4+17 = 35, template 15+6+4+17 = 42 over 15+6+6+20 = 47 cases); T-018 for the model identifiers |
| Objective 3 Ledger paragraph (duplicate receipt reference refused; 42 tests, 393 assertions; 13 passed, 0 failed, 5 check types, 2 without records; once in the monthly report) | T-013 section 3 (Objective 3); T-012 rows "Merchandise payment reaches the ledger", "Ledger parity", "Reconciliation on the pre-reset database"; T-014 row "Automated Accounting" (in-memory test) |
| Other automated checks (PHPUnit 3987 passed, 10 skipped; Vitest 4464; pytest 83; Playwright 127 passed, 0 failed; second ballot refused, exact tally, repeat claims refused, cross-organization access refused) | T-012 row "Unit and integration test sheets"; T-015 section 2 (voting and merchandise rows); T-002 section 3 first limit |
| Dashboards paragraph | T-028 section 2.4 |
| Fingerprint paragraph | T-013 section 3 (Objective 3 paragraph, last sentence); T-012 row "Fingerprint attendance" |
| Objective 4 paragraph (officer grand means 4.3948 with and 4.4034 without; 4.3702 with and 4.3799 without; forms blank; no decision-maker rating) | T-013 section 1; T-011 section 2 |
| Table III rows | T-012 table, condensed: perceived acceptability (first three rows), ledger exactly once, reconciliation, forecast, AI rows, automated suites, quality of AI drafts, fingerprint, alpha and acceptance testing. Six fields since 3 December 2026 (feature, build or engine, dataset, test performed, result, limitation, as the panel asked, PANEL-COMMENTS-1129.md Panel 2); the result and limitation cells are unchanged, the build and test cells are taken from the matching T-012 columns and the Section III and V text |

## VI. Discussion and Limitations

| Sentence starts | Source |
|---|---|
| "The results support a modest reading ... not independently verified system outcomes." | T-014 sections 2 and 3 (Abstract row revised sentence; paper page 674 quote) |
| "A successful ledger posting, an accurate forecast, a well-written AI draft, and a user's willingness ..." | T-012, "How to read it" |
| "Forecast accuracy ... rough guide, not a basis for approving spending." | T-013 section 4, row 2; T-028 section 4.5 ("best read as a rough guide") |
| Groq measured on gpt-oss-20b, production uses gpt-oss-120b | T-018 section 1 |
| "The reconciliation was run on seed and test entries ..." | T-012 reconciliation row |
| "Access control was checked with automated tests ..." | T-002 section 3, first limit |
| "The sampling method and population sizes are not stated ..." | T-001 notes 6 and 7 |
| "Seven officer responses were provisionally included ..." | T-011 section 2 |
| "Open-ended comments (Section E) are not reported." | T-001 note 5; T-011 section 1 table |
| "The three Section B grand means ... without reverse-coding" | T-013 section 3 (Objective 1 paragraph); T-001 note 2 |
| "built for the structure of UCLM's SBOs ... no direct integration" | PARA 3201, 3202 |

## VII. Conclusion

Paragraphs for Objectives 1 to 4 and the closing paragraph condense T-013 section 3 ("One conclusion per objective"). The closing sentence "initial step ... not a complete solution ... final decisions remain under the control of authorized personnel" is the T-013 "Closing" paragraph.

## References

Entries 1 to 15 and 24 to 28 come from the paper's References section (PARA 23624 to 23850). Entries 16 to 23 (Mollakuqe, Saltzer, Sandhu, Ferraiolo, OWASP, Flores, Chaabane, RA 10173) come from T-002 section 4; they are not in the paper's References section yet. Every entry was checked online on 2026-12-03 and corrected where it differed; the table in "Revision of 3 December 2026" gives the proof URL for each. IEEEtran prints the url field but not doi, so each DOI is also given as a doi.org url. Page ranges are written as "pp. a to b" in a note field so the PDF has no en dash; `../acm/refs.bib` is generated from this file by a script (url that only repeats a DOI dropped, the note turned into a pages field), so the two lists cannot disagree.

## Figure notes

- Fig. 1 is redrawn as vector from the paper's Figure 19 (see the next section). The crop of the paper's picture, `figures/architecture.png`, is no longer used by either paper.
- Fig. 2 is `docs/revisions/T-003-use-cases/v2/L1-main.png`, copied unchanged to `figures/use-case-l1.png` and trimmed by 40, 30, 10, 30 pixels in LaTeX. Its role label reads "Organization Admin", which is the app's own role label (`client/src/components/layout/navigation.js`, ROLE_LABELS) and the name the text uses, so nothing is pending on the figure.
- Fig. 3 and Fig. 4 are cropped in LaTeX from files in `docs/revisions/T-028-screens/`.

## Revision of 3 December 2026

### Files and build

| File | Role |
|---|---|
| `body.tex`, `abstract.tex`, `keywords.tex` | Shared text: input by both papers, so they cannot drift |
| `hiusa-ieee.tex` | IEEE master (IEEEtran, `figure*` and `table*` floats, `\figabbr` = Fig.) |
| `../acm/hiusa-acm.tex` | ACM master (acmart, `sigconf,nonacm`, `\figabbr` = Figure, inputs `../ieee/body.tex`) |
| `figures/architecture-tikz.tex` | Redrawn Fig. 1 (vector), used by both |
| `refs.bib`, `../acm/refs.bib` | Same 28 entries. The ACM file is generated from the IEEE one (url that only repeats a DOI dropped, "pp. a to b" note turned into a pages field); IEEEtran prints url but not doi, acmart prints doi |

Build: tectonic compile with the keep-logs and outdir options (outdir set to a scratch folder) on `hiusa-ieee.tex` and `hiusa-acm.tex`, in `docs/ieee` and in `docs/acm`. Section and table numbers come from `\ref`, so IEEE prints Roman numerals and ACM prints Arabic ones.

### The nine CHECK rows

| CHECK row | What changed |
|---|---|
| 1 Abstract overclaim | "On invented test data, an approved merchandise payment reached the ledger and the financial report once (42 automated tests passed), and a reconciliation on a local copy of the pre-reset database (seed and test entries) passed 13 checks and failed none." Abstract is 247 words |
| 2 Fig. 1 | Redrawn, see below |
| 3 IV-B finance figures | "does not see the finance tiles on the dashboard and cannot propose a budget" |
| 4 IV-C deadline | Exceptions added: streamed Ask AI answer up to 75 seconds, event plan its own 45 second deadline |
| 5 V-A "strongly disagreed" | "Each group disagreed with the positively worded counterparts ... (means from 1.63 to 1.88, which fall across the two lowest bands)". CHECK's suggested text said the means were "the highest in the disagreed but not completely band"; that is wrong for 1.63, which is in the Completely disagreed band (1.00 to 1.80) of the paper's own Table 3, so the sentence says they straddle the two lowest bands |
| 6 V-A reason | "The groups agree with one another, each group disagreed with the reverse-worded counterparts, and respondents who failed two or more sincerity checks were excluded, which lowers the chance that the pattern comes from indiscriminate agreement." |
| 7 Table III | Six fields: feature, build or engine, dataset, test performed, result, remaining limitation; `table*` so it is full width in both papers |
| 8 VII Objective 3 | "reaches the ledger and the financial report once, on invented test data" (same wording as the abstract) |
| 9 References | Volume, issue, pages, article numbers and DOIs added, every entry re-checked online, see the table below |

Two changes that are not among the nine rows: the OWASP sentence (see reference 20) and the forecast sentence in IV-C, which now says the OLS lines are fitted over the last twelve months by default (so the text and the redrawn Fig. 1 say the same; source below).

### Fig. 1: corrected against the paper's Figure 19

The paper's Figure 19 is a Word drawing; the first build cropped it. It said "next 1 to 3 months" and "Fit quality from 4 months of history" and carried the typos "ouputs" and "rankiing". The new figure keeps the five layers, the boxes in each layer, the order of the bullets and the arrows (layer to layer, the four steps inside the data processing layer, the provider chain Claude, Groq, PHP template, and the lower dashed box that data sources feed and the presentation layer reads), and corrects these:

| Item | Paper's Figure 19 | Now | Code source |
|---|---|---|---|
| Forecast horizon | "next 1 to 3 months" | "Income and expense forecast for the next month" | `server/app/Http/Controllers/FinancialForecastController.php` `generate()`: target period is the current month plus one month (`$currentMonthStart->copy()->addMonth()`); `ai-service/app/engines/financial_forecasting.py` returns one `forecast_period` |
| History window | "Fit quality from 4 months of history" | "Fitted on the last 12 months of history (default)" | `ForecastModel::DEFAULT_MONTHS = 12`; `generate()` reads `months` with default 12 (allowed 2 to 36) |
| Fit quality | (same line) | "Fit quality rated from 4 months of history" kept as a separate line | `ForecastModel::MIN_SAMPLE_MONTHS_FOR_FIT_ASSESSMENT = 4`, mirrored by `MIN_SAMPLE_MONTHS_FOR_FIT_ASSESSMENT = 4` in `financial_forecasting.py` |
| Typo | "ai_ouputs" (printed in the figure as "ouputs") | "ai_outputs" | table `ai_outputs` (`server/database/migrations/2026_07_12_000001_align_hiusa_functionality_patch.php`, `AiMessage.php`) |
| Typo | "rankiing" | "ranking" | text |
| Role name | "Admin Dashboard" | "Organization Admin Dashboard" | `client/src/components/layout/navigation.js` ROLE_LABELS |
| Wording | "Task ranking scored by TaskDelegationService" | "scored by the PHP task delegation service" | class name does not wrap in a narrow box |
| Wording | "no AI, used last" | "no AI, last resort" | same meaning |
| Icons | present | dropped | decoration only |

The other box contents are as in the paper's Figure 19; the CHECK flagged only the forecast figures and the two typos, and they were not re-verified beyond that.

### References: online check on 2026-12-03

Numbers are the order in the compiled lists. "refs-N" is `D:/Claude/scratch/hiusa-fullpaper/audit/refs-N.md` (checked the same day); the proof is the registry record at `https://api.crossref.org/works/<DOI>` or the page named. No entry of the 28 was NOT FOUND. None of the entries corrected here is one of the NOT FOUND entries in refs-1 to refs-3.

| # | Key | Check | Change made | Proof |
|---|---|---|---|---|
| 1 | matthews2023 | refs-2 #22 | issue 3 and pp. 555 to 570 added; DOI printed | https://doi.org/10.1007/s10734-022-00851-7 |
| 2 | mujahidin2026 | refs-2 #26 | vol. 6, no. 4, pp. 151 to 163 added; DOI printed ("Zuhad" is one name, Crossref repeats it) | https://doi.org/10.55942/pssj.v6i4.1129 |
| 3 | alarcon2026 | refs-1 | none; DOI printed | https://doi.org/10.21511/ppm.24(1).2026.20 |
| 4 | aquino2025 | refs-1 | vol. 7 and Article e92 added; DOI printed | https://doi.org/10.37497/CorruptionReview.7.2025.92 |
| 5 | defianto2025 | refs-1 | none; no DOI exists, publisher page | https://www.managementjournals.net/archives/2025/vol7/issue1/7026 |
| 6 | gilani2024 | refs-2 #2 | none; DOI printed | https://doi.org/10.1080/1360080X.2024.2344234 |
| 7 | mutya2025 | refs-2 #27 | none; DOI printed | https://doi.org/10.20473/mkp.V38I42025.401-417 |
| 8 | vanderwalt2026 | refs-3 | pp. 1 to 16 and "published online 21 July 2026" added (no volume or issue yet); DOI printed | https://doi.org/10.1080/22054952.2026.2700694 |
| 9 | hjalmarsson2022 | refs-2 #6 | none; DOI printed | https://doi.org/10.1002/jae.2930 |
| 10 | caboverde2022 | refs-1 | first author written "C. E. Caboverde" like the others (record: Christopher Ed Caboverde); DOI printed | https://doi.org/10.59588/2350-8329.1429 |
| 11 | zhu2022 | refs-3 | vol. 2022, Article 2876344, pp. 1 to 22 added; DOI printed | https://doi.org/10.1155/2022/2876344 |
| 12 | chen2022 | refs-1 | none; DOI printed | https://doi.org/10.3844/jcssp.2022.530.539 |
| 13 | zhang2024 | refs-3 | none; DOI printed | https://doi.org/10.1162/tacl_a_00632 |
| 14 | zytek2024 | refs-3 | none; DOI printed | https://doi.org/10.1109/BigData62323.2024.10825114 |
| 15 | martens2025 | refs-2 #20 | none; DOI printed | https://doi.org/10.1016/j.dss.2025.114402 |
| 16 | mollakuqe2024 | checked by me | none. Crossref: authors, title, article 23, 29 July 2024. Volume 4 is not in Crossref or on the publisher page (which cites "Open Research Europe, Article 23"); it is in the PMC citation metadata (citation_volume 4, citation_firstpage 23) | https://api.crossref.org/works/10.12688/openreseurope.16634.2 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC11294802/ ; https://ore.eu/article/view/546/version/963 (2026-12-03) |
| 17 | saltzer1975 | checked by me | none. Crossref: Proc. IEEE 63(9), 1278 to 1308, 1975, both authors | https://api.crossref.org/works/10.1109/PROC.1975.9939 (2026-12-03) |
| 18 | sandhu1996 | checked by me | none. Crossref: Computer 29(2), 38 to 47, 1996, four authors | https://api.crossref.org/works/10.1109/2.485845 (2026-12-03) |
| 19 | ferraiolo2001 | checked by me | none. Crossref: ACM TISSEC 4(3), 224 to 274, 2001, five authors | https://api.crossref.org/works/10.1145/501978.501980 (2026-12-03) |
| 20 | owasp2021 | checked by me | Reference unchanged; the sentence citing it changed. The page says "94% of applications were tested for some form of broken access control with the average incidence rate of 3.81%"; the paper had said 94% of the applications had some form of it, which the page does not say, and CHECK had marked it correct. Now: "with an average incidence rate of 3.81% in the applications tested". The old URL redirects (HTTP 200) to top10.owasp.org | https://owasp.org/Top10/2021/A01_2021-Broken_Access_Control/ (2026-12-03) |
| 21 | flores2024 | checked by me | none. Crossref and journal metadata: J. Electr. Syst. 20(5s), 1396 to 1404, 13 April 2024, Carlos P. Flores Jr.; abstract: 17 SUCs, 94.12% vulnerable to Broken Access Control | https://api.crossref.org/works/10.52783/jes.2471 ; https://journal.esrgroups.org/jes/article/view/2471 (2026-12-03) |
| 22 | chaabane2022 | checked by me | none. Crossref: Future Internet 14(9), 269, 19 September 2022, four authors (the MDPI page returned 403 to a script, so Crossref only) | https://api.crossref.org/works/10.3390/fi14090269 (2026-12-03) |
| 23 | ra10173 | checked by me | none. Page read: Chapter V, Section 20(a), "reasonable and appropriate organizational, physical and technical measures" | https://lawphil.net/statutes/repacts/ra2012/ra_10173_2012.html (2026-12-03) |
| 24 | tabanao2025 | refs-3 | initials corrected to E. G. V. Tabanao and J. C. L. Cece (were E. V. and J. L.); DOI printed | https://doi.org/10.69569/jip.2024.0675 |
| 25 | ainul2025 | refs-1; page read by me | URL changed to the publisher's current host (publisher.uthm.edu.my redirects); journal written "Applied Information Technology and Computer Science" (the publisher metadata prints "And"). Authors, 6(2), pp. 1782 to 1800 confirmed in the page metadata | https://periodical.uthm.edu.my/index.php/aitcs/article/view/20219 (2026-12-03) |
| 26 | kolte2025 | refs-2 #14 | pages corrected to 912 to 917 (were 912 to 916); DOI printed | https://doi.org/10.17148/IJARCCE.2025.1411151 |
| 27 | illustrisimo2026 | refs-2 #7 | none; DOI printed. The first author is spelled Illustrisimo and the fifth Ilustrisimo, both as published | https://doi.org/10.47760/ijcsmc.2026.v15i04.011 |
| 28 | ghimire2022 | refs-2 #1 | none; DOI printed | https://doi.org/10.3390/software1030012 |

In-text author names were checked against the verified authors: Hjalmarsson and Kiss, Caboverde, Zhu et al., Chen and Utama, Zhang et al., Zytek et al., Martens et al., Saltzer and Schroeder, Sandhu et al., Ferraiolo et al., Flores all match. The "Alba et al." of the project paper (paragraph 3302, really Arenas and Dassun) is not in this paper. Not checked: the system names in Table I ("NORSU-Guihulngan", "UTHM", "KDK", "MacSull Grocery") against the cited papers' institutions.

### Role name

The role is written "Organization Admin", the app's own label (`client/src/components/layout/navigation.js`, ROLE_LABELS), eight times in the text and the redrawn figure, in both papers. The use case figure (`figures/use-case-l1.png`, copied from `T-003-use-cases/v2/L1-main.png`) already says "Organization Admin", so nothing is pending on it.

### ACM version

`\documentclass[sigconf,nonacm]{acmart}` (nonacm drops the ACM rights and reference format boxes and the conference line in the page header; `\settopmatter{printacmref=false}` and `\setcopyright{none}` are set as well). Authors are given name first, no emails, each with department, institution and country. CCS concepts: Information systems, Information systems applications (500); Software and its engineering, Software creation and management (300); Applied computing, Education (300). The concept identifiers are the ACM CCS ones as I recall them, they were not checked against the ACM CCS site. acmart numbers references alphabetically; IEEEtran numbers them in order of citation, so the numbers differ between the two papers by design.
