| Field | Description |
|---|---|
| Use Case Name | Manage Approval Requests |
| Purpose | To allow the organization to submit and track approval requests and the reviewers to decide them. |
| Triggering Actor | Organization Admin, Department Head, SAO |
| Brief Description | The Organization Admin submits a record for approval and tracks it. The Department Head, SAO or Organization Admin approves it or returns it with remarks. The audit trail can be exported. |
| Precondition | The user is logged into the system with an active account. |
| Post-condition | The request is decided and its requester is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin submits an event, a budget, an election or a financial report for approval and tracks its status. | 1.1. Saves the record and creates a pending approval request.<br>1.2. Displays the requests with their status and remarks. |
| 2. The Department Head, SAO or Organization Admin opens the pending requests of their role and reviews one. | 2.1. Displays the pending requests with their record details.<br>2.2. If the request was already reviewed or was filed by the reviewer, displays an error message. |
| 3. (Optional) The reviewer requests a draft of the review note and marks the files of an event request as accepted. | 3.1. Drafts the remarks from the facts of the request, or from a template.<br>3.2. Saves each mark as it is made. |
| 4. The reviewer approves the request or returns it with remarks. | 4.1. If the request is returned without remarks, requires remarks.<br>4.2. Saves the decision, applies it to the record and notifies the requester. |
| 5. (For Organization Admin or SAO) The user opens the audit trail and exports it. | 5.1. Displays the matching entries of the log.<br>5.2. Exports the filtered log as a CSV file. |

<!-- SOURCES
Step 1: 1.1 server/config/approvals.php:4-11 (routes: event, budget, election, financial_report to DEPARTMENT_HEAD; announcement and payment to ADMIN), server/app/Http/Controllers/ElectionController.php:446-455, server/app/Http/Controllers/FinancialReportController.php:581-590 (ApprovalRequest created with required_role and status pending). 1.2 server/app/Http/Controllers/ApprovalRequestController.php:51-121 (index with scope=submitted, filters status, entity_type, search, from, to), :154-158 (scopeToSubmitted), :1008-1033 (remarks shown through the request).
Step 2: 2.1 server/app/Http/Controllers/ApprovalRequestController.php:51-121 (index awaiting scope), :160-175 (scopeToAwaiting by required_role), :711-735 (attachEntityDetails). 2.2 ApprovalRequestController.php:195-197 ("This request has already been reviewed."), :207-209 ("You cannot review your own approval request."). Review route roles: server/routes/api.php:429.
Step 3: 3.1 server/app/Http/Controllers/ReviewNoteDraftController.php:25-70 (draftFromFacts, model_name falls back to template-draft, stored as a pending AI output), route roles server/routes/api.php:120. 3.2 server/app/Http/Controllers/ApprovalRequestController.php:307-332 (markFile saves one file's mark), :224-226 ("Only event requests have files to mark.").
Step 4: 4.1 server/app/Http/Controllers/ApprovalRequestController.php:213 (remarks required_if status rejected). 4.2 ApprovalRequestController.php:267-284 (decision saved, applyApproval or applyRejection, notifyRequester, audit), :469-483 and :686-709 (apply to the record).
Step 5: 5.1 server/app/Http/Controllers/FinancialAccountabilityController.php:497-504 (auditLogs, ten per page), :533-539 (own organization, or all organizations for the SAO). 5.2 FinancialAccountabilityController.php:506-531 (exportAuditLogs CSV of the same filtered log), route roles ADMIN and SUPER_ADMIN at server/routes/api.php:346-347.
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 28 (steps 5 and 6 and 10 of that table).
Oval mapping (oval -> user step . system sub-step):
Oval: Submit Approval Request -> step 1.1
Oval: Track Approval Request -> step 1.2
Oval: Review Approval Request -> step 4.2
Oval: Require Remarks for Return -> step 4.1
Oval: Draft Review Note with AI -> step 3.1
Oval: Mark Reviewed Files -> step 3.2
Oval: View Audit Trail -> step 5.1
Oval: Export Audit Log -> step 5.2
-->
