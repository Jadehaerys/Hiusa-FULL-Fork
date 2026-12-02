# T-013: Objective 4, revised abstract, conclusions, recommendations and the hands-on testing protocol

Prepared for the research group to edit. Source text: the PAIRFECT manuscript (`D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`). Printed page numbers are used. Evaluation notes: `D:/Claude/worktrees/hiusa-r28/docs/revisions/eval/T-007-forecast-benchmark.md`, `T-008-ledger-reconciliation.md`, `T-009-ai-evaluation.md`, `D:/Claude/worktrees/hiusa-r28/docs/revisions/T-010-exact-recompute.md` (exact recompute of the survey from the raw exports), and `D:/Claude/worktrees/hiusa-r28/docs/revisions/T-010-provisional-responses.md` (worst-case bound, superseded for the officer findings). Companion drafts: `T-011-chapter-iv-outline.md` and `T-012-evaluation-status-table.md`. Every number is quoted from the paper with its table or page, or from a file named beside it. Marked lines [EVIDENCE NEEDED: ...] are open.

Panel 2 asked (`C:/BSIT/React/Hiusa-FULL/docs/PANEL-COMMENTS-1129.md`): "Answer Objective 4 explicitly and rewrite the abstract and conclusion using the verified findings." and "Give one conclusion per objective. Prioritize verified ledger reconciliation, forecast benchmarking, hands-on testing with organizational decision-makers, and physical-reader attendance testing before proposing broader institutional integration."

## 1. Explicit answer to Objective 4

Objective 4 (Chapter I, "Objectives of the Study", page 7): "Evaluate the level of acceptability of the proposed system."

Insert in Chapter IV, "Objective 4 results", as the first paragraph:

> **Answer to Objective 4.** The level of acceptability of HIUSA is, on the evidence that exists, **strong perceived acceptability and not yet tested acceptance**. Perceived acceptability means respondents' agreement with described mechanisms and features. In the survey, students, SBO Officers and SBO Advisers strongly agreed with the proposed mechanisms (grand means 4.42, 4.39 and 4.45; Tables 112 to 114) and with the proposed key features (grand means 4.40, 4.37 and 4.56; Tables 115 to 117), all in the Strongly Agree band of Table 3 (4.21 to 5.00). The only rule the study uses to read acceptability is that Table 3 scale; it sets no separate threshold, and the paper states no explicit acceptability rule. The seven provisionally included officer responses are counted in these means; recomputed from the raw officer export with and without them, none of the 52 officer items changes its interpretation band and the largest change in any item mean is 0.088. Acceptance by hands-on use has not been measured. The rating forms for alpha testing (Table 94) and user acceptance testing (Table 95) are blank, and no organizational decision-maker has yet recorded a rating after using the system. Acceptability of the language-model features has not been measured either: they were checked automatically for faithfulness to supplied facts, with Claude, Groq and the built-in template, and no person rated the writing (Chapter IV, AI evaluation). The fingerprint attendance function has not been tested on a physical reader. The study therefore reports respondents' agreement and does not claim that decision-makers have accepted the working system.

[EVIDENCE NEEDED: completed Table 95 forms from organizational decision-makers who used the deployed system, with the number of participants and the rating per attribute. The group gets this by running the protocol in section 6. When it exists, replace "not yet tested acceptance" with the result and add the sentence in section 6.9.]

Wording to change elsewhere in the paper: use "perceived acceptability" or "respondents' agreement", not "acceptability of the system", wherever only survey means are meant.

## 2. Revised abstract

Replaces the abstract on page iii. The first paragraph keeps the paper's own opening and trims "challenges, including" to a plain list. The second paragraph replaces the sentence "Overall, the findings indicate strong stakeholder support..." with what was verified and what was not.

