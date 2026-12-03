| Field | Description |
|---|---|
| Use Case Name | Manage Budgets |
| Purpose | To enable the Treasurer and Organization Admin to propose and monitor budgets, and Department Heads to approve or return them. |
| Triggering Actor | Treasurer, Organization Admin, Department Head |
| Brief Description | The Treasurer and Organization Admin create a budget after previewing the recommended allocation, and the Department Head approves it or returns it. For an approved budget they request advice, forecast income and expenses and view forecast accuracy. |
| Precondition | The user is logged into the system with finance access. |
| Post-condition | Budgets are decided, and the advice and forecasts are stored. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin enters the budget title, allocated amount, warning threshold and, optionally, the event, and reviews the recommended allocation before saving the budget. | 1.1. Displays the recommended allocation, the safe spending limit and the reserve, calculated from the current forecast, the free money in the ledger and the budgets already waiting for approval, and shows how far the amount is above the recommendation, if it is.<br>1.2. Validates the budget and stores it as a draft when the Treasurer creates it, or sends it for approval when the Organization Admin creates it. |
| 2. The Organization Admin submits a draft or returned budget for approval.<br>(For Department Head) The Department Head approves the budget or returns it with remarks. | 2.1. Refuses a budget that is not a draft or returned.<br>2.2. Sets the budget as pending and requests the approval of the Department Head.<br>2.3. Requires remarks for a return, sets the budget as approved or returned and notifies the requester. |
| 3. The Treasurer or Organization Admin requests advice for an approved budget. | 3.1. Calculates the safe spending limit, recommended allocation and overspending risk from the balance and the forecast.<br>3.2. Words the advice with an AI language model, or keeps the rule-based text. |
| 4. The Treasurer or Organization Admin requests a forecast of income and expenses. | 4.1. Projects next month's income, expenses and balance from the last 12 months.<br>4.2. Stores the forecast with its safe spending limit and risk. |
| 5. (Optional) The user opens the forecast accuracy page. | 5.1. Displays each saved forecast beside what actually happened. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps for budget preview, submission, approval, advice and forecast of old L2-2 (D:/Claude/scratch/hiusa-t027/L2-2.detailed.md, old steps 12 to 16). Detail dropped as developer level: amount limits, the forecast API fallbacks, stored model details, audit rows. Step 1.1 is the text of docs/revisions/T-028-system-revisions.md section 3.4, verbatim.
Precondition: server/routes/api.php:310-316 (budget routes: roles ADMIN, SBO_OFFICER with finance.writer for writes, DEPARTMENT_HEAD for reading), :350-352 (forecast routes).
Step 1: 1.1 server/app/Http/Controllers/BudgetController.php:68-80 (allocation preview, nothing saved). 1.2 :84-90 (validation of title, allocated amount, warning threshold, event, semester), :96 (draft for an SBO Officer), :100-109 (allocation advice stored, status draft or submitted), :111-119 (an approval request is created at once when the budget is not a draft), :533-536 (pending_department_head).
Step 2: 2.1 server/app/Http/Controllers/BudgetController.php:227-228 (only a draft or returned budget, message "Only a draft or a returned budget can be submitted."). 2.2 :232-247 (allocation advice refreshed, approval request created for the role in config/approvals.php or restarted at the Department Head), server/routes/api.php:314 (role ADMIN), server/config/approvals.php:6 (budget routed to DEPARTMENT_HEAD). 2.3 server/app/Http/Controllers/ApprovalRequestController.php:211-214 (remarks required when rejected), :267-285 (decision stored, approval or rejection applied, requester notified), :485-520 (approveBudget sets submission_status approved when budget_final is null, server/config/approvals.php:17), :700-702 (rejection returns the budget).
Step 3: 3.1 server/app/Http/Controllers/BudgetController.php:313-315 (advice only once approved), :317-319 (current forecast or balance alone), :335-340 (advice from the advice service, rule based fallback), :375-381 (limit, allocation and risk stored); rules server/app/Services/BudgetAdviceRules.php:25-64 (available amount, safe limit at 0.8 of it, recommended allocation, risk). 3.2 BudgetController.php:355-373 (wording generated inside the advice request; dropped when a figure changes, rule text stands).
Step 4: 4.1 server/app/Http/Controllers/FinancialForecastController.php:81-95 (12 months by default, next month as the target, current month left out), :97 and :105 (the current unfinished month is left out of the trend); server/app/Services/Finance/ForecastModel.php:93-107 (ordinary least squares trend for income and expense). 4.2 FinancialForecastController.php:133-141 (advice and summary), :163-199 (forecast stored with the safe spending limit and risk).
Step 5: 5.1 server/app/Http/Controllers/FinancialForecastController.php:46-63 (accuracy: saved forecasts against the actual months and a backtest per readable organization), server/routes/api.php:351 (roles ADMIN, SBO_OFFICER, DEPARTMENT_HEAD).
Oval mapping (oval -> step):
Create Budget -> step 1.2
Preview Budget Allocation -> step 1.1
Submit Budget -> step 2.1
Request Department Head Approval -> step 2.2
Approve or Return Budget -> step 2.3
Get Budget Advice -> step 3.1
Calculate Safe Spending Limit -> step 3.1
Explain Advice with AI -> step 3.2
Forecast Income and Expenses -> step 4.1
Compute Forecast -> step 4.1
View Forecast Accuracy -> step 5.1
-->
