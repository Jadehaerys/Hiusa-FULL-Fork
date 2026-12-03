# T-028: Manuscript text and figures for the three system changes Panel 1 asked for

Prepared for the research group to edit. Source text: the PAIRFECT manuscript; page numbers are the printed page numbers (the number printed at the head of each page, which agrees with the table of contents); "line" is the line in the text copy of the manuscript. The behaviour described below was read from the client and server code and checked on a local copy of the build that was deployed to production on 3 December 2026, which includes the correction to the forecast accuracy chart (section 6). The screenshots come from the same local copy.

## 1. What the panel asked and where each answer goes

Panel 1 (29 November 2026): "improve the dashboard for each users, reflect the important information", "implement the budget allocation budget", "show the predicted and actual forecasting of budget allocation". The three changes shipped on 1 December 2026 (task rows T-004, T-005 and T-006).

| Change | Chapter III (design) | Chapter IV (results) |
|---|---|---|
| A. Role dashboards | Analysis-Design Phase, Storyboard, "Dashboard and Ask AI Module", Screens 8 to 12 (SAO, Admin, Department Head, Officer, Student), Figures 76 to 80, printed pages 247 to 258 | "Top/Key Features of the Proposed System", discussion on pages 671 to 673 (the Objective 3 results in the T-011 outline, section 5), after the officer and student paragraphs |
| B. Budget allocation on the proposal | Analysis-Design Phase, AI System Architecture, financial forecasting paragraph, pages 86 to 87; Storyboard, Finance Module, Screen 34 "Budget Allocation", Figure 102, pages 305 to 307; the use case Figure 26: System Use Case Model - Manage Budgets, step 1.1 (the same edit is held by T-003, see 3.4) | Same Objective 3 discussion, after the paragraph on role dashboards |
| C. Predicted versus actual forecasting | Storyboard, Finance Module, Screen 35 "Financial Insights", Figure 103, pages 307 to 308; AI System Architecture, page 87 | "Mechanism or Techniques of the Proposed System" (Objective 2 results), in the new engineering-verification subsection on the forecast hold-out benchmark (T-011 section 4.2, Table 118), as the paragraph that follows the table |

Why the split. A dashboard and a budget form are features that were defined and developed (Objective 3). The forecast and its accuracy are a mechanism (Objective 2), and the on-screen display uses the same rolling hold-out as the benchmark in Table 118, so it sits beside that table. The dashboard figures are in Chapter III because the paper already shows one figure per role dashboard there (Figures 76 to 80); those figures show the earlier screens and should be replaced.

Page numbers for Figures 102 and 103: the List of Figures prints 330 and 334, but the page numbers inside the body of the text copy give 305 and 308, and the List of Figures disagrees with the body from Figure 89 on (for example Figure 100 is on page 302 in the body and 322 in the List of Figures). The body numbers are used here. [NOTE FOR THE GROUP: regenerate the List of Figures after the figures are replaced, and check the page numbers against the PDF.]

## 2. Subsection A: improved dashboard for each user role

### 2.1 Where it goes

- Chapter III, Storyboard (page 233 on), Module "Dashboard and Ask AI Module". Replace the Description paragraph of Screens 8 to 12 with the five paragraphs below, replace the images of Figures 76 to 80 (pages 247, 250, 253, 255 and 257), and rebuild the ITEMS tables and Logic lists that follow each figure from the new screens (they list the old tiles, for example "Registered, Active and Inactive" for the SAO and "Organization indicators" for the Admin).
- Chapter III, use case Figure 21: System Use Case Model - Login Account: add one sentence at the end of the Brief Description, text in 2.3. T-003 holds the same edit in its use case descriptions.
- Chapter IV, "Top/Key Features of the Proposed System", discussion on pages 671 to 673: add the paragraph in 2.4.

### 2.2 Paste-ready text for Screens 8 to 12 (replaces each Description)

**Screen 8, SAO Dashboard (replaces the description on page 247).** This screen is the landing page of the SAO, the office that reviews all student organizations of the university. It shows four counts of organizations by standing: Active, Pending review, Returned and Archived, and each count opens the list of organizations in that standing. Under the counts, a list called Needs your action lists each review queue that has work waiting (for example organization applications, registrations, compliance submissions, financial reports, event files, budgets, venue bookings, urgent grievances and clearances), with its count, and each row opens the queue where that work is decided; when nothing waits, the list says that no reviews are waiting. A second list, Where things stand, shows the active semester, whether an election is open or upcoming, the number of colleges, and the number of organizations whose financial report is past the deadline. A short process tracker above the counts leads the SAO through setting up the system and reads "Setup complete" once every step is done. If one part cannot be loaded, only that part is replaced by a message and a button to try again.

