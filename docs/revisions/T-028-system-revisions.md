# T-028: Manuscript text and figures for the three system changes Panel 1 asked for

Prepared for the research group to edit. Source text: the PAIRFECT manuscript; page numbers are the printed page numbers (the number printed at the head of each page, which agrees with the table of contents); "line" is the line in the text copy `D:/Claude/scratch/hiusa-defense/qa/src/pairfect.txt`. The behaviour described below was read from the client and server code on commit 0feef3c4 (the app code is identical to production commit f7f33a9a) and checked on a local copy of that build (section 6). Screens: `docs/revisions/T-028-screens/`.

## 1. What the panel asked and where each answer goes

Panel 1 (29 November 2026): "improve the dashboard for each users, reflect the important information", "implement the budget allocation budget", "show the predicted and actual forecasting of budget allocation". The three changes shipped on 1 December 2026 (task rows T-004, T-005 and T-006).

| Change | Chapter III (design) | Chapter IV (results) |
|---|---|---|
| A. Role dashboards | Analysis-Design Phase, Storyboard, "Dashboard and Ask AI Module", Screens 8 to 12 (SAO, Admin, Department Head, Officer, Student), Figures 76 to 80, printed pages 247 to 258 | "Top/Key Features of the Proposed System", discussion on pages 671 to 673 (the Objective 3 results in the T-011 outline, section 5), after the officer and student paragraphs |
| B. Budget allocation on the proposal | Analysis-Design Phase, AI System Architecture, financial forecasting paragraph, pages 86 to 87; Storyboard, Finance Module, Screen 34 "Budget Allocation", Figure 102, pages 305 to 307; the use case "Generate Financial Forecasts and Budget Advice", pages 192 to 194 (owned by T-003, see 3.4) | Same Objective 3 discussion, after the paragraph on role dashboards |
| C. Predicted versus actual forecasting | Storyboard, Finance Module, Screen 35 "Financial Insights", Figure 103, pages 307 to 308; AI System Architecture, page 87 | "Mechanism or Techniques of the Proposed System" (Objective 2 results), in the new engineering-verification subsection on the forecast hold-out benchmark (T-011 section 4.2, Table 118), as the paragraph that follows the table |

Why the split. A dashboard and a budget form are features that were defined and developed (Objective 3). The forecast and its accuracy are a mechanism (Objective 2), and the on-screen display uses the same rolling hold-out as the benchmark in Table 118, so it sits beside that table. The dashboard figures are in Chapter III because the paper already shows one figure per role dashboard there (Figures 76 to 80); those figures show the earlier screens and should be replaced.

Page numbers for Figures 102 and 103: the List of Figures prints 330 and 334, but the page numbers inside the body of the text copy give 305 and 308, and the List of Figures disagrees with the body from Figure 89 on (for example Figure 100 is on page 302 in the body and 322 in the List of Figures). The body numbers are used here. [NOTE FOR THE GROUP: regenerate the List of Figures after the figures are replaced, and check the page numbers against the PDF.]

## 2. Subsection A: improved dashboard for each user role

### 2.1 Where it goes

- Chapter III, Storyboard (page 233 on), Module "Dashboard and Ask AI Module". Replace the Description paragraph of Screens 8 to 12 with the five paragraphs below, replace the images of Figures 76 to 80 (pages 247, 250, 253, 255 and 257), and rebuild the ITEMS tables and Logic lists that follow each figure from the new screens (they list the old tiles, for example "Registered, Active and Inactive" for the SAO and "Organization indicators" for the Admin).
- Chapter III, use case "View Role-Based Dashboard" (Figure 23, page 101): add one sentence at the end of the Brief Description, text in 2.3.
- Chapter IV, "Top/Key Features of the Proposed System", discussion on pages 671 to 673: add the paragraph in 2.4.

### 2.2 Paste-ready text for Screens 8 to 12 (replaces each Description)

**Screen 8, SAO Dashboard (replaces the description on page 247).** This screen is the landing page of the SAO, the office that reviews all student organizations of the university. It shows four counts of organizations by standing: Active, Pending review, Returned and Archived, and each count opens the list of organizations in that standing. Under the counts, a list called Needs your action gives the number of compliance submissions, venue bookings, urgent grievances and clearances that wait for the SAO, and each row opens the queue where that work is decided. A second list, Where things stand, shows the active semester, whether an election is open or upcoming, the number of colleges, and the number of organizations whose financial report is overdue. A short process tracker above the counts leads the SAO through setting up the system and reads "Setup complete" once every step is done. If one part cannot be loaded, only that part is replaced by a message and a button to try again.