> This study, titled "HIUSA: An AI-Integrated Student Governance and Financial Management System," presents the development of a web-based platform designed to improve student governance, financial management, and organizational operations at the University of Cebu Lapu-Lapu and Mandaue (UCLM). It addresses fragmented communication, manual financial documentation, inefficient event coordination, limited organizational monitoring, and poor record preservation during leadership transitions. HIUSA integrates twelve functional modules supporting financial management, events, tasks, elections, merchandise, organizational governance, and administrative oversight. Its intelligent components use Ordinary Least Squares (OLS) linear regression for financial forecasting, Rule-Based Weighted Scoring for task delegation, rule-based budget advisory, biometric attendance verification, and large language models for AI-assisted content generation and event planning.
>
> The study used a descriptive-quantitative research design and Agile software engineering. Survey data came from 398 included respondents: 186 students, 204 SBO Officers (seven of them provisionally included), and eight SBO Advisers. Respondents reported that current processes rely on separate communication platforms, spreadsheets, and manual procedures, and they strongly agreed with the proposed mechanisms (grand means of 4.42 for students, 4.39 for SBO Officers, and 4.45 for SBO Advisers) and key features (4.40, 4.37, and 4.56, respectively). These means show perceived acceptability. Recomputed from the raw responses, removing the seven provisional responses changes the interpretation band of none of the 52 officer items. Engineering checks showed that an approved merchandise payment reaches the ledger once: 42 automated tests passed, and a reconciliation on a local copy of the small pre-reset database (seed and test entries) passed 13 checks and failed none, although two of the five check types had no records to test. Forecast accuracy on an organization's own records is not yet established: a hold-out on that database, whose ledger entries are seed and test entries, scored one month for one organization, which is not a benchmark. The AI features were checked automatically for faithfulness to supplied numbers using Claude (Claude Sonnet 5.5), Groq (gpt-oss-20b) and the built-in template. On 47 held-out test cases, 27 Claude answers were accepted and served and 25 of those passed every check; the system's guards rejected 17 of Claude's 44 held-out answers. Writing quality was not rated. Hands-on acceptance testing with organizational decision-makers and physical fingerprint-reader testing are pending.

Sources for each figure: 398, 186, 204, eight and seven (Chapter IV, Table 96 and page 635); grand means (Tables 112 to 117); officer recompute without the seven (exact recompute of the survey); the automated test count and the reconciliation results (ledger reconciliation evaluation); one scored month, one organization (forecast benchmark evaluation); Claude (run of 1 December 2026), Groq and the template (AI evaluation). The number of Claude calls was reconstructed from the system's activity log, and the reason for each rejected answer is not recorded.

The production system uses Claude Sonnet 5.5 (switched on 1 December 2026), which is the model evaluated here and the one this paper names.

Keywords stay as they are.

When the hands-on test is done, add after the sentence on perceived acceptability:

> [EVIDENCE NEEDED: In hands-on testing, [n] organizational decision-makers from [roles] completed [k] of [m] assigned tasks without help, and rated the system between [lowest attribute mean] and [highest attribute mean] on a five-point scale (Table 95).]

The abstract is about 300 words. If the program caps abstracts at 250 words, drop the second sentence of the first paragraph and the last two sentences of the second paragraph's engineering detail, keeping the Claude and Groq results and "pending".

## 3. One conclusion per objective

The existing Conclusion (pages 675 to 676) is two long paragraphs that mix all objectives. Replace its body with the five paragraphs below. The text of the paper's limitations sentence (availability of historical data, external language model services, connectivity, biometric equipment, institutional integration) is kept in the closing paragraph.