**Screen 9, Admin Dashboard (replaces the description on pages 249 to 250).** This screen is the landing page of the organization's Admin. It opens with the process tracker of setting up the organization and the next step. Four tiles follow: Balance, Safe to spend, Payments to verify and Open tasks. Balance is the ledger balance, with the amount used and the amount left of the approved budgets. Safe to spend is the safe spending limit of the latest forecast after the approved and pending budgets, with the risk shown as a label; it is the same figure that the Admin sees when proposing a budget, so the two screens never disagree. Payments to verify counts the merchandise payments that wait for the Admin, and Open tasks counts the organization's unfinished tasks and says how many are overdue. Below the tiles, Your submissions lists what the Admin has sent for approval and is still in review or has been returned to be fixed, and Upcoming events lists the next scheduled events. When the organization has no forecast yet, the Safe to spend tile says so and says that generating one shows the risk.

**Screen 10, Department Head Dashboard (replaces the description on pages 252 to 253).** This screen is the landing page of the Department Head and of the dean's office staff, who see the same college view. It shows what waits on the Department Head first. Four tiles give Waiting on you (the approval requests and organization applications of the college, with how long the oldest has waited), Organizations to check (organizations of the college with an overdue report, a returned item, no administrator or an inactive account), Events this week, and Spent of approved budget (the total spent against the approved budgets of the college, read only). Below the tiles, Waiting on you lists the oldest requests first and opens the approvals page, and Your organizations lists the college's organizations with the money each has spent of its approved budget and a badge for each problem. The process tracker of setting up the college stays above the tiles until the setup is done.

**Screen 11, Officer Dashboard (replaces the description on pages 255 to 256).** This screen is the landing page of an SBO Officer. It shows only the work and the areas that the Admin has opened to the officer's position. Every officer sees Your open tasks, with the number overdue, and Upcoming events for the events the officer is named on or holds a task for. An officer whose position has access to finance also sees Payments to verify and Balance, so the officer who handles money sees the figures that matter for that work and an officer who does not handle money does not see them. Below the tiles, Your tasks lists the tasks that are overdue or due in the next three days, each with an Overdue or Due soon label, and Upcoming events lists the officer's next events. When nothing is due, the lists say so in a line instead of showing an empty table.

**Screen 12, Student Dashboard (replaces the description on pages 257 to 258).** This screen is the landing page of a student. It shows Fees owed and Fees paid from the student's statement of account, an Election card that names the open election, says when voting closes and offers Cast vote while the student is able to vote, Your orders for merchandise orders, and From your organization, which lists the next events and the latest announcements with links to the activity calendar and to all announcements. Each block that cannot be loaded shows its own message and a retry button.

### 2.3 Sentence for the Brief Description of Figure 21: System Use Case Model - Login Account

Add at the end of the Brief Description: "Each dashboard opens with the figures and the waiting work that belong to the role, so that the SAO sees review queues, the Department Head sees approvals, the Admin and finance officers see money, the other officers see their own tasks and events, and the student sees fees, voting and orders."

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

The screens show the seeded demonstration accounts of a local copy of the build deployed to production on 3 December 2026 (section 6). The Admin and officer balances include demonstration ledger entries.

## 3. Subsection B: budget allocation on the proposal

### 3.1 Where it goes

- Chapter III, AI System Architecture, financial forecasting paragraph, pages 86 to 87: replace the sentence that begins "The Admin then requests a budget risk advisory" with the text in 3.2.
- Chapter III, Storyboard, Finance Module, Screen 34 "Budget Allocation" (page 305, Figure 102, Logic on pages 306 to 307): replace the Description with 3.3 and add the new Logic steps and the new figures in 3.6. The existing Logic steps 4 and 5 (Get advice on an approved budget) stay, because that action still exists for approved budgets.
- Chapter III, use case Figure 26: System Use Case Model - Manage Budgets, which covers the old use case "Generate Financial Forecasts and Budget Advice": step 1 shows the recommended allocation before a budget is created. The edit is to step 1.1, text in 3.4. T-003 holds the same edit in Figure 26's description, step 1.1.
- Chapter IV, "Top/Key Features of the Proposed System", after the paragraph on role dashboards: paragraph in 3.5.

### 3.2 Replacement sentence for AI System Architecture (pages 86 to 87)

Replace "The Admin then requests a budget risk advisory, in which a deterministic budget advisory rule set combines the forecast, the remaining balance of the budget after its recorded spending, and the budget's warning threshold into a safe spending limit, a recommended allocation, a reserve, and a risk level (low, medium, or high)." with:

The same deterministic budget advisory rule set is applied at two moments. When the Admin prepares a new budget, the rule set combines the latest forecast, the money in the ledger that is not already released to approved budgets, and the amounts already waiting for approval into a recommended allocation, a safe spending limit, a reserve, and a risk level (low, medium, or high), and the Propose budget form shows them before the budget is submitted. The safe spending limit is 80 percent of the funds expected to be available after the forecast income and expense and the pending budgets are counted, and zero when that amount is negative. The recommended allocation is the safe spending limit, but never more than the money that is free now, and the reserve is the free money that is not recommended for allocation. After a budget is approved, the Admin can still request the same advice for that budget from the remaining balance of the budget and its warning threshold.

### 3.3 Replacement Description for Screen 34, Budget Allocation (page 305)