**Screen 9, Admin Dashboard (replaces the description on pages 249 to 250).** This screen is the landing page of the organization's Admin. It opens with the process tracker of setting up the organization and the next step. Four tiles follow: Balance, Safe to spend, Payments to verify and Open tasks. Balance is the ledger balance, with the amount used and the amount left of the approved budgets. Safe to spend is the safe spending limit of the latest forecast after the approved and pending budgets, with the risk shown as a label; it is the same figure that the Admin sees when proposing a budget, so the two screens never disagree. Payments to verify counts the merchandise payments that wait for the Admin, and Open tasks counts the organization's unfinished tasks and says how many are overdue. Below the tiles, Your submissions lists what the Admin has sent for approval and is still in review or has been returned to be fixed, and Upcoming events lists the next scheduled events. When the organization has no forecast yet, the Safe to spend tile says so and says that generating one shows the risk.

**Screen 10, Department Head Dashboard (replaces the description on pages 252 to 253).** This screen is the landing page of the Department Head and of the dean's office staff, who see the same college view. It shows what waits on the Department Head first. Four tiles give Waiting on you (the approval requests and organization applications of the college, with how long the oldest has waited), Organizations to check (organizations of the college with an overdue report, a returned item, no administrator or an inactive account), Events this week, and Spent of approved budget (the total spent against the approved budgets of the college, read only). Below the tiles, Waiting on you lists the oldest requests first and opens the approvals page, and Your organizations lists the college's organizations with the money each has spent of its approved budget and a badge for each problem. The process tracker of setting up the college stays above the tiles until the setup is done.

**Screen 11, Officer Dashboard (replaces the description on pages 255 to 256).** This screen is the landing page of an SBO Officer. It shows only the work and the areas that the Admin has opened to the officer's position. Every officer sees Your open tasks, with the number overdue, and Upcoming events for the events the officer is named on or holds a task for. An officer whose position has access to finance also sees Payments to verify and Balance, so the officer who handles money sees the figures that matter for that work and an officer who does not handle money does not see them. Below the tiles, Your tasks lists the tasks that are overdue or due in the next three days, each with an Overdue or Due soon label, and Upcoming events lists the officer's next events. When nothing is due, the lists say so in a line instead of showing an empty table.

**Screen 12, Student Dashboard (replaces the description on pages 257 to 258).** This screen is the landing page of a student. It shows Fees owed and Fees paid from the student's statement of account, an Election card that names the open election, says when voting closes and offers Cast vote while the student is able to vote, Your orders for merchandise orders, and From your organization, which lists the next events and the latest announcements with links to the activity calendar and to all announcements. Each block that cannot be loaded shows its own message and a retry button.

### 2.3 Sentence for the use case "View Role-Based Dashboard" (page 101)

Add after the Brief Description: "Each dashboard opens with the figures and the waiting work that belong to the role, so that the SAO sees review queues, the Department Head sees approvals, the Admin and finance officers see money, the other officers see their own tasks and events, and the student sees fees, voting and orders."

### 2.4 Paste-ready paragraph for Chapter IV (Objective 3, after the key-features discussion on page 673)

After the final defense of 29 November 2026, the dashboard of each role was redesigned in response to the panel's request that each user's dashboard show the important information. The redesign followed one rule: each role opens on the figures and the waiting work that the role acts on first. The SAO sees the review queues of the agency and the standing of the organizations; the Department Head sees the requests that wait for a decision and how each organization of the college stands; the Admin sees the ledger balance, the safe amount to spend and the payments to verify; an officer sees personal tasks and events, with the finance figures added only for a position that handles finance; and a student sees fees, the open election, orders and organization news. The revised dashboards were opened for each of these roles on the deployed system on 1 December 2026 at a desktop width and a phone width, and the page loaded without errors and without sideways scrolling. This is a check that the screens work. The study did not measure whether officers find what they need faster on the new dashboards, and no before-and-after comparison was made, so the redesign is reported as a change made in answer to the panel and not as an improvement in measured performance.