> **Objective 1: current practices.** The student body organizations at UCLM, as their students, officers, and advisers report, rely on separate communication platforms, spreadsheets, and manual procedures for finances, announcements, events and attendance, tasks, and approvals. The three groups agreed with the statements of limitation in the current-process tables (printed Section B grand means 3.95 for students, 3.96 for SBO Officers, and 4.03 for SBO Advisers, all Agree; Tables 109 to 111). These three grand means average every item without reverse-coding, so they are to be deleted or labeled descriptive only; the adviser value is Strongly Agree, not Agree, under the other two methods compared (4.4531 or 4.4145). Advisers' strongest agreement was that financial records are not always preserved during leadership transitions (M = 4.75, SD = 0.46). This is evidence of how respondents perceive the current processes. The study did not measure staff time before and after, so it makes no claim about time saved.
>
> **Objective 2: mechanisms or techniques.** The study determined the mechanisms that HIUSA uses for financial management (OLS forecasting and rule-based budget advisory), events and attendance, task and workflow management (Rule-Based Weighted Scoring), elections, merchandise, announcements, and approvals, and respondents strongly agreed with them (grand means 4.42, 4.39 and 4.45; Tables 112 to 114). The performance of two of these mechanisms was examined. The accuracy of the OLS forecast on an organization's own records is not yet established: the only ledger available was the pre-reset database, whose entries are seed and test entries (12 and 6 of its 18), the first hold-out run scored no month, and the second scored one month (November 2026: income MAE 9005 and expense MAE 200, further from the actual than repeating last month on income and closer on expense), which is not a benchmark, so the study cannot state how accurate the forecast is. The system now measures the accuracy automatically as finished months accrue. The language-model features were checked only for faithfulness to the numbers and facts they were given: Groq answered 40 of 47 held-out test cases (after two reruns of the cases it had not answered) and 35 of those 40 passed every automatic check, the template answered all 47 and 42 passed (the template measures the fallback and not a model), and Claude, which the system asks first, was called on 44 of the 47 held-out test cases: 27 of its answers were accepted and served, 25 of those 27 passed every automatic check, and the system's guards rejected 17 of the 44 answers and replaced them with the template, as the live system does. Claude also answered all eight calls of the eight-feature check that the demonstration data allows (the budget-advice call after a rerun on 2 December 2026), and all eight passed. The model evaluated was Claude Sonnet 5.5; the Groq model that answered was gpt-oss-20b. The production system uses Claude Sonnet 5.5 (switched on 1 December 2026), which is the model evaluated here and the one this paper names. On these automatic checks Claude and Groq both pass most of what they serve; Claude's main limitation here was the guards' rejections and Groq's was that 18 of 47 cases first fell back, mostly after rate limiting, and 7 still have no Groq result (3 make no model call and 4 were refused by the system's guards after the model answered). The quality of the drafts was not rated.
>
> **Objective 3: best features defined and developed.** The study defined and built the features as twelve integrated modules, and respondents strongly agreed with the key features (grand means 4.40, 4.37 and 4.56; Tables 115 to 117). For the ledger, the study verified that an approved merchandise payment reaches the financial report exactly once: the database refuses a duplicate receipt reference, 42 automated tests passed (393 assertions), and a reconciliation on a local copy of the small pre-reset database (seed and test entries) passed 13 checks and failed none, although the invoice-payment check and the report-total check had no records to test. Fingerprint attendance has not been tested on a physical reader, so the survey ratings of that feature are not backed by a hardware result.
>
> **Objective 4: acceptability.** Respondents' perceived acceptability of the proposed system is strong (Strongly Agree for the mechanisms and key features in all three groups), and the seven provisionally included officer responses do not change it (none of the 52 officer items changes band without them). Acceptance by hands-on use with organizational decision-makers has not been tested; Tables 94 and 95 are not yet completed. The study therefore establishes perceived acceptability and not demonstrated acceptance.
>
> **Closing.** HIUSA is an initial step toward a more comprehensive and intelligent student governance system and not a complete solution. The accuracy of the forecast, the quality of generated drafts, the behavior of the fingerprint function on a physical reader, and the reactions of decision-makers who use the system remain to be evaluated, and the availability and accuracy of historical financial data, dependence on external language-model services, internet connectivity, biometric equipment compatibility, and the absence of direct integration with institutional enrollment and accounting systems limit what has been shown. Final decisions remain under the control of authorized personnel.

Two cleanups for the group:

- The last sentence of the existing Conclusion appears to end without its last word, "within Student Body Organization" (page 676). Check the PDF; the sentence should end with a noun such as "operations".
- Chapter I, Rationale of the Study, page 6, says the system "eliminates the repetitive labor of past administrations". That wording is addressed in a separate revision and should be qualified there. The conclusion above does not repeat it.

## 4. Recommendations, ordered as the panel prioritized

The existing seven recommendations (pages 677 to 678) put forecasting first and institutional integration second, and mention hardware validation inside the fifth. Reorder as follows. Items 1 to 5 follow the panel's order exactly. Items 6 to 9 come after because the panel's order places nothing before broader institutional integration except items 1 to 4; the group may move them if it judges otherwise.

