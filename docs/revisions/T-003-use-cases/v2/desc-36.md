| Field | Description |
|---|---|
| Use Case Name | Manage Approval Requests |
| Purpose | To allow the organization to submit and track approval requests, the reviewers to decide them, and the Organization Admin and the SAO to view and export the audit trail. |
| Triggering Actor | Organization Admin, Department Head, SAO |
| Brief Description | The Organization Admin submits an event, budget, election or financial report for approval and tracks its status. The Department Head, the SAO or the Organization Admin reviews the request that waits on their role, with a review note drafted by an AI language model if needed, and approves it or returns it with remarks. The Organization Admin and the SAO view and export the audit trail. |
| Precondition | The user is logged into the system with an active account, and the organization is active. |
| Post-condition | The request is decided and its requester is notified, and the audit trail shows each submission and decision. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin submits an event, a budget, an election or a financial report for approval. (Submit Approval Request) | 1.1. Saves the record and creates an approval request addressed to the role set for its type, such as the Department Head, with the status pending. |
| 2. The Organization Admin opens the submitted requests to follow their status. (Track Approval Request) | 2.1. Displays the requests of the organization with their status and remarks, filtered by status, type or date. |
| 3. The Department Head, SAO or Organization Admin opens the pending requests that wait on their role, reviews one and approves it or returns it. (Review Approval Request) | 3.1. Displays the pending requests with the details of each record.<br>3.2. Refuses a request that was already reviewed, or one the reviewer filed.<br>3.3. Requires remarks when the request is returned (Require Remarks for Return).<br>3.4. Saves the decision, applies it to the record and notifies the requester. |
| 4. (Optional) The reviewer asks for a draft of the review note and edits it. (Draft Review Note with AI) | 4.1. Writes a draft of the remarks from the facts of the request and the marks, or from a template if the AI language model does not answer. |
| 5. (For event requests) The reviewer marks each requirement file as accepted. (Mark Reviewed Files) | 5.1. Saves each mark as it is made, so it is still there after a reload. |
| 6. (For Organization Admin or SAO) The user opens the audit trail, filters it and exports it. (View Audit Trail) | 6.1. Displays the matching entries of the organization, or of all organizations for the SAO.<br>6.2. Exports the filtered log as a CSV file (Export Audit Log). |

<!-- SOURCES
Step 1: 1.1 server/config/approvals.php:4-11 (routes: event, budget, election, financial_report to DEPARTMENT_HEAD; announcement and payment to ADMIN), server/app/Http/Controllers/ElectionController.php:446-455, server/app/Http/Controllers/FinancialReportController.php:581-590 (ApprovalRequest created with required_role and status pending).
Step 2: 2.1 server/app/Http/Controllers/ApprovalRequestController.php:51-121 (index with scope=submitted, filters status, entity_type, search, from, to), :154-158 (scopeToSubmitted), :1008-1033 (remarks shown through the request). 
Step 3: 3.1 server/app/Http/Controllers/ApprovalRequestController.php:51-121 (index awaiting scope), :160-175 (scopeToAwaiting by required_role), :711-735 (attachEntityDetails). 3.2 ApprovalRequestController.php:195-197 ("This request has already been reviewed."), :207-209 ("You cannot review your own approval request."). 3.3 ApprovalRequestController.php:213 (remarks required_if status rejected). 3.4 ApprovalRequestController.php:267-284 (decision saved, applyApproval or applyRejection, notifyRequester, audit), :469-483 and :686-709 (apply to the record). Review route roles: server/routes/api.php:429.
Step 4: 4.1 server/app/Http/Controllers/ReviewNoteDraftController.php:25-70 (draftFromFacts, model_name falls back to template-draft, stored as a pending AI output), route roles server/routes/api.php:120.
Step 5: 5.1 server/app/Http/Controllers/ApprovalRequestController.php:307-332 (markFile saves one file's mark), :224-226 ("Only event requests have files to mark.").
Step 6: 6.1 server/app/Http/Controllers/FinancialAccountabilityController.php:497-504 (auditLogs, ten per page), :533-539 (own organization, or all organizations for the SAO). 6.2 FinancialAccountabilityController.php:506-531 (exportAuditLogs CSV of the same filtered log), route roles ADMIN and SUPER_ADMIN at server/routes/api.php:346-347.
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 28 (steps 5 and 6 and 10 of that table).
-->
