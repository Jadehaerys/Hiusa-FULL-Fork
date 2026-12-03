| Field | Description |
|---|---|
| Use Case Name | Manage Financial Reports |
| Purpose | To allow the organization to generate, check and submit a financial report for approval, and the Department Head and the SAO to approve or return it. |
| Triggering Actor | Treasurer, Organization Admin, Department Head, SAO |
| Brief Description | The Treasurer or Organization Admin generates a financial report from the ledger and reviews its checks, with an explanation from an AI language model if needed. The Organization Admin submits the report, the Department Head and then the SAO approve it or return it with remarks, and the SAO sets the report deadline. |
| Precondition | The user is logged into the system with an active account, and the ledger has transactions for the period of the report. |
| Post-condition | The report is stored with its checks, and it is approved or returned with remarks and the deadline is saved. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin selects the report type and period, enters the signatories and generates the report. (Generate Financial Report) | 1.1. Compiles the transactions, collections, budgets and forecast of the period into a draft report with its statement.<br>1.2. Saves the draft and runs the report checks, such as missing receipts and an overspent budget (Run Report Checks). |
| 2. The Treasurer or Organization Admin reviews the findings of the checks. (Review Report Checks) | 2.1. Displays each finding, the most urgent first, with the reason of any the Organization Admin set aside. |
| 3. (Optional) The user requests an explanation of the findings. (Explain Checks with AI)<br>(Optional) The user downloads the report. (Download Report PDF) | 3.1. Orders and words the open findings with an AI language model, or shows the list of rules if no model answers.<br>3.2. Generates the saved report as a PDF file. |
| 4. The Organization Admin attaches the supporting documents and submits the report. (Submit Report) | 4.1. Compares the saved transactions with the ledger and refuses the submission if the ledger changed after the report was generated (Verify Ledger Unchanged).<br>4.2. If unchanged, stores the documents, sets the report as pending and sends the approval request to the Department Head. |
| 5. The Department Head or SAO approves the report or returns it with remarks. (Approve or Return Report) | 5.1. Requires remarks for a return.<br>5.2. Records the decision: the Department Head forwards an approved report to the SAO, and the SAO marks it approved.<br>5.3. If returned, sets the report as returned for correction, and notifies the requester of the decision. |
| 6. (For SAO) The SAO sets the financial report due date. (Set Report Deadline) | 6.1. Validates that the date is today or later, then stores it and records it in the audit log. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/FinancialReportController.php:106-253 (generate validates report_type monthly, semester, custom or event, signatories, letterhead; gathers transactions, collections, remittances, forecast, budgets, audit summary). 1.2 FinancialReportController.php:292-320 (report saved with submission_status draft), server/app/Services/Finance/FinancialReportChecks.php:62-79 (forReport runs the rules on the saved report), :34-47 (missing_receipt, budget_overspent and the other codes). Route roles: server/routes/api.php:359 (ADMIN, SBO_OFFICER with finance.writer).
Step 2: 2.1 server/app/Http/Controllers/FinancialReportController.php:411-418 (checks), :498-513 (findings with key, message, ignored reason), FinancialReportChecks.php:15 (SEVERITY_RANK most urgent first at 52 and 58-60), FinancialReportController.php:459-491 (ignoreCheck keeps the reason in the audit log).
Step 3: 3.1 server/app/Http/Controllers/FinancialReportController.php:420-456 (explainChecks orders and words the open findings, "the rules list stands when no model answers"). 3.2 FinancialReportController.php:367-384 (downloadPdf returns application/pdf).
Step 4: 4.1 server/app/Http/Controllers/FinancialReportController.php:552 and server/app/Services/Finance/FinancialReportChecks.php:102-129 (ledgerChangedSinceGenerated), FinancialReportController.php:610-614 ("The ledger changed after this report was generated. Regenerate the report before submitting."). 4.2 FinancialReportController.php:524-536 (supporting documents), :569-590 (status pending_department_head, ApprovalRequest created for the Department Head), route role ADMIN at server/routes/api.php:368.
Step 5: 5.1 server/app/Http/Controllers/ApprovalRequestController.php:213 (remarks required_if rejected). 5.2 ApprovalRequestController.php:522-553 (approveFinancialReport: Department Head approval sets pending_sao and creates the SAO request, SAO approval sets approved). 5.3 ApprovalRequestController.php:703-705 (return sets rejected, resubmittable per FinancialReportController.php:520), :1008-1033 (notifyRequester, "returned" wording at 1012). config at server/config/approvals.php:10 (financial_report routed to DEPARTMENT_HEAD).
Step 6: 6.1 server/app/Http/Controllers/FinancialReportDeadlineController.php:23-60 (deadline_at after_or_equal today, stored, audit row deadline_set or deadline_changed), route role SUPER_ADMIN at server/routes/api.php:364.
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 22 (steps 7, 8 and 9 of that table).
-->