| Order | Recommendation | Evidence it would produce | Existing item it replaces or absorbs |
|---|---|---|---|
| 1 | **Verify ledger reconciliation on a live ledger.** Run the ledger reconciliation check on the ledger of an organization that has used invoice payments and stored financial reports, so that all five checks have records, and run it at the end of each term. | A pass or a named failure for the two checks that had no records (invoice payments, report totals) | New; builds on the ledger reconciliation already done |
| 2 | **Benchmark the forecast.** Once an organization has at least four finished months with entries, or an officer supplies a consented historical ledger without personal data, run the forecast benchmark and report n, MAE, MAPE with excluded zero months, WAPE and both baseline MAEs from that run; score the primary forecasting service as well as the built-in fallback. Until then, the forecast is a labeled placeholder, not a basis for approving spending. | The first forecast accuracy figure the paper can quote | Existing item 1, first half |
| 3 | **Hands-on testing with organizational decision-makers.** Run the protocol in section 6 with SAO staff, Department Heads or Deans, advisers and decision-making officers, and report Tables 94 and 95 with the number of participants. | The first acceptance result by use | Existing item 7 (training) is separate; this is new |
| 4 | **Physical-reader attendance testing.** Test enrollment, identification and event check-in on the DigitalPersona 4500 and record the results. | Hardware result for fingerprint attendance | Existing item 5, first half |
| 5 | **Broader institutional integration.** Connect HIUSA with the university's enrollment records, student information systems and authorized accounting platforms through secure APIs, and streamline onboarding for further colleges and campuses, after items 1 to 4 have results. | Not an evaluation; an extension | Existing items 2 and 3 |
| 6 | **Complete the AI evaluation.** The Claude engine has been run on the eight-feature check and the four held-out test files; log the reason the system's guards rejected each of the 17 Claude answers that were replaced by the template; note that the reason for the remaining Groq template cases is now logged (of the 18 that fell back, 11 were answered by Groq on 2 and 3 December 2026, 3 make no model call and 4 were refused by a guard after the model answered); add blind human ratings of draft quality by SAO staff and Deans. Refine the Rule-Based Weighted Scoring factors and weights (existing item 1, second half). | Guard-rejection reasons for Claude, the reason for 6 Groq template cases, ratings of text quality | Existing item 1 (second half) and new |
| 7 | **Strengthen privacy, security and ethical safeguards**, as in existing item 6, with fine-grained role permissions tied to the access-control literature added to the paper. | Not an evaluation | Existing item 6, unchanged |
| 8 | **Enhance visualization and reporting**, as in existing item 4. | Not an evaluation | Existing item 4, unchanged |
| 9 | **Implement training and awareness programs**, as in existing item 7. | Not an evaluation | Existing item 7, unchanged |

Recommendations that refer to results must name them (for example, "the first run scored 0 months and the second scored 1") and must not state an accuracy that no run produced.

## 5. The Conclusion section and the Findings of the Study (the paper has no Chapter V)

The paper has no Chapter V. The Findings of the Study (page 673) is the last part of Chapter IV. The Conclusion (page 675), Recommendations (page 677) and Translational Research (page 679) are separate unnumbered sections that follow Chapter IV, each listed on its own line of the table of contents, with the heading "CONCLUSION". Wherever the group has written "Chapter V" for the conclusion, the correct name is "the Conclusion" (page 675). The revisions above replace the Conclusion and the Recommendations in place. The Findings paragraph on pages 673 to 674 needs two edits so it matches: add after "The officer sample is based on the included records in the updated officer-analysis workbook, including seven provisionally included responses flagged for review." the sentence "Recomputed from the raw officer responses, removing these seven responses changes the interpretation band of none of the 52 officer items (Chapter IV, Objective 4 results)."; and after the sentence "These measures reflect respondents' ratings of proposed functionality, rather than independently verified system outcomes." add "The engineering verification and the AI evaluation reported in this chapter examine part of those outcomes: the ledger posting was verified, the forecast accuracy on an organization's own records is not yet established (one month was scored on seed and test entries, which is not a benchmark), and the language features were checked for faithfulness to supplied facts with Claude, Groq and the template."

[NOTE FOR THE GROUP: the quoted paper text in sections 1, 2, 3 and 5 contains no file names, internal task numbers, commands or exact settings. The notes, the sources line under the abstract and the protocol in section 6 are for the group and do carry such detail. The detail needed to check each figure is in the evaluation notes listed at the top of this file.]

