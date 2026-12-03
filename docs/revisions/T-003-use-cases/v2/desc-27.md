| Field | Description |
|---|---|
| Use Case Name | Manage Financial Reports |
| Purpose | To allow the organization to generate, check and submit a financial report, and the Department Head and SAO to approve it. |
| Triggering Actor | Treasurer, Organization Admin, Department Head, SAO |
| Brief Description | The Treasurer or Organization Admin generates a financial report from the ledger and reviews its checks. The Organization Admin submits it, the Department Head and then the SAO approve or return it, and the SAO sets the deadline. |
| Precondition | The user is logged into the system and the ledger has transactions. |
| Post-condition | The report is stored and is approved or returned. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin selects the report type and period and generates the report. | 1.1. Compiles the transactions, collections, budgets and forecast of the period.<br>1.2. Saves the draft and runs the report checks, such as missing receipts. |
| 2. The Treasurer or Organization Admin reviews the findings and, optionally, requests an explanation or downloads the report. | 2.1. Displays each finding, the most urgent first.<br>2.2. Words the findings with an AI language model, or shows the rules list.<br>2.3. Generates the report as a PDF file. |
| 3. The Organization Admin attaches the supporting documents and submits the report. | 3.1. Refuses the submission if the ledger changed after the report was generated.<br>3.2. Stores the documents, sets the report as pending and requests the approval of the Department Head. |
| 4. The Department Head or SAO approves the report or returns it with remarks. | 4.1. Requires remarks for a return.<br>4.2. Records the decision: the Department Head forwards an approved report to the SAO, and the SAO marks it approved.<br>4.3. If returned, sets the report as returned and notifies the requester. |
| 5. (For SAO) The SAO sets the report due date. | 5.1. Validates that the date is today or later and stores it. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/FinancialReportController.php:106-253 (generate validates report_type monthly, semester, custom or event, signatories, letterhead; gathers transactions, collections, remittances, forecast, budgets, audit summary). 1.2 FinancialReportController.php:292-320 (report saved with submission_status draft), server/app/Services/Finance/FinancialReportChecks.php:62-79 (forReport runs the rules on the saved report), :34-47 (missing_receipt, budget_overspent and the other codes). Route roles: server/routes/api.php:359 (ADMIN, SBO_OFFICER with finance.writer).
Step 2: 2.1 server/app/Http/Controllers/FinancialReportController.php:411-418 (checks), :498-513 (findings with key, message, ignored reason), FinancialReportChecks.php:15 (SEVERITY_RANK most urgent first at 52 and 58-60), FinancialReportController.php:459-491 (ignoreCheck keeps the reason in the audit log). 2.2 FinancialReportController.php:420-456 (explainChecks orders and words the open findings, "the rules list stands when no model answers"). 2.3 FinancialReportController.php:367-384 (downloadPdf returns application/pdf).
Step 3: 3.1 server/app/Http/Controllers/FinancialReportController.php:552 and server/app/Services/Finance/FinancialReportChecks.php:102-129 (ledgerChangedSinceGenerated), FinancialReportController.php:610-614 ("The ledger changed after this report was generated. Regenerate the report before submitting."). 3.2 FinancialReportController.php:524-536 (supporting documents), :569-590 (status pending_department_head, ApprovalRequest created for the Department Head), route role ADMIN at server/routes/api.php:368.
Step 4: 4.1 server/app/Http/Controllers/ApprovalRequestController.php:213 (remarks required_if rejected). 4.2 ApprovalRequestController.php:522-553 (approveFinancialReport: Department Head approval sets pending_sao and creates the SAO request, SAO approval sets approved). 4.3 ApprovalRequestController.php:703-705 (return sets rejected, resubmittable per FinancialReportController.php:520), :1008-1033 (notifyRequester, "returned" wording at 1012). config at server/config/approvals.php:10 (financial_report routed to DEPARTMENT_HEAD).
Step 5: 5.1 server/app/Http/Controllers/FinancialReportDeadlineController.php:23-60 (deadline_at after_or_equal today, stored, audit row deadline_set or deadline_changed), route role SUPER_ADMIN at server/routes/api.php:364.
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 22 (steps 7, 8 and 9 of that table).
Oval mapping (oval -> step):
Generate Financial Report -> step 1.1
Run Report Checks -> step 1.2
Review Report Checks -> step 2.1
Explain Checks with AI -> step 2.2
Download Report PDF -> step 2.3
Submit Report -> step 3.2
Verify Ledger Unchanged -> step 3.1
Approve or Return Report -> step 4.2
Set Report Deadline -> step 5.1
-->