This screen allows the Admin to propose and track the organization's budgets, each sent to the Department Head for approval. An SBO Officer whose position handles finance can also propose a budget, sees the same recommended allocation, and saves it as a draft that the Admin submits for approval. The Department Head sees the budgets of the college's organizations, with an organization filter, and decides on them in the approvals page; the Department Head does not propose budgets. It shows the ledger balance and the budgets of each event and the general budgets, each with its allocated and remaining amounts and an approval badge such as Pending. Propose budget opens a form for the title, the allocated amount, the warning threshold and an optional linked event. Beside the amount, a Recommended allocation panel shows the recommended allocation, the safe spending limit and the reserve, a risk label, and the forecast month they come from. If the amount typed is higher than the recommendation, the panel says by how much, and Use recommended amount fills the field with the recommended figure. The recommendation is advice: the Admin may propose a higher amount, and the Department Head sees the difference. If the organization has no forecast yet, the panel says so and offers a button to open the forecast page. An officer whose position does not handle finance sees the page with the note "View only: your position cannot handle finance" and cannot propose a budget.

New Logic steps for Screen 34 (insert before the existing step 4):

1. Choosing Propose budget opens the form and, after a short pause while the Admin types, the screen asks the server what the advisory rules recommend for the amount and the linked event.
2. The panel shows the recommended allocation, the safe spending limit, the reserve and the risk. When there is no forecast, it shows "No forecast yet" and the Open Forecasting button.
3. When the amount is above the recommendation, the panel shows how far above; when the recommendation is zero, Use recommended amount is switched off.
4. Submit for approval saves the budget together with the recommendation that applied at that moment, so that the Department Head later sees what was proposed, what was recommended and the difference, even if the ledger changes afterward.

### 3.4 Step 1.1 of Figure 26: System Use Case Model - Manage Budgets (T-003 holds the same edit)

Step 1 of the Manage Budgets description already reads "The Treasurer or Organization Admin enters the budget title, allocated amount, warning threshold and, optionally, the event, and reviews the recommended allocation before saving the budget. (Create Budget)". Replace step 1.1, "Displays the recommended allocation for the entered amount without saving anything. (Preview Budget Allocation)", with: "1.1. Displays the recommended allocation, the safe spending limit and the reserve, calculated from the current forecast, the free money in the ledger and the budgets already waiting for approval, and shows how far the amount is above the recommendation, if it is. (Preview Budget Allocation)" Step 1.2 and the numbering of the later steps do not change. T-003 (Figure 26's description, step 1.1) holds the same edit, so the Part 6 text and the T-003 use case description read alike.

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
| Figure 861 (suggested) | Figure 861: Forecast page, section How close the forecast comes, with the line chart and table of predicted and actual income and expenses for each finished month (demonstration data) | `T-028-screens/09-forecast-predicted-vs-actual.png` |
| Figure 862 (suggested) | Figure 862: Forecast page, section How close the forecast comes, before three months can be measured | `T-028-screens/10-forecast-accuracy-empty-state.png` |

![Figure 861](T-028-screens/09-forecast-predicted-vs-actual.png)
![Figure 862](T-028-screens/10-forecast-accuracy-empty-state.png)

Figure 861 shows the section as the page renders it on a wide screen: the sentences, the line chart of predicted and actual income and expenses by month, and the table. All amounts come from demonstration data. Figure 862 is the state that the live system shows today. The existing Figure 103 (page 308) shows the forecast cards; replace it with a fresh capture if the group wants the whole page.

## 5. Honest limits, to be kept in the paper wherever the features are described

1. The predicted-versus-actual display needs three measured months, which needs about six months of ledger with entries, because a month is predicted only from months up to two months before it and needs two such months. The live system shows its empty state today, and its ledger before the 28 November reset was 12 seed rows and 6 test rows, not an organization's records.
2. The accuracy shown on the screen is the accuracy of a straight-line trend fitted on a few monthly totals. It is not shown to be better than the two plain guesses; the section prints those guesses so that the reader can judge. No accuracy rate is reported for the system until an organization's own ledger is long enough.
3. A recommendation is only as good as the ledger and the forecast behind it. With no forecast there is none, and with released budgets larger than the ledger balance it is zero (as on the live system on 1 December 2026). It is advice that the Admin may exceed.
4. The recommendation and the accuracy are computed by fixed rules and a straight-line fit, not by the language model. The written explanation that sits beside a forecast is drafted by the language model and was unavailable on the local copy (no provider key), which is why the Forecast page of the local copy shows a notice instead of the explanation; the figures are unaffected.
5. The revised dashboards, the allocation panel and the accuracy section were checked as working screens (live walk on 1 December 2026 and automated tests). They have not been tested with users, and no before-and-after measure of time, errors or spending decisions exists. State this in Objective 4 as well.
6. The dean's office staff view of the dashboard was covered by an automated test only.

## 6. How the screenshots were made

[NOTE FOR THE GROUP: The screenshots and checks come from a local copy of the build deployed to production on 3 December 2026, which includes the correction to the forecast accuracy chart, with seeded accounts. Figures marked demonstration data use labelled demonstration ledger entries; production shows the empty state until three finished months exist. For the record, that build is main at commit 024b7e45, whose application code equals the local build the screenshots were taken from.]