## 6. Hands-on testing protocol the group can run this week

Purpose. Produce the first completed Table 95 (user acceptance testing) and Table 94 (alpha testing), so that Objective 4 has a hands-on result. This protocol is a proposal; the paper sets no sample size, task list or scoring rule for these tables, so the group must confirm each choice below before the first session and record it in Chapter III.

### 6.1 What fills which table

- Table 94, Alpha Testing (page 609; criteria rated Poor, Fair, Good, Very Good; GUI criteria and system-performance criteria). The paper defines alpha testing as an internal validation by "the development team and selected internal users" (page 609), and Chapter III says the four proponents rate the deployed build (text copy line 5112). Fill it with the four proponents, plus any selected internal users, after they have completed the role tasks below.
- Table 95, Acceptance Testing (page 611; six attributes rated Poor, Fair, Good, Very Good, Excellent, with a Comment column). Fill it with the organizational decision-makers in section 6.2 after they have completed their role tasks.

### 6.2 Participants

The paper names the stakeholders for acceptance testing: "SBO Officers, current and former SBO Advisers, Department Heads, organization administrators, Student Affairs Office (SAO) personnel, and selected students" (page 611). The panel asks for organizational decision-makers, so recruit:

| Role in the system | Who | Proposed minimum |
|---|---|---|
| SAO/Super Administrator | SAO staff who approve reports and publish institutional announcements | 2 |
| Department Head/Dean | Dean or Department Head, or office staff holding the college Administrator profile | 2 |
| Administrator (including the Adviser seat) | SBO adviser or organization administrator | 2 |
| SBO Officer | President, treasurer or finance officer, or another officer who approves or verifies | 4 |
| Student (optional) | Students who vote and order merchandise | 2 |

The minimum is a proposal so that every role is rated by at least two people and each rater can be compared; it is not a statistically derived size. [EVIDENCE NEEDED: a minimum agreed with the statistician or the research adviser, and the number actually recruited.] Participants are identified in every record by role code only (for example SAO-1, DH-1, ADM-1, OFF-1), never by name.

### 6.3 Setup

