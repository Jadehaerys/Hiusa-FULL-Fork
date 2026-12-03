# CHECK: independent accuracy check of hiusa-ieee.tex

Checked against the sources of truth (T-013, T-011, T-012, T-014, T-015, T-018, T-028, T-001, T-002, T-003 v2, baseline.pdf, code) and not against SOURCES.md. Lines marked [EVIDENCE NEEDED] or [NOTE FOR THE GROUP] were not used as facts. The paper files were not edited.

## Counts by verdict

| Verdict | Rows |
|---|---|
| correct | 153 |
| wrong | 5 |
| unsupported | 0 |
| overclaim | 4 |
| total | 162 |

## Findings that need an edit

1. [overclaim] Abstract: "Engineering checks showed that an approved merchandise payment reaches the ledger once: 42 automated tests passed" ... Engineering checks on invented test data showed that an approved merchandise payment reaches the ledger and the report once: 42 automated tests passed ... (add the data qualifier; the abstract says ledger, the conclusion says financial report, make both the same)
2. [wrong] IV-A: "Fig. 1 (figure content: 'next 1 to 3 months', 'Fit quality from 4 months of history', 'ouputs', 'rankiing')" ... Replace or redraw Fig. 1, or state in the caption that the figure keeps the project paper's wording; fix the typos 'ouputs' and 'rankiing'. The text says next month and a twelve-month window; the figure says 1 to 3 months and 4 months.
3. [overclaim] IV-B: "Officers work only in the modules the Admin opens to their position, so an officer whose position does not handle finance sees no finance figures." ... ... so an officer whose position does not handle finance does not see the finance tiles on the dashboard and cannot propose a budget.
4. [wrong] IV-C: "Claude has a 25 second share and Groq 12 seconds of one 37 second deadline." ... Add the exceptions: 'except that a streamed Ask AI answer may stay open for up to 75 seconds and the event plan has its own 45 second deadline.' (minor)
5. [overclaim] V-A: "Each group strongly disagreed with the positively worded counterparts of these statements, with means from 1.63 to 1.88." ... Each group disagreed with the positively worded counterparts (means 1.63 to 1.88, the highest in the 'disagreed but not completely' band).
6. [overclaim] V-A: "Respondents' statements agree across the three groups, which lowers the chance that the pattern comes from indiscriminate agreement." ... The groups agree, each group disagreed with the reverse-worded counterparts, and respondents who failed two or more sincerity checks were excluded, which lowers the chance ...
7. [wrong] Table III: "Caption: 'Evaluation status: feature, dataset or group, result, remaining limitation'" ... Add 'Build or engine' and 'Test performed' columns, or fold them into the cells; the engine is only partly shown in the Result cell.
8. [wrong] VII: "Objective 3: An approved merchandise payment reaches the financial report once, on the data tested." ... Use one wording in both: 'reaches the ledger and the financial report once, on invented test data'.
9. [wrong] References: "[2] Mujahidin; [4] Aquino; [8] van der Walt; [11] Zhu" ... Add volume, issue and pages (Mujahidin: DOI suffix v6i4 gives volume 6 issue 4; others from the paper's reference list) and print the DOI (the doi field in refs.bib does not reach the PDF; put it in the url field as https://doi.org/... or in note).

## Observations that are not claim errors

- Fig. 1 is the project paper's own figure and carries its wording and typos; it also contradicts the text on the forecast horizon (see the wrong row).
- Fig. 3 labels a month 'Nov 2026' with demonstration values that differ from the real November result in Section V; the caption says so, and the percentage lines are cropped out. Keep the caption.
- Section V names two evaluated mechanisms but does not say that Rule-Based Weighted Scoring and the budget advisory rules were not evaluated (T-012 'Features with no evaluation result'); one sentence would make the Discussion list complete.
- The 'eight features' Claude 8 of 8 rests on the 2 December budget-advice rerun; the original Claude run had 7 answered calls and no call for budget advice. The text is right, the claude-summary.txt alone would say 7.
- Font warnings in the log (TU/ptm shapes substituted): bold and italic fell back to TeX Gyre Termes; the PDF embeds Termes and Cursor, not Times. Acceptable.

## Table

| Section | Sentence start | Claim | Verdict | Source checked | Correct text |
|---|---|---|---|---|---|
| Title | HIUSA: An AI-Integrated | Title wording | correct | baseline.pdf p.iii abstract title (PARA 45) | - |
| Title | John Carlo L. Borgueta | Four authors, given-name-first, initials as printed | correct | PARA 11-14 (title page: Borgueta, John Carlo L.; Cavan, Ayn Lorebelle E.; Ompad, Mary Jasmin P.; Ventic, Jade Mykel R.) | Matches. Adviser (Tanquis) correctly not listed as author. |
| Title | College of Computer Studies / University of Cebu Lapu-Lapu and Mandaue, Philippines | Affiliation | correct | PARA 4 (title page: 'College of Computer Studies, University of Cebu - Lapu-Lapu and Mandaue', printed with an en dash) | Dash dropped as the no-dash rule requires; 'Philippines' is not on the title page but is true (Lapu-Lapu and Mandaue Cities). Keep. |
| Abstract | This study presents HIUSA | Web-based platform for governance, finance, operations at UCLM; five problems addressed | correct | T-013 s2; baseline.pdf p.iii | - |
| Abstract | HIUSA integrates twelve functional modules | Twelve modules | correct | T-013 s2; baseline p.69 Development Phase module list (12 counted) | - |
| Abstract | Its intelligent components use OLS | OLS, Rule-Based Weighted Scoring, rule-based budget advisory, biometric attendance verification, LLMs | correct | T-013 s2; baseline.pdf p.iii | - |
| Abstract | The study used a descriptive-quantitative design and Agile | Design and method | correct | baseline p.iii; Ch.III | - |
| Abstract | Survey data came from 398 included respondents | 398 = 186 + 204 (seven provisional) + 8 | correct | baseline Table 96 / p.61; T-013 s2 | - |
| Abstract | Respondents reported that current processes rely on separate platforms | Perception of separate platforms, spreadsheets, manual procedures | correct | T-001; Tables 109-111 | - |
| Abstract | strongly agreed with the proposed mechanisms (grand means 4.42, 4.39, and 4.45) and key features (4.40, 4.37, and 4.56) | Six grand means | correct | baseline Tables 112-117 (GRAND MEAN lines); T-012 rows 1-3 | - |
| Abstract | These means show perceived acceptability. | Qualified as perceived | correct | T-013 s1, s2; T-014 | - |
| Abstract | Engineering checks showed that an approved merchandise payment reaches the ledger once: 42 automated tests passed | Exactly-once posting; 42 tests | overclaim | T-008 line 27 (42 passed, 393 assertions) but on invented fixtures in in-memory SQLite (T-012 row 'Merchandise payment reaches the ledger'); T-014 'Automated Accounting'; Conclusion of this paper says 'financial report ... on the data tested' | Engineering checks on invented test data showed that an approved merchandise payment reaches the ledger and the report once: 42 automated tests passed ... (add the data qualifier; the abstract says ledger, the conclusion says financial report, make both the same) |
| Abstract | and a reconciliation on a local copy of the small pre-reset database (seed and test entries) passed 13 checks and failed none | 13 passed, 0 failed | correct | T-008 line 94; T-012 reconciliation row | - |
| Abstract | Forecast accuracy on an organization's own records is not yet established, because only one month was scored. | Forecast limitation | correct | T-007 / T-012 forecast row; T-013 s2 | - |
| Abstract | The AI features were checked automatically for faithfulness to supplied numbers using Claude Sonnet 5.5, Groq, and a built-in template; writing quality was not rated. | AI evaluation scope and engines | correct | T-013 s2; T-018 s1 (claude-sonnet-5-5 evaluated and in production) | - |
| Abstract | Hands-on acceptance testing and physical fingerprint-reader testing are pending. | Pending items | correct | T-012 rows alpha/UAT/fingerprint; T-013 | - |
| Abstract | (whole abstract) | Length 244 words (counted), within the IEEE 150-250 range | correct | word count of the tex abstract | - |
| Index Terms | student governance, financial management | Seven keywords as in the paper | correct | PARA 48 keywords | - |
| I Intro | Student governance gives students a formal means | Student governance as participation and representation [1] | correct | baseline p.1 (Matthews & Dollinger 2023; source says 'participate, advocate, collaborate with administrators') | Paraphrase is acceptable. |
| I Intro | In Philippine higher education institutions, SBOs commonly serve | SBOs are representative bodies; at UCLM they conduct governance, financial, organizational functions | correct | baseline p.1 and p.59 (Research Environment) | - |
| I Intro | The study's own survey ... Of 398 included respondents | Respondent counts | correct | T-001 'Local situation' | - |
| I Intro | officers strongly agreed that they review financial transactions ... (M = 4.38, SD = 0.79) | Table 110 item 1 | correct | baseline Table 110 item 1: 4.38, 0.79 | - |
| I Intro | and that preparing financial reports requires substantial manual work (M = 4.35, SD = 0.81) | Table 110 item 3 | correct | baseline Table 110 item 3: 4.35, 0.81 | - |
| I Intro | Students strongly agreed that they receive announcements ... (M = 4.44, SD = 0.69) | Table 109 item 1 | correct | baseline Table 109 item 1: 4.44, 0.69 | - |
| I Intro | Advisers gave their highest rating to ... (M = 4.75, SD = 0.46) | Table 111 item 13 | correct | T-001 records subsection; Table 111 | - |
| I Intro | Means of 4.21 to 5.00 are read as Strongly Agree. | Band | correct | baseline Table 3 (4.21 - 5.00) | - |
| I Intro | 127 of the 204 officers (62.25%) use digital tools at least once a week | Table 107 figure; 127/204 = 62.25% | correct | T-001 'Evidence that these processes are fragmented' | - |
| I Intro | These are respondents' perceptions of current practice. They do not measure time lost | Qualification | correct | T-001 last paragraph; T-014 | - |
| I Intro | Governance structures can keep records ... [2] | Fragmented platforms (Mujahidin) | correct | baseline p.1-2 (Mujahidin et al., 2026); 'can keep' follows T-014 | - |
| I Intro | Philippine student organizations are described as relying on spreadsheets and paper-based liquidation reports [3],[4] | Alarcon, Aquino | correct | baseline p.3 | - |
| I Intro | and difficulties in financial recording and report preparation ... [5] | Defianto | correct | T-001 financial subsection | - |
| I Intro | Students rely on several channels ... [6] | Gilani | correct | T-001 announcements subsection | - |
| I Intro | and leadership transitions put institutional knowledge at risk [7],[8] | Mutya; van der Walt | correct | T-001 records subsection; both in the paper's reference list (baseline p.693 lists van der Walt) | - |
| I Intro | Earlier systems improved specific functions | Standalone, no integration | correct | baseline p.5 last paragraph | - |
| I Intro | HIUSA responds to this gap with one platform for an Automated Digital Ledger ... | Feature list | correct | baseline p.6 (To address these gaps) | - |
| I Intro | The system is intended to bring the records ... The study does not measure staff time | Qualified labor claim | correct | T-014 s3 Priority A row 1 revised sentence | - |
| I Intro | The general objective is to analyze, design, and develop | General objective (shortened) | correct | baseline p.7 | - |
| I Intro | 1) identify and assess ... 4) evaluate the level of acceptability | Four specific objectives (sub-items 1.1-1.3 and 2.1-2.7 omitted, wording shortened) | correct | baseline p.8 | - |
| II-A | OLS fits a straight-line model to past data | OLS description | correct | baseline p.26 | - |
| II-A | Hjalmarsson and Kiss used OLS ... [9], and Caboverde applied it ... [10] | Long-term predictive regression; SMEs in Metro Manila, Cebu, Davao | correct | baseline p.26 OLS section | - |
| II-A | Rule-based decision support with weighted criteria gives transparent and explainable recommendations. | Uncited general claim | correct | baseline p.27 (rule-based decision-making paragraph) | - |
| II-A | Zhu et al. combined ... [11], and Chen and Utama combined ... [12] | VPRS + SMAA; fuzzy + SAW to rank employees | correct | baseline p.28 | - |
| II-A | Zhang et al. found that instruction-tuned LLMs can produce news summaries comparable ... | Zhang 2024 | correct | baseline p.30 | - |
| II-A | Zytek et al. and Martens et al. ... more than 90% of participants found the SHAP-based narratives convincing | Explingo; XAIstories 90% | correct | baseline p.30 (tabular-data experiment) | - |
| II-A | HIUSA uses an LLM only to draft or explain ... has not measured whether its drafts save officers time | Qualified | correct | T-014 Chapter II LLM row | - |
| II-B | Access control defines which users may reach which resources [16] | Definition (Mollakuqe) | correct | T-002 s2 para 1 | - |
| II-B | Saltzer and Schroeder set out least privilege and separation of privilege [17] | Design principles | correct | T-002 s2 para 1 | - |
| II-B | Sandhu et al. presented RBAC ... [18], and Ferraiolo et al. proposed a unified NIST model ... [19] | RBAC models | correct | T-002 s2 para 2 | - |
| II-B | the OWASP Top 10 for 2021 ranks Broken Access Control first and reports that 94% | OWASP A01:2021 | correct | T-002 s2 para 3, s5 (page read) | - |
| II-B | Flores found 94.12% of 17 Philippine state university and college websites vulnerable | Flores 2024 | correct | T-002 s2 para 3, s5 (abstract) | - |
| II-B | Studies of university systems cover identity management ... [16] and blockchain-based voting [22] | Mollakuqe; Chaabane | correct | T-002 s2 para 4 | - |
| II-B | In the Philippines, Republic Act No. 10173 requires reasonable and appropriate ... measures [23] | RA 10173 s20 | correct | T-002 s2 para 5, s5 | - |
| II-B | The HIUSA study adopts four design expectations | Four expectations | correct | T-002 s2 last paragraph | - |
| II-C | Table I compares HIUSA with four systems ... It does not show that HIUSA performs any of them better | Qualified comparison | correct | T-015 s5 replacement text | - |
| II-C | HIUSA combines these functions in one system for four reasons ... Integration also has costs | Four reasons and costs | correct | T-015 s4 and s5 | - |
| Table I | Student government e-voting, NORSU-Guihulngan [24] row | Core function; Digital Voting M = 4.48; six-voter test refused every second ballot, exact tally | correct | T-015 s2 row 1 (Table 115 item 10; ElectionCastBallotTallyTest) | - |
| Table I | UTHM campus event management [25] row | M = 4.34 and 4.47; UTHM 84.8% satisfaction; HIUSA no hands-on result | correct | T-015 s2 row 2 | - |
| Table I | KDK college canteen ordering portal [26] row | Token M = 4.43; repeat claims refused; payment proof verified by hand | correct | T-015 s2 row 3 | - |
| Table I | Sales and inventory system, MacSull Grocery [27] row | Stock M = 4.39; approved payment counts once; lapsed orders return stock | correct | T-015 s2 row 4 | - |
| III-A | The study used a descriptive-quantitative design | Design, IPO framework | correct | baseline p.57-58 | - |
| III-A | The setting is UCLM, near the Mactan Bridge | Setting | correct | baseline p.59 | - |
| III-B | Respondents were students, current and former SBO Officers ... Senior High School Department and eight colleges | Respondent groups; nine departments (SHS + 8 colleges) | correct | baseline p.60 | - |
| III-B | Sincerity-checking questions ... failed two or more direct checks were classified as invalid | Screening rule | correct | baseline p.60 | - |
| III-B | Of 456 responses collected, 398 (87.28%) were included and 58 (12.72%) excluded | Counts and percentages (398/456 = 87.28%) | correct | baseline p.61 | - |
| III-B | The included responses were 391 strictly valid ... and seven provisionally included | 391 + 7 | correct | baseline p.61 | - |
| III-B | The sample comprised 186 students (46.73%), 204 SBO Officers (51.26%; 197 ... seven), and eight SBO Advisers (2.01%) | Distribution | correct | baseline Table 96 and p.61 | - |
| III-B | The paper states neither the sampling method nor the population sizes. | Gap in the source paper | correct | T-001 note 6 | Wording: 'the paper' reads as this paper; say 'the project paper' for clarity. |
| III-B | Recomputed from the raw officer export ... none of the 52 officer items changes its interpretation band ... 0.088 | Exact recompute | correct | T-013 s1; T-012 row 2; T-010-exact-recompute | - |
| III-C | The instrument was a structured questionnaire ... five sections: A ... E | Sections A-E, digital and printed | correct | baseline p.62-63 | - |
| III-C | Sections B to D used a five-point Likert scale | Scale | correct | baseline p.63, Table 3 | - |
| III-C | Means were read with the bands 4.21 to 5.00 Strongly Agree, 3.41 to 4.20 Agree, ... | Five bands | correct | baseline Table 3 (3.41-4.20 Agreed, 2.61-3.40 undecided, 1.81-2.60 Disagreed but not completely, 1.00-1.80 Completely disagreed) | - |
| III-C | This scale is the only rule the study uses to read acceptability; it sets no separate threshold. | No separate threshold | correct | T-013 s1 | - |
| III-C | Authorized historical records from PSITS served as supplementary references | PSITS records | correct | baseline p.63, p.66 | - |
| III-C | The study followed Republic Act No. 10173 and was approved by the University's Research Ethics Committee on 2 September 2026. | Ethics approval date | correct | baseline p.66: 'approved on September 02, 2026' | - |
| III-D | The team used Agile development [28] in six phases | Meeting, planning, designing, development, testing, evaluation | correct | baseline p.68-70 | - |
| III-D | Planning produced a Business Model Canvas, functional decomposition diagrams, user stories, and a Gantt chart | Planning outputs | correct | baseline p.69 | - |
| III-D | built incrementally in sprints with React.js ... and Laravel | Stack | correct | baseline p.69 | - |
| III-D | supported by automated suites for the client (Vitest), server (PHPUnit), AI service (pytest), end-to-end (Playwright), and by a catalogue of 791 manual test cases grouped by role | Test suites and 791 cases | correct | baseline p.70 | - |
| III-D | Alpha testing by the four proponents and user acceptance testing ... are planned instruments; their rating forms are still blank | Pending instruments | correct | T-012 alpha/UAT rows; T-013 s1 | - |
| IV-A | HIUSA is a client-server web application. A React.js client talks to a Laravel server ... MySQL ... Python service | Architecture | correct | baseline p.87; Fig. 19; CI migrations on mysql | - |
| IV-A | Fig. 1 shows the five layers: data sources, data processing, AI, analytics and decision, and presentation | Five layers | correct | figures/architecture.png (viewed) | - |
| IV-A | The system has twelve functional modules: authentication ... | Twelve named modules, same order as the paper | correct | baseline p.69 | - |
| IV-A | Biometric attendance uses the DigitalPersona 4500 fingerprint reader. | Device | correct | baseline p.5 | - |
| IV-A | Fig. 1 (figure content: 'next 1 to 3 months', 'Fit quality from 4 months of history', 'ouputs', 'rankiing') | Figure content agrees with the text | wrong | baseline p.87 (forecast is for the next month, twelve months by default); server ForecastModel DEFAULT_MONTHS = 12; figure as read | Replace or redraw Fig. 1, or state in the caption that the figure keeps the project paper's wording; fix the typos 'ouputs' and 'rankiing'. The text says next month and a twelve-month window; the figure says 1 to 3 months and 4 months. |
| IV-B | The use case diagram (Fig. 2) has five actors: Student, SBO Officer, Organization Admin, Department Head, and the SAO | Five actors | correct | T-003-use-cases/v2/design.md s2; L1-main.png and figures/use-case-l1.png (viewed) | - |
| IV-B | The Treasurer is an SBO Officer position, the faculty adviser holds an Organization Admin seat, and a Department Head's office staff act in the Department Head's name. | Role mapping | correct | design.md s2; baseline p.13 (Adviser holds an Administrator seat; office staff hold the DH profile) | - |
| IV-B | The SAO is the institution-level user; it opens the academic year, sets requirements, and approves organization applications and financial reports with the Department Head. | SAO duties | correct | baseline p.9 and p.13 | - |
| IV-B | The Department Head oversees one college, and the Organization Admin heads one organization. | Scope of roles | correct | baseline p.9, p.13 | - |
| IV-B | Officers work only in the modules the Admin opens to their position, so an officer whose position does not handle finance sees no finance figures. | No finance figures for such an officer | overclaim | T-028 s2.2 Screen 11 (only the dashboard finance tiles are hidden) and s3.3 (the budget page still opens as 'View only'); baseline p.13 (officers read finances in view-only form) | ... so an officer whose position does not handle finance does not see the finance tiles on the dashboard and cannot propose a budget. |
| Fig. 2 | Level 1 use case diagram of HIUSA with five actors and twenty use cases | Twenty use cases | correct | design.md s2 (20 rows); figure counted | - |
| IV-B | Access control is applied in the server ... role check; scope; archived organization; privacy notice; documents; audit log; sessions expire | Eight controls | correct | T-002 s3 rows 1-8 | - |
| IV-B | Newly cast ballots do not carry the voter's identity ... not unlinkable ... earlier votes keep the voter's identity | Ballot secrecy limits | correct | T-002 s3 Ballot secrecy row and limits | - |
| IV-B | This describes where controls are implemented. It is not a penetration test or an independent security review. | Qualified | correct | T-002 s3 first limit | - |
| IV-C | The server aggregates the ledger into monthly totals ... excluding cash advances, and fits two OLS lines; Eq. (1) | Forecast method | correct | baseline p.87; server ForecastModel | - |
| IV-C | If the Python service is unavailable, the server computes the same result with an equivalent PHP fallback, and automated tests run both engines | Fallback | correct | baseline p.87-88; T-011 s4.2 (parity test) | - |
| IV-C | The safe spending limit is 80 percent of the funds expected to be available, and zero when negative ... allocation never more than free money ... reserve | Budget rules | correct | T-028 s3.2; server BudgetAdviceRules.php lines 32-39 (safetyRatio 0.8, max(0,..), min(currentFunds, safeLimit), reserve) | - |
| IV-C | An eligibility gate excludes officers whose account or position is inactive or who already hold five open tasks. | Gate | correct | baseline p.88; TaskDelegationService maxActive default 5 | - |
| IV-C | S = 0.35R + 0.30W + 0.20P + 0.15C ... each on a scale of 0 to 100. The weights are configurable. | Weights | correct | baseline p.88; TaskDelegationService line 185 defaults 0.35/0.30/0.20/0.15 | - |
| IV-C | Claude Sonnet 5.5 (claude-sonnet-5-5) is asked first. If it is not configured or does not answer in time, the request passes to the Groq API, whose default model in production is openai/gpt-oss-120b | Model names | correct | T-018 s1-2; services.php line 57 (Groq default 120b); production runs claude-sonnet-5-5 (code default is claude-opus-5-5, overridden) | - |
| IV-C | Claude has a 25 second share and Groq 12 seconds of one 37 second deadline. | Deadline split | wrong | T-018 s2 row 4 corrected wording; services.php lines 61, 73-75, 91 (Ask AI stream up to 75 s, event plan 45 s) | Add the exceptions: 'except that a streamed Ask AI answer may stay open for up to 75 seconds and the event plan has its own 45 second deadline.' (minor) |
| IV-C | Four controls limit generated text ... numeric guard ... model receives only facts ... stored with engine and status, editable | Controls | correct | baseline p.88-89 | - |
| IV-C | The language model supports eleven features, including ... | Eleven features (semester narrative and handover notes count as one) | correct | baseline p.89 | Listing them separately in 'including' is acceptable but could read as twelve. |
| IV-D | After the final defense, three changes were made in answer to the panel. | Three changes after 29 Nov 2026 | correct | T-028 s1 | - |
| IV-D | First, the budget form shows a recommended allocation ... saved with the proposal ... advice and not a limit | Budget allocation | correct | T-028 s3.3, s3.5 | - |
| IV-D | Second, a section titled 'How close the forecast comes' ... at least two earlier months ... only once three months have been measured | Accuracy section | correct | T-028 s4.2-4.3; ForecastBacktest MIN_RECORDED_MONTHS = 2; ForecastAccuracy.jsx MIN_MONTHS = 3 | - |
| IV-D | Third, each role opens on the figures and waiting work it acts on first ... | Dashboards by role | correct | T-028 s2.4 | - |
| Fig. 3 | Predicted and actual ... filled with demonstration ledger entries. The figures describe no organization and are not a result. | Caption qualification | correct | T-028 s4.5 note | Note: the cropped chart is labelled Nov 2026 with values that differ from the Section V November result; the caption mitigates this, keep it. |
| Fig. 4 | Admin dashboard (tiles and lists), shown with seeded demonstration data. | Caption | correct | T-028 s2.5 | - |
| V | Three kinds of evidence are kept apart. | Evidence types | correct | T-011 s1 opening paragraph | - |
| V | Table II (186/204/8; means and SDs; Strongly Agree) | Survey table | correct | T-012 rows 1-3; baseline Tables 112-117 (SDs 0.68, 0.72, 0.76, 0.77, 0.49, 0.50) | - |
| V-A | SBOs at UCLM, as their students, officers, and advisers report, rely on separate communication platforms ... | Objective 1 conclusion | correct | T-013 s3 Objective 1 | - |
| V-A | students strongly agreed that their attendance is recorded ... (M = 4.45, SD = 0.69) | Table 109 item 4 | correct | baseline Table 109 item 4 | - |
| V-A | officers strongly agreed that they plan events ... (M = 4.28, SD = 0.83) and that leadership transitions ... (M = 4.40, SD = 0.79) | Table 110 items 4, 20 | correct | baseline Table 110 | - |
| V-A | Each group strongly disagreed with the positively worded counterparts of these statements, with means from 1.63 to 1.88. | Strongly disagreed, 1.63 to 1.88 | overclaim | T-001 s 'Evidence'; baseline Tables 109-111 print 'Strongly Disagree', but the paper's own Table 3 (reproduced in Section III-C) puts 1.81 to 2.60 in 'Disagreed but not completely' | Each group disagreed with the positively worded counterparts (means 1.63 to 1.88, the highest in the 'disagreed but not completely' band). |
| V-A | Respondents' statements agree across the three groups, which lowers the chance that the pattern comes from indiscriminate agreement. | Reason given | overclaim | T-001 s 'Evidence' (the reason is the reverse-worded counterparts together with the sincerity checks and exclusion of respondents who failed two or more), not agreement across groups | The groups agree, each group disagreed with the reverse-worded counterparts, and respondents who failed two or more sincerity checks were excluded, which lowers the chance ... |
| V-A | The SAO was not a respondent group ... results are perceptions, not measured time or errors. | Limit | correct | T-001 'Specific problems' | - |
| V-B | The performance of two mechanisms was examined. | Forecast and LLM only | correct | T-013 s3 Objective 2; T-012 'Features with no evaluation result' (RBWS and the budget advisory rules have no evaluation) | Optional: add 'Rule-Based Weighted Scoring and the budget advisory rules were not evaluated beyond respondents' ratings.' Not an error. |
| V-B | Forecast. The only ledger available was the pre-reset database, whose entries are seed and test entries (12 and 6 of its 18). | Dataset | correct | T-011 s4.2 Data; T-012 forecast row | - |
| V-B | A rolling-origin, one-month-ahead hold-out scored no month in its first run and one month in its second (November 2026) | Runs | correct | T-012; T-011 s4.2 | - |
| V-B | income MAE was 9005 against 995 ... and 5245 ...; expense MAE was 200 against 24800 and 31050 | Numbers | correct | T-011 Table 118 | - |
| V-B | The model was closer than both baselines on expense and further than both on income. One scored month is not a benchmark | Qualified | correct | T-012 forecast row | - |
| V-B | The Python forecast path gave the same numbers. | Python path | correct | T-012 forecast row; T-011 s4.2 notes (48 of 48 fields) | - |
| V-B | The system now measures accuracy automatically as finished months accrue. | Display exists | correct | T-012 forecast row; ForecastAccuracy.jsx | - |
| V-B | Language model features. Each of eight features was run once through Claude ... (8 of 8). | Eight-feature run | correct | T-011 s4.3 Eight-feature run (budget advice after the 2 Dec rerun); claude-summary.txt | - |
| V-B | For the three newer features, held-out sets of 47 test cases in four feature groups | 47 cases, 4 groups | correct | T-011 s4.3 Held-out (report-checks 15, semester 6, handover 6, review 20) | - |
| V-B | Claude ... was called on 44 of the 47 cases; 27 ... accepted and served, and 25 of those 27 passed every check. | Claude counts | correct | claude-summary.txt (44, 27, 25 of 27); T-013 s2 | - |
| V-B | The system's guards rejected 17 of the 44 Claude answers and replaced them with the template | 17 rejections | correct | claude-summary.txt (20 template-served minus 3 no call) | - |
| V-B | Groq (openai/gpt-oss-20b, ...) answered 40 of 47 cases after two reruns, and 35 of those 40 passed every check. | Groq counts | correct | T-011 Table 123; T-012 | - |
| V-B | The template answered all 47 and 42 passed, which measures the fallback and not a model. | Template counts | correct | T-011 Table 122 | - |
| V-B | These are automatic faithfulness checks. No person rated the writing, and the reason for each guard rejection is not logged. | Limits | correct | T-011 s4.3 notes; T-013 | - |
| V-C | The database refuses a duplicate receipt reference. Five ledger test classes passed (42 tests, 393 assertions). | Ledger tests | correct | T-008 line 27; T-012 (transactions_receipt_reference_unique) | - |
| V-C | A reconciliation ... passed 13 checks and failed none across five check types, although two of the five had no records | Reconciliation | correct | T-008 line 94; T-012 reconciliation row | - |
| V-C | In a test on invented data in an in-memory database, an approved merchandise payment reached the monthly report exactly once. | Exactly once | correct | T-014 Automated Accounting row; T-015 s4 One ledger | - |
| V-C | One continuous-integration run passed PHPUnit (3987 passed, 10 skipped), Vitest (4464 passed), pytest (83 passed), and Playwright (127 passed, 0 failed). | CI counts | correct | D:/Claude/scratch/hiusa-evidence-1202/ci-and-appendix-counts.md lines 26-33; T-012 | - |
| V-C | Automated tests on invented data refused a second ballot and gave an exact tally, refused repeat merchandise claims, and found cross-organization access refused. | Test findings | correct | T-015 s2 rows 1, 3; T-002 s3 first limit | - |
| V-C | Dashboards. The redesigned dashboards were opened for each role on the deployed system ... | Walk of 1 Dec 2026 | correct | T-028 s2.4 and note (dean's office staff view covered by an automated test only) | - |
| V-C | Fingerprint attendance has not been tested on a physical reader | Limitation | correct | T-012 fingerprint row; baseline p.16 | - |
| V-D | On the evidence that exists, the level of acceptability of HIUSA is strong perceived acceptability and not yet tested acceptance. | Objective 4 answer | correct | T-013 s1 | - |
| V-D | officer grand means are 4.3948 with and 4.4034 without them for mechanisms, and 4.3702 ... 4.3799 ... for key features | Four values | correct | T-013 s1; T-012 row 2; T-011 s2 | - |
| V-D | The rating forms for alpha testing and user acceptance testing are blank, and no organizational decision-maker has recorded a rating | Pending | correct | T-012; T-013 s1 | - |
| Table III | Rows: perceived acceptability; exactly-once; reconciliation; forecast; AI 8 features; AI held-out; AI draft quality; automated suites; fingerprint; alpha and acceptance | Evaluation status table figures (18 ledger rows, 3 orders, 4 budgets; 1 of 11 organizations; 6 of 6 CI jobs) | correct | T-012 table; T-008; T-007 | - |
| Table III | Caption: 'Evaluation status: feature, dataset or group, result, remaining limitation' | Panel asked for feature, build or engine, dataset, test performed, result, limitation (six columns) | wrong | PANEL-COMMENTS-1129.md Panel 2 (evaluation-status table with six fields); T-012 table has six columns | Add 'Build or engine' and 'Test performed' columns, or fold them into the cells; the engine is only partly shown in the Result cell. |
| VI | The results support a modest reading ... not independently verified system outcomes. | Qualified | correct | T-014 s2, s4 (page 674 quote) | - |
| VI | A successful ledger posting, an accurate forecast, a well-written AI draft, and a user's willingness to adopt ... | Four results | correct | PANEL-COMMENTS-1129 Panel 2; T-012 'How to read it' | - |
| VI | until organizations record more months the forecast is best read as a rough guide, not a basis for approving spending | Qualified | correct | T-013 s4 item 2; T-028 s4.5 | - |
| VI | The Groq results were measured on openai/gpt-oss-20b, while production uses openai/gpt-oss-120b. | Model names | correct | T-018 s1 | - |
| VI | The survey has its own limits ... Section E not reported; Section B grand means not reverse-coded | Limits | correct | T-001 notes 2, 5, 6, 7; T-011 s3 | - |
| VI | The system is built for the structure of UCLM's SBOs ... no direct integration with enrollment, student information, or accounting systems | Limits | correct | baseline p.14-15 | - |
| VII | Objective 1 ... Objective 2 ... Objective 3 ... Objective 4 conclusions | One conclusion per objective, same content as T-013 s3, abridged | correct | T-013 s3 | - |
| VII | Objective 3: An approved merchandise payment reaches the financial report once, on the data tested. | Consistent with Abstract | wrong | Abstract says 'reaches the ledger once', Conclusion says 'financial report'; T-013 uses ledger in the abstract and report in the conclusion | Use one wording in both: 'reaches the ledger and the financial report once, on invented test data'. |
| VII | HIUSA is an initial step ... final decisions remain under the control of authorized personnel. | Closing | correct | T-013 s3 Closing | - |
| Cross-check | Abstract, Section V and Section VII | Numbers and limits agree with each other and with T-013 (398, 186/204/8, six grand means, 42 tests, 13/0, one month scored, 47 cases, 27/25/17, 40/35, 47/42) | correct | T-013 s2-s3 | - |
| References | \cite keys vs refs.bib | 28 distinct keys cited, 28 entries in refs.bib, none unresolved, none uncited | correct | script check on hiusa-ieee.tex and refs.bib; blg shows no BibTeX warnings | - |
| References | [2] Mujahidin; [4] Aquino; [8] van der Walt; [11] Zhu | Complete reference data | wrong | printed list in hiusa-ieee.pdf: no volume, issue or pages; DOIs in refs.bib are not printed for any entry | Add volume, issue and pages (Mujahidin: DOI suffix v6i4 gives volume 6 issue 4; others from the paper's reference list) and print the DOI (the doi field in refs.bib does not reach the PDF; put it in the url field as https://doi.org/... or in note). |
| References | [1] to [28] page ranges 'pp. a to b' | Dashes avoided in page ranges | correct | no-dash rule; IEEE normally prints 'pp. a-b' | Accepted under the no-dash rule. |
| References | [20] 'In OWASP Top 10:2021' | Misc entry formatting | correct | T-002 s4 APA entry | Minor: lower-case 'in' per IEEE. |
| Format | \documentclass[conference]{IEEEtran} | IEEEtran conference class, IEEEtran.bst, cite package | correct | hiusa-ieee.tex lines 1, 6, 242 | - |
| Format | Table and figure captions | Table captions above tables (TABLE I-III), figure captions below figures (Fig. 1-4) | correct | tex order of \caption and \begin{tabular}/\includegraphics; PDF pages 3-6 | - |
| Format | Abstract and Index Terms set by hand | Not in the abstract and IEEEkeywords environments; 'Abstract.' with a period instead of the IEEE em dash | correct | hiusa-ieee.tex lines 28, 31 (deliberate, no-dash rule) | Acceptable; note for reviewers. |
| Format | Fig. 2 (use case diagram) | Legibility at column width | correct | PDF page 5 render: oval text is very small | Consider figure* with full width or enlarge the labels. |
| Format | Dashes | No en or em dashes in .tex, refs.bib, or PDF text | correct | regex check for U+2013, U+2014, U+2012, U+2015, U+2212 and two hyphens in a row: zero hits in all three | - |
| Format | Length | 9 pages in IEEE conference format (8 before the 3 December 2026 addendum reconciliation, which enlarged Table I) | correct | pdfinfo | Check the target venue's page limit. |

## Re-check 2026-12-03

Each row is a claim changed after the table above, judged against the source of truth (code, the revision notes, the registry record) and not against the edit. Result: 27 rows, all correct. Source files are in `docs/revisions/` (T-0xx), `server/` and `ai-service/`.

| Section | Sentence start | Claim | Verdict | Source checked | Notes |
|---|---|---|---|---|---|
| Abstract | On invented test data, an approved merchandise payment reached the ledger and the financial report once | Exactly-once posting, data qualified, ledger and report | correct | T-008 line 27 (42 passed, 393 assertions, invented fixtures); T-012 row "Merchandise payment reaches the ledger"; T-014 "Automated Accounting" | Same wording as VII Objective 3. Abstract is 247 words |
| Abstract | and a reconciliation on a local copy of the pre-reset database (seed and test entries) passed 13 checks and failed none | Reconciliation not on invented data | correct | T-008 line 94; T-012 reconciliation row | Split into its own clause so the qualifier "invented test data" does not cover it |
| IV-A | Fig. 1 (Income and expense forecast for the next month) | Forecast horizon is one month | correct | `FinancialForecastController::generate` (target period = current month plus one); `ai-service/app/engines/financial_forecasting.py` (one `forecast_period`) | Replaces "next 1 to 3 months" |
| IV-A | Fig. 1 (Fitted on the last 12 months of history (default)) | History window | correct | `ForecastModel::DEFAULT_MONTHS = 12`; `generate()` `$months = $data['months'] ?? 12`, allowed 2 to 36 | Replaces "Fit quality from 4 months of history" |
| IV-A | Fig. 1 (Fit quality rated from 4 months of history) | Fit quality needs 4 months | correct | `ForecastModel::MIN_SAMPLE_MONTHS_FOR_FIT_ASSESSMENT = 4`, mirrored in `financial_forecasting.py` | The old line was about this threshold, not the window |
| IV-A | Fig. 1 (ai_outputs, ranking) | Typos fixed | correct | Table name `ai_outputs` (migrations, `AiMessage.php`); text | The remaining boxes follow the paper's Figure 19 and were not re-verified beyond the CHECK rows |
| IV-C | and fits two OLS lines against time over the last twelve months by default | Window in the text matches the figure | correct | `FinancialForecastController::generate` default 12 months | New phrase; a caller may pass 2 to 36 months |
| IV-B | The use case diagram has five actors: Student, SBO Officer, Organization Admin, Department Head, and the SAO | Role name | correct | `client/src/components/layout/navigation.js` ROLE_LABELS (ADMIN: 'Organization Admin'); T-003 v2 L1-main.png label | Same name in IV-B, IV-C, IV-D, Fig. 1, Fig. 4 caption |
| IV-B | so an officer whose position does not handle finance does not see the finance tiles on the dashboard and cannot propose a budget | Finance tiles hidden, no budget proposal | correct | T-028 section 2.2 Screen 11 (only the dashboard finance tiles are hidden); section 3.3 (only an officer whose position handles finance can propose a budget) | |
| IV-C | Claude has a 25 second share and Groq 12 seconds of one 37 second deadline, except that a streamed Ask AI answer may stay open for up to 75 seconds | Ask AI stream deadline | correct | `server/config/services.php` (`anthropic.timeout` 25, `groq.timeout` 12, `anthropic.chat_timeout` 60); `FallbackTextGenerator::CHAT_MARGIN_SECONDS` 15, so 75 | Defaults; each is an environment setting |
| IV-C | and the event plan has its own 45 second deadline | Plan deadline | correct | `services.ai.plan_deadline_seconds` default 45 | |
| V-A | Each group disagreed with the positively worded counterparts of these statements (means from 1.63 to 1.88, which fall across the two lowest bands) | Direction and range | correct | T-001 "Evidence"; paper Tables 109 to 111; the paper's Table 3 bands (1.00 to 1.80, 1.81 to 2.60) | The CHECK text said "the highest in the disagreed but not completely band"; 1.63 is in the Completely disagreed band, so the sentence says the range straddles the two lowest bands |
| V-A | The groups agree with one another, each group disagreed with the reverse-worded counterparts, and respondents who failed two or more sincerity checks were excluded | Reason | correct | T-001 "Evidence"; Section III-B (failed two or more direct checks classified as invalid) | |
| V Table III | Table III with six fields (feature, build or engine, dataset, test performed, result, remaining limitation) | Panel's six fields | correct | PANEL-COMMENTS-1129.md Panel 2; T-012 table columns | Result and limitation cells unchanged from the earlier table; new cells follow T-012 and Sections III and V |
| VII | An approved merchandise payment reaches the ledger and the financial report once, on invented test data. | Same as abstract | correct | Abstract; T-013 | |
| II-B | the OWASP Top 10 for 2021 ranks Broken Access Control first, with an average incidence rate of 3.81% in the applications tested | OWASP A01 figures | correct | https://top10.owasp.org/2021/A01_2021-Broken_Access_Control/ read 2026-12-03: "94% of applications were tested for some form of broken access control with the average incidence rate of 3.81%" | The earlier row 87 above ("reports that 94% ...") was marked correct from T-002; the page says 94% were tested, not that 94% had it, so the 94% claim was dropped |
| II-B | Flores found 94.12% of 17 Philippine state university and college websites vulnerable to it | Flores figure | correct | https://journal.esrgroups.org/jes/article/view/2471 abstract read 2026-12-03 | |
| II-B | In the Philippines, Republic Act No. 10173 requires reasonable and appropriate organizational, physical, and technical measures | RA 10173 | correct | https://lawphil.net/statutes/repacts/ra2012/ra_10173_2012.html Section 20(a) read 2026-12-03 | |
| References | [1] Matthews and Dollinger, Higher Education, vol. 85, no. 3, pp. 555 to 570, 2023 | Issue and pages added | correct | https://api.crossref.org/works/10.1007/s10734-022-00851-7 | |
| References | [2] Mujahidin, Zuhad, Irawanto, vol. 6, no. 4, pp. 151 to 163, 2026 | Volume, issue, pages added | correct | https://api.crossref.org/works/10.55942/pssj.v6i4.1129 | |
| References | [4] Aquino, vol. 7, Article e92 | Volume and article added | correct | https://api.crossref.org/works/10.37497/CorruptionReview.7.2025.92 | |
| References | [8] van der Walt et al., pp. 1 to 16, published online 21 July 2026 | Pages added | correct | https://api.crossref.org/works/10.1080/22054952.2026.2700694 | No volume or issue exists yet |
| References | [11] Zhu et al., vol. 2022, Article 2876344, pp. 1 to 22 | Volume, article, pages added | correct | https://api.crossref.org/works/10.1155/2022/2876344 | |
| References | [24] E. G. V. Tabanao and J. C. L. Cece | Initials | correct | https://doi.org/10.69569/jip.2024.0675 (Crossref: Eden Grace Tabanao, Jed Christian Cece; middle initials from refs-3, journal page) | |
| References | [25] Ainul Hisham and Mohd Zin, periodical.uthm.edu.my URL | Host and journal name | correct | https://periodical.uthm.edu.my/index.php/aitcs/article/view/20219 page metadata read 2026-12-03 (6(2), 1782 to 1800) | Publisher metadata prints "And" in the journal name; the list uses "and" |
| References | [26] Kolte et al., pp. 912 to 917 | Pages | correct | refs-2 #14 (PDF read, printed pages 912 to 917) | Crossref has no page range |
| References | [16] to [23] (Mollakuqe, Saltzer, Sandhu, Ferraiolo, OWASP, Flores, Chaabane, RA 10173) | Entries verified online | correct | Crossref records and the pages named in SOURCES.md, "Revision of 3 December 2026" | Mollakuqe volume 4 only in the PMC metadata (https://pmc.ncbi.nlm.nih.gov/articles/PMC11294802/); the publisher page and Crossref give Article 23 without a volume |

## Reconciliation with EDIT-PLAN-ADDENDUM 2026-12-03

Changes to body.tex and both refs.bib files, and the compile results. Rows 94 to 97 above describe the earlier four-column Table I and are superseded by the six-column Table I below; row 103 ("391 strictly valid") is superseded by the 186, 8, 204 split (197 strictly valid, 7 provisional) of addendum row C62.

| Item | Change | Addendum row | Verdict |
|---|---|---|---|
| III-B | Included responses stated as 186 student, 8 adviser and 204 officer responses (197 strictly valid, 7 provisional); provisional tier for officers only; 80 percent completion exclusion added | C62, C63 | applied |
| III-D | 791 manual cases qualified: prepared for manual execution and not yet run | C17, C60 | applied |
| IV-A | Module list in the order of the project paper's Table 91 | C36, C56 | applied |
| IV-B | Officer reach: areas ticked by the organization head or the Department Head; an officer with every area ticked is not limited | C23, C58 | applied |
| II-C | Comparison table rebuilt in the school Appendix D layout (Related study, Features, Limitations, Platform details, Support, Monetization scheme); Support and Monetization cells from section 12.5 of the addendum | section 12, 12.5 | applied as Table I |
| References | Titles of Caboverde, Zhu et al., Chen and Utama, and Tabanao and Cece set in sentence case | section 11 R02 | applied (both refs.bib) |
| References | All 28 entries are cited in body.tex; no entry deleted; none added | section 11 R01, 11.5 | no change needed |

Compile (tectonic, logs in D:/Claude/scratch/hiusa-fullpaper/latex-logs): IEEE 9 pages, 0 errors, 0 Overfull, 0 undefined citations or references; ACM 9 pages, 0 errors, 0 undefined citations or references, 0 Overfull in the final pass. Dash check (en and em dash code points, two hyphens in a row, and the TeX dash commands, outside URLs and TikZ path operators): 0 hits.
