| Field | Description |
|---|---|
| Use Case Name | Manage Elections |
| Purpose | To allow authorized users to create, approve, run and settle an election. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin creates the election, manages the ballot and screens the candidates, and the Department Head approves it. Officers monitor the turnout without seeing who voted for whom, and a tie is settled after voting. |
| Precondition | The user is logged into the system and a semester is active. |
| Post-condition | The election records and decisions are saved. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin enters the election title, positions, schedule and rules, attaches the informative letter and submits the election. | 1.1. Validates the title, the positions and the dates against the semester.<br>1.2. Stores the election as a draft or as pending approval.<br>1.3. On submission, checks that the schedule and rules are complete, then requests the approval of the Department Head. |
| 2. (For Department Head) The Department Head approves the election or returns it with remarks. | 2.1. Requires remarks for a return.<br>2.2. Records the decision, notifies the Organization Admin and, if approved, saves the rules as a version. |
| 3. The Organization Admin adds the candidates and partylists and finalizes the ballot.<br>(For an election with filing) The Admin screens each application.<br>(Optional) The Admin suspends or cancels the election. | 3.1. Accepts only students and officers of the organization, and locks the ballot when every position has a candidate.<br>3.2. Requires notes for a correction or rejection, creates the candidate on approval and notifies the applicant.<br>3.3. Records the reason and halts or restores the election. |
| 4. The Organization Admin or SBO Officer monitors the turnout and requests an election report. | 4.1. Counts the eligible voters and the ballots cast, never who voted for whom.<br>4.2. Builds the report, releasing the results only after voting closes. |
| 5. After voting closes, the Organization Admin schedules a runoff.<br>(For Department Head or SAO) The user settles a remaining tie. | 5.1. Checks that the runoff starts in the future and stays inside the semester.<br>5.2. Records the winners with the explanation and the rule used. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/ElectionController.php:559-590 (title, positions, dates in order and inside the semester). 1.2 ElectionController.php:599-624 (status pending_approval, submitted_at null for a draft), :626-636 (positions, approval request only when not a draft). informative_letter: ElectionController.php:567. 1.3 ElectionController.php:1003-1042 (submit checks submissionProblems at 504-547: dates, rules, tie-break rule), :446-455 (requestApproval to the role in config approvals.routes.election), server/config/approvals.php:8 (election routed to DEPARTMENT_HEAD).
Step 2: 2.1 server/app/Http/Controllers/ApprovalRequestController.php:213 (remarks required_if rejected). 2.2 ApprovalRequestController.php:555-572 (approveElection sets status upcoming), :574-611 (snapshotRules saves the rules as the next version), :1008-1033 (notifyRequester). Returned elections can be resubmitted: ElectionController.php:1014-1017, :1033-1034.
Step 3: 3.1 server/app/Http/Controllers/ElectionController.php:1402-1446 (candidatesStore accepts students and officers of the organization only, one candidacy per election), :683-711 (finalize requires a candidate in every position, locks the ballot). 3.2 server/app/Http/Controllers/ElectionApplicationController.php:406-421 (review decision approve, correction or reject, notes required), server/app/Services/ElectionApplicationService.php:411-450 (candidate created on approval). 3.3 server/app/Http/Controllers/ElectionGovernanceController.php:30-77 (suspend, resume, cancel with reason), :163-204 (transition and audit), :217-241 (notifyHalt to the reviewers and the organization administrators).
Step 4: 4.1 server/app/Http/Controllers/ElectionBallotController.php:177-200 (eligible voters and voted count, participation read from election_ballots, never the choices, comment at 185). 4.2 server/app/Http/Controllers/ElectionReportController.php:61-100 (report types candidates, screening, partylists, participation, canvassing, results, audit; format json or pdf; canvassing and results only after voting closes at 81-89).
Step 5: 5.1 server/app/Http/Controllers/ElectionResultsController.php:150-213 (runoff must start in the future, end after start, inside the semester). 5.2 server/app/Http/Controllers/ElectionResultsController.php:217-254 (resolveTie by the reviewer with winner_candidate_ids, explanation, rule_used).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 24 (steps 1 to 3, 5, 8 and 9 of that table).
Oval mapping (oval -> step):
Create Election -> step 1.2
Validate Election Details -> step 1.1
Submit Election for Approval -> step 1.3
Approve or Return Election -> step 2.2
Manage Ballot -> step 3.1
Screen Candidates and Partylists -> step 3.2
Suspend or Cancel Election -> step 3.3
Monitor Voters and Turnout -> step 4.1
Generate Election Report -> step 4.2
Run Runoff -> step 5.1
Resolve Tie -> step 5.2
-->