- System and URL: the deployed system, `https://13.228.227.182` (the address in the paper's Installation Guide, Chapter III), in a supported browser at a normal laptop width.
- Data: the demonstration data seeded for the defense. Do not enter real student data, real receipts, real payment references, or real fingerprints. Tell testers that everything they create is demonstration data.
- Accounts: one account per participant for the role they hold, created or reset by the group on the day. Before the sessions, confirm that T-017 is done (the shared SAO password changed), so no password that was shared in a chat is used. [EVIDENCE NEEDED: T-017 status.]
- Build: write down the production health hash on the day, so the result is tied to a build.
- Seeded states each role needs, prepared by the group before each session: a pending approval for the Dean and the SAO, a pending merchandise order with a cash payment for the Administrator, a demonstration election open for voting, and an event for attendance.
- Fingerprint tasks are excluded here unless the reader and a driver are present; physical-reader testing is a separate record (T-016).

### 6.4 Tasks per role

Each task has one observable success criterion. The observer records, for each task: completed unaided, completed with help (note what help), or not completed; the time in minutes read from a stopwatch; and any error message shown. Tasks are taken from the role descriptions in the paper (Scope and Limitations, pages 12 to 13).

SAO/Super Administrator

| Task | Success criterion |
|---|---|
| S1. Sign in and find the pending approvals from the dashboard | Reaches the approvals list without help |
| S2. Review a submitted financial report and approve it, or return it with written remarks | The decision is recorded and the status changes |
| S3. Publish an institutional announcement | The announcement appears in the announcement feed |
| S4. Set the submission deadline for official financial reports | The deadline is saved and shown |

Department Head/Dean

| Task | Success criterion |
|---|---|
| D1. Open an assigned approval request (event, budget, election or financial report) and approve it | The decision is recorded |
| D2. Open another request and return it with written remarks | The remarks are saved and the status shows returned |
| D3. Read the organization's finance in read-only form and say what cannot be edited | The participant finds finance and confirms there is no edit action |
| D4. Write a college announcement | The announcement appears |

Administrator (including the Adviser seat)

| Task | Success criterion |
|---|---|
| A1. Record one income and one expense in the Digital Ledger | Both appear and the balance changes by the right amount |
| A2. Open the financial forecast and say how many recorded months it is based on, where the screen shows it | The participant states the number or says the screen does not show it (record which) |
| A3. Approve the pending merchandise payment, then open the financial report and the ledger summary and find the payment; then try to approve the same payment again | The payment appears once; the second attempt adds nothing |
| A4. Generate an AI announcement draft, edit it, and decide whether to use it | The participant edits or discards it before saving, and states that a person decides |
| A5. Generate an AI event plan and review the tasks it proposes | The plan is shown for review before anything is saved |
| A6. Submit a financial report for approval | The report status shows submitted |
| A7. (Adviser seat set to view-only) Open the organization records and try to change one | Records are visible and cannot be changed |

SBO Officer

| Task | Success criterion |
|---|---|
| O1. Create an announcement and submit it for approval | Status shows submitted for approval |
| O2. Record manual attendance at an event | The attendance record appears |
| O3. Update an assigned task | The new status is saved |
| O4. Verify a merchandise order's payment for the Administrator's approval, then validate a claim token at the claim desk | Both actions are recorded |
| O5. Read the organization's finances and say what cannot be changed | The participant finds finance and confirms it is view-only |

Student (optional)

| Task | Success criterion |
|---|---|
| T1. Read announcements and find an event on the activity calendar | Both found |
| T2. Vote in the demonstration election | A vote confirmation is shown |
| T3. Reserve merchandise, submit payment, and follow the order status | The status is visible to the participant |
| T4. Ask the Ask AI assistant a question about their own records and read the sources it lists | An answer with sources is shown |

### 6.5 Instrument

- Task sheet: the tables above, with the observer's three outcomes, minutes and comment per task.
- Rating form: Table 95 for decision-makers, Table 94 for the proponents and selected internal users, completed after the tasks, one form per participant, with the comment column used.
- Optional question after each task: "About how long does this take you now with your usual method?" Record it as a self-estimate. It is not a before-and-after measure of staff time and must not be reported as one (T-014).
- Two rows of Table 95 need correcting before it is handed out, because the printed text repeats other rows (page 612). The "User Interface/Experience" row reads "System has the necessary security features", which is the text of the Security row, and the "Overall" row reads "The interface display message or confirmation prompts that would allow the users to undo or redo critical actions", which is the text of "Forgiveness and Tolerance" in Table 94. Proposed replacements: "User Interface/Experience: The interface is clear, consistent and easy to use for my role." and "Overall: In general, the system is functional and practical." (the second is the wording of "Overall Impression" in Table 94). The group decides the final text; if the wording changes, the table in Chapter III changes too.

### 6.6 How to score

All of this is a proposal to be written into Chapter III before data collection, so the rule is not chosen after seeing the results.

1. Coding. Table 95: Poor 1, Fair 2, Good 3, Very Good 4, Excellent 5. Table 94: Poor 1, Fair 2, Good 3, Very Good 4.
2. Per attribute and per criterion: the number of raters (n), the count in each category, the mean and the standard deviation. Report n beside every mean. With fewer than 10 raters, give the counts as the main result and the mean as a summary.
3. Per role group: the same, so that the Dean's and the officers' views can be seen apart. Do not average roles into one number without also showing the role figures.
4. Interpretation bands, using the same band width as Table 3 (0.8 of a point for five categories): for Table 95, 1.00 to 1.80 Poor, 1.81 to 2.60 Fair, 2.61 to 3.40 Good, 3.41 to 4.20 Very Good, 4.21 to 5.00 Excellent. For Table 94, which has four categories, bands of 0.75: 1.00 to 1.75 Poor, 1.76 to 2.50 Fair, 2.51 to 3.25 Good, 3.26 to 4.00 Very Good.
5. Decision rule to fix in advance (a proposal): hands-on acceptance is reported as achieved for an attribute when its mean is in the Very Good band or higher (3.41 or above on Table 95) and no blocker defect is open; every attribute below that is reported as a limitation with its comments.
6. Task outcomes: per role, the count of tasks completed unaided out of tasks attempted (for example "x of y"), with the count completed with help and not completed; the median minutes per task. State the counts, not a rate without them.
7. Defects: log each issue with the task, severity (blocker: the task cannot be done; major: done with a workaround; minor: cosmetic) and what was done, as the paper already promises ("Any issues identified during UAT are documented, evaluated, and addressed according to their severity", page 612).
8. Comments: read all, group by theme, and report the themes with the number of participants who raised each, in the same way as Section E (T-011 section 7).
9. Never report a result for a role with fewer than two raters as if it described the role.

### 6.7 Result tables to fill

Table 95 (acceptance, decision-makers). Fill one row per attribute of the form (Functionality; Robustness; User Interface/Experience; Operational; Security; Overall).

| Attribute | n | Poor | Fair | Good | Very Good | Excellent | Mean | SD | Band |
|---|---|---|---|---|---|---|---|---|---|
| Functionality | | | | | | | | | |
| Robustness | | | | | | | | | |
| User Interface/Experience | | | | | | | | | |
| Operational | | | | | | | | | |
| Security | | | | | | | | | |
| Overall | | | | | | | | | |

Table 94 (alpha, proponents and internal users). Fill one row per criterion: Consistency, Reusability, Forgiveness and Tolerance, Simplicity, Readability, Clarity, User-friendliness (GUI); Conformance to the Requirements, Conformance to the Objectives, Efficiency, Security, Integrity, Overall Impression (system performance).

| Criterion | n | Poor | Fair | Good | Very Good | Mean | SD | Band |
|---|---|---|---|---|---|---|---|---|
| (13 rows) | | | | | | | | |

Task outcomes by role.

| Role | Participants | Tasks attempted | Completed unaided | Completed with help | Not completed | Median minutes |
|---|---|---|---|---|---|---|
| SAO/Super Administrator | | | | | | |
| Department Head/Dean | | | | | | |
| Administrator (including Adviser) | | | | | | |
| SBO Officer | | | | | | |
| Student (optional) | | | | | | |

### 6.8 A five-day plan

| Day | Work | Output |
|---|---|---|
| 1 | Fix the choices in this section with the research adviser; correct the two Table 95 rows; get the consent form and the ethics check (6.9); recruit participants; write the build hash; seed the states in 6.3 | Signed-off protocol, participant list by role code |
| 2 | The four proponents complete the role tasks for every role and fill Table 94 as internal testers; fix any blocker found | Table 94 completed, defect log started |
| 3 and 4 | Sessions with one decision-maker at a time, one observer per participant: a short briefing, the role tasks, then the rating form. Length is for the group to set after the Day 2 run shows how long the tasks take | Task sheets and Table 95 forms |
| 5 | Enter the forms; compute the counts, means and bands in 6.6; write the Objective 4 paragraph in section 1 and the sentence in 6.9 | Completed Tables 94 and 95, updated Chapter IV and the status table (T-012) |

### 6.9 Ethics, privacy and what to say afterward

- Participation is voluntary; give a short consent form saying that ratings are recorded by role code and that no real student data is used. The paper's ethics approval is Appendix Q, "Ethics Committee Protocol Approval". [EVIDENCE NEEDED: confirmation, from the ethics committee or the adviser, that the approved protocol covers hands-on testers or that an amendment is not required.]
- Store the forms without names; keep the consent forms apart from the rating forms; follow the Data Privacy Act of 2012 (RA 10173), as the paper does in its recommendations.
- After the sessions, add to Chapter IV, Objective 4: "In hands-on testing, [n] organizational decision-makers ([count by role]) completed [x] of [y] assigned tasks without help and rated the system on Table 95 with attribute means from [lowest] to [highest] (Table [x]). [Name any attribute that fell below the Very Good band and any open defect.]"
- Do not write that the system "was accepted" unless the pre-set decision rule in 6.6 was met, and say how many participants rated it.

### 6.10 What this protocol does not do

It does not measure forecast accuracy, the quality of AI drafts, or fingerprint behavior on a reader, and it does not measure staff time saved. Each of those has its own evidence line in T-012. The hands-on test can show whether decision-makers can complete their tasks and what they think after use; the optional time question gives only self-estimates.