[NOTE FOR THE GROUP: the sentence on 1 December 2026 rests on the live walk recorded in task row T-004 (SAO, Department Head, Admin, finance officer, non-finance officer and student at 1440 and 390 pixels, no console errors). The dean's office staff view was covered by an automated end-to-end test only, because no office staff account exists on the live system. If the group wants a usefulness claim, it needs a measure, for example the time five officers take to find "what do I need to do today" on the old and the new screen. [EVIDENCE NEEDED]]

### 2.5 Figures for subsection A

Figures 76 to 80 keep their numbers and titles; only the images change.

| Figure | Caption | File |
|---|---|---|
| Figure 76 | Figure 76: SAO Dashboard | `T-028-screens/01-dashboard-sao.png` |
| Figure 77 | Figure 77: Admin Dashboard | `T-028-screens/03-dashboard-admin.png` |
| Figure 78 | Figure 78: Department Head Dashboard | `T-028-screens/02-dashboard-department-head.png` |
| Figure 79 | Figure 79: Officer Dashboard | `T-028-screens/04-dashboard-officer-finance.png` |
| Figure 80 | Figure 80: Student Dashboard | `T-028-screens/06-dashboard-student.png` |
| Figure 857 (suggested) | Figure 857: Officer Dashboard of an officer whose position has no finance access | `T-028-screens/05-dashboard-officer-no-finance.png` |

![Figure 76: SAO Dashboard](T-028-screens/01-dashboard-sao.png)
![Figure 77: Admin Dashboard](T-028-screens/03-dashboard-admin.png)
![Figure 78: Department Head Dashboard](T-028-screens/02-dashboard-department-head.png)
![Figure 79: Officer Dashboard](T-028-screens/04-dashboard-officer-finance.png)
![Figure 80: Student Dashboard](T-028-screens/06-dashboard-student.png)
![Figure 857: Officer Dashboard of an officer whose position has no finance access](T-028-screens/05-dashboard-officer-no-finance.png)

The screens show the seeded demonstration accounts of a local copy of the build (section 6). The Admin and officer balances include demonstration ledger entries.

## 3. Subsection B: budget allocation on the proposal

### 3.1 Where it goes

- Chapter III, AI System Architecture, financial forecasting paragraph, pages 86 to 87: replace the sentence that begins "The Admin then requests a budget risk advisory" with the text in 3.2.
- Chapter III, Storyboard, Finance Module, Screen 34 "Budget Allocation" (page 305, Figure 102, Logic on pages 306 to 307): replace the Description with 3.3 and add the new Logic steps and the new figures in 3.6. The existing Logic steps 4 and 5 (Get advice on an approved budget) stay, because that action still exists for approved budgets.
- Chapter III, use case "Generate Financial Forecasts and Budget Advice" (pages 192 to 194): the steps describe advice only after approval. T-003 owns the use cases; the seam is a new step before step 4 in 3.4.
- Chapter IV, "Top/Key Features of the Proposed System", after the paragraph on role dashboards: paragraph in 3.5.

### 3.2 Replacement sentence for AI System Architecture (pages 86 to 87)

Replace "The Admin then requests a budget risk advisory, in which a deterministic budget advisory rule set combines the forecast, the remaining balance of the budget after its recorded spending, and the budget's warning threshold into a safe spending limit, a recommended allocation, a reserve, and a risk level (low, medium, or high)." with:

The same deterministic budget advisory rule set is applied at two moments. When the Admin prepares a new budget, the rule set combines the latest forecast, the money in the ledger that is not already released to approved budgets, and the amounts already waiting for approval into a recommended allocation, a safe spending limit, a reserve, and a risk level (low, medium, or high), and the Propose budget form shows them before the budget is submitted. The safe spending limit is 80 percent of the funds expected to be available after the forecast income and expense and the pending budgets are counted, and zero when that amount is negative. The recommended allocation is the safe spending limit, but never more than the money that is free now, and the reserve is the free money that is not recommended for allocation. After a budget is approved, the Admin can still request the same advice for that budget from the remaining balance of the budget and its warning threshold.

### 3.3 Replacement Description for Screen 34, Budget Allocation (page 305)

This screen allows the Admin to propose and track the organization's budgets, each sent to the Department Head for approval; SBO Officers and the Department Head see the screen read-only. It shows the ledger balance and the budgets of each event and the general budgets, each with its allocated and remaining amounts and an approval badge such as Pending. Propose budget opens a form for the title, the allocated amount, the warning threshold and an optional linked event. Beside the amount, a Recommended allocation panel shows the recommended allocation, the safe spending limit and the reserve, a risk label, and the forecast month they come from. If the amount typed is higher than the recommendation, the panel says by how much, and Use recommended amount fills the field with the recommended figure. The recommendation is advice: the Admin may propose a higher amount, and the Department Head sees the difference. If the organization has no forecast yet, the panel says so and offers a button to open the forecast page. An officer whose position does not handle finance sees the page with the note "View only: your position cannot handle finance" and cannot propose a budget.

New Logic steps for Screen 34 (insert before the existing step 4):

1. Choosing Propose budget opens the form and, after a short pause while the Admin types, the screen asks the server what the advisory rules recommend for the amount and the linked event.
2. The panel shows the recommended allocation, the safe spending limit, the reserve and the risk. When there is no forecast, it shows "No forecast yet" and the Open Forecasting button.
3. When the amount is above the recommendation, the panel shows how far above; when the recommendation is zero, Use recommended amount is switched off.
4. Submit for approval saves the budget together with the recommendation that applied at that moment, so that the Department Head later sees what was proposed, what was recommended and the difference, even if the ledger changes afterward.

### 3.4 Step for the use case "Generate Financial Forecasts and Budget Advice" (T-003 seam)

Add before step 4: "4. The Admin proposes a budget. 4.1 Calculates the recommended allocation, the safe spending limit, the reserve and the risk from the current forecast, the free money in the ledger and the budgets already waiting for approval, and shows them beside the amount. 4.2 Shows how far the amount is above the recommendation, if it is. 4.3 Saves the recommendation with the proposed budget when the Admin submits it." Renumber the later steps. Add to the Post-condition: "A proposed budget carries the recommendation that applied when it was proposed."

### 3.5 Paste-ready paragraph for Chapter IV (Objective 3)

The panel also asked that the system implement budget allocation. The budget form of the Admin now shows, before a budget is proposed, a recommended allocation, a safe spending limit and a reserve, calculated by the budget advisory rules from the latest forecast, the money in the ledger that is not yet released to approved budgets, and the budgets that already wait for approval. The recommendation is saved with the proposal, and the Department Head who reviews the budget sees the amount proposed, the amount that was recommended at the time and the difference. The Admin's Safe to spend tile on the dashboard uses the same calculation, so the two screens give the same figure. The recommendation is advice and not a limit: the Admin can propose a higher amount, and the Department Head decides. Its quality depends on the ledger and the forecast behind it. An organization with no forecast sees no recommendation, and an organization whose approved budgets already exceed the money in its ledger sees a recommendation of zero. The calculation was checked with automated tests, and the form and the approval screen were opened on the deployed system on 1 December 2026. The study did not test whether Admins who see the recommendation propose amounts closer to what their organization can afford, so no effect on spending decisions is claimed.

[NOTE FOR THE GROUP: on the live system on 1 December 2026 every organization's recommendation was zero, because the approved budgets already released were larger than the money in the ledger (task row T-005). The positive figures in the screenshots below come from a local copy of the build with demonstration ledger entries, not from the live system. The "Use recommended amount" button was proven on the live system only with a mocked positive recommendation.]

### 3.6 Figures for subsection B

| Figure | Caption | File |
|---|---|---|
| Figure 858 (suggested) | Figure 858: Propose budget form showing the recommended allocation, safe spending limit and reserve, with an amount above the recommendation (demonstration data) | `T-028-screens/07-budget-proposal-allocation.png` |
| Figure 859 (suggested) | Figure 859: Propose budget form of an organization that has no forecast yet | `T-028-screens/11-proposal-no-forecast.png` |
| Figure 860 (suggested) | Figure 860: Department Head approval drawer showing the amount proposed, the amount recommended at proposal and the difference (demonstration data) | `T-028-screens/08-approver-allocation-snapshot.png` |

![Figure 858](T-028-screens/07-budget-proposal-allocation.png)
![Figure 859](T-028-screens/11-proposal-no-forecast.png)
![Figure 860](T-028-screens/08-approver-allocation-snapshot.png)

The existing Figure 102 (page 305) shows the Budget Allocation list without the form; keep it, or replace it with a fresh capture of the list.

## 4. Subsection C: predicted versus actual forecasting

### 4.1 Where it goes

- Chapter III, Storyboard, Finance Module, Screen 35 "Financial Insights" (page 307, Figure 103 on page 308): append the paragraph in 4.2 to the Description and the Logic steps in 4.3.
- Chapter III, AI System Architecture, page 87, end of the financial forecasting paragraph: add the sentence in 4.4.
- Chapter IV, "Mechanism or Techniques of the Proposed System" (Objective 2 results), subsection "Engineering verification: forecast hold-out benchmark" (T-011 section 4.2): add 4.5 after Table 118 and its interpretation.

### 4.2 Addition to the Description of Screen 35 (page 307)

Below the forecast cards, a section called How close the forecast comes sets the forecast against what actually happened. For every finished month, it shows what a forecast made from the earlier months said for income and for expenses beside what the books show for that month, how far off the forecast was and whether it was too high or too low, and the average miss for income and for expenses. It also states what two plain guesses would have missed by: repeating last month, and taking the average of the earlier months. A chart of the predicted and actual lines accompanies the table on a wide screen. A Department Head sees one such block for each organization of the college, or for the one chosen in the organization filter. When fewer than three finished months can be measured, the section says "Not enough finished months to measure accuracy yet" and shows nothing else.

### 4.3 Logic steps for Screen 35 (append)

1. The page asks the server for the accuracy of the forecast for each organization the user is allowed to read.
2. For each finished month, the server fits the same straight-line trend that the forecast uses to the months up to two months earlier, because a forecast made during one month cannot use that month, and compares the answer with the month's actual income and expenses.
3. A month is measured only when at least two earlier months with entries were available to fit the line. The section shows results when at least three months were measured.
4. The section reports the average miss in pesos, the average miss as a share of the actual figure for months that had an actual amount, and the same measures for the two plain guesses.
5. Nothing is saved or changed by this section; it only reads the ledger.

### 4.4 Sentence for AI System Architecture (page 87)

Add after the sentence on the equivalent PHP fallback: "To show officers how far the forecast can be trusted, the system also replays the forecast on every finished month, using only the months that came before it, and sets each answer beside the month's actual income and expenses."

### 4.5 Paste-ready paragraph for Chapter IV (Objective 2, after Table 118)

The same hold-out that produced Table 118 is built into the system, so that an organization can see for itself how close the forecast comes. On the Forecast page, a section lists every finished month with the income and expenses that a forecast made from the earlier months predicted, the actual income and expenses, and how far off the forecast was. It also reports the average miss and the average miss as a share of the actual figure, and it sets these beside two plain guesses, repeating last month and using the average of the earlier months, so that a reader can see whether the forecast is better than guessing. This answers the panel's request to show the predicted and the actual figures, and the second panel question on how accurate the forecast is. It does not by itself show that the forecast is accurate. A month can be measured only when two earlier months with entries are available to fit the line, and the section reports results only once three months have been measured, which for an organization that records every month needs about six months of ledger. The only organization with entries on the live system had one measurable month on 1 December 2026, so the section showed its empty state, "Not enough finished months to measure accuracy yet", there, and the figures in the screenshot of the filled section come from a local copy with demonstration ledger entries and describe no organization. Until organizations have recorded more months, the forecast is best read as a rough guide, as stated with Table 118.

[NOTE FOR THE GROUP: the accuracy figures printed in Figure 861 (an average miss of 56.94 percent of income and 44.54 percent of expenses over four months) come from the demonstration data and must not be quoted as a result. If the group wants a real result, it needs an organization with at least six months of ledger, or the pooled result of the benchmark, as in Table 118.]

### 4.6 Figures for subsection C

| Figure | Caption | File |
|---|---|---|
| Figure 861 (suggested) | Figure 861: Forecast page, section How close the forecast comes, with predicted and actual income and expenses for each finished month (demonstration data) | `T-028-screens/09-forecast-predicted-vs-actual.png` |
| Figure 862 (suggested) | Figure 862: Forecast page, section How close the forecast comes, before three months can be measured | `T-028-screens/10-forecast-accuracy-empty-state.png` |

![Figure 861](T-028-screens/09-forecast-predicted-vs-actual.png)
![Figure 862](T-028-screens/10-forecast-accuracy-empty-state.png)

Figure 861 leaves out the line chart that sits between the sentences and the table on a wide screen, for the reason in section 7 (two chart defects found while capturing). The sentences and the table are shown exactly as the page renders them. Figure 862 is the state that the live system shows today. The existing Figure 103 (page 308) shows the forecast cards; replace it with a fresh capture if the group wants the whole page.

## 5. Honest limits, to be kept in the paper wherever the features are described

1. The predicted-versus-actual display needs three measured months, which needs about six months of ledger with entries, because a month is predicted only from months up to two months before it and needs two such months. The live system shows its empty state today, and its ledger before the 28 November reset was 12 seed rows and 6 test rows, not an organization's records.
2. The accuracy shown on the screen is the accuracy of a straight-line trend fitted on a few monthly totals. It is not shown to be better than the two plain guesses; the section prints those guesses so that the reader can judge. No accuracy rate is reported for the system until an organization's own ledger is long enough.
3. A recommendation is only as good as the ledger and the forecast behind it. With no forecast there is none, and with released budgets larger than the ledger balance it is zero (as on the live system on 1 December 2026). It is advice that the Admin may exceed.
4. The recommendation and the accuracy are computed by fixed rules and a straight-line fit, not by the language model. The written explanation that sits beside a forecast is drafted by the language model and was unavailable on the local copy (no provider key), which is why the Forecast page of the local copy shows a notice instead of the explanation; the figures are unaffected.
5. The revised dashboards, the allocation panel and the accuracy section were checked as working screens (live walk on 1 December 2026 and automated tests). They have not been tested with users, and no before-and-after measure of time, errors or spending decisions exists. State this in Objective 4 as well.
6. The dean's office staff view of the dashboard was covered by an automated test only.

## 6. How the screenshots were made

- Source: a local copy of commit 0feef3c4 in the worktree `D:/Claude/worktrees/hiusa-shots` (its own dependencies, its own SQLite file, migrated fresh and seeded; the API on port 8110 and the client on port 5190). Production was not touched and nothing was opened on the live system. Both servers were stopped afterwards and the two ports were confirmed free.
- The server settings were passed as process environment variables from `D:/Claude/scratch/hiusa-shots/shotsenv.sh`, not copied from the other worktree's environment file (tool permissions refused access to env files). The copy has no Claude or Groq key and the AI service is off, so every language-model text falls back to the built-in notice; the recommendation, the dashboards and the accuracy section do not depend on a language model.
- Demonstration data added to the local SQLite file only (scripts in `D:/Claude/scratch/hiusa-shots/`): 17 ledger entries for May to October 2026 and one December sponsorship entry of 90,000 pesos for the first organization, marked "Demonstration entry" in their descriptions; tasks and event assignments for two officer accounts so their dashboards are not empty; one forecast generated through the app; one budget proposed through the app (for Figure 860).
- Capture: Playwright at 1440 by 900, one script per group under `D:/Claude/scratch/hiusa-shots/` (`shots.cjs`, `shots3.cjs`, `shots5.cjs`, `shots7.cjs`, helper `lib.cjs`). Every kept image was opened and checked for errors, unintended empty states and cut-off content. To reshoot after a fix, start the two servers with `start.sh` and run the scripts.

## 7. Problems found while capturing (for the orchestrator, not for the paper)

1. The line chart in the accuracy section clips its y-axis labels at 1440 pixels: the labels read like "0,000.00" because the chart keeps 56 pixels for labels that are about 70 pixels wide when formatted as pesos (`TrendChart.jsx`, `PAD.left`).
2. In the same chart the solid "actual" lines stop one month before the last point; the last month shows only dots, and the lines for predicted values are complete. This was still the case 6 seconds after the page loaded, so it is not the draw-in animation. The cause is not confirmed; the draw-in measures each line's length once, and the chart width is pinned after a measurement, which is a candidate.
3. Because of 1 and 2, Figure 861 omits the chart. If the group wants the chart in the paper, fix both and reshoot.
4. The List of Figures page numbers disagree with the body from Figure 89 on (section 1).
5. No Adviser dashboard exists as a separate screen: the seeded Adviser seat is an Admin account, so it opens the Admin dashboard. The paper's Chapter IV mentions advisers as a respondent group; if the group wants an Adviser screen row, it is the Admin screen.
