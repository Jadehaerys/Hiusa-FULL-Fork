| Field | Description |
|---|---|
| Use Case Name | Manage Tasks |
| Purpose | To allow the creation, assignment, tracking and status updating of tasks, with ranked officer recommendations. |
| Triggering Actor | Organization Admin, SBO Officer |
| Brief Description | The Organization Admin creates, assigns, edits, deletes and tracks tasks, with an officer recommended by the system. The SBO Officer updates the status of own tasks. |
| Precondition | The user is logged into the system with an active account. |
| Post-condition | The tasks are stored and displayed, and the assigned officers are notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin opens New task, enters the details and may request an officer recommendation. | 1.1. Displays the task form with the active officers.<br>1.2. If a recommendation is requested, leaves out the officers at the open task limit.<br>1.3. Ranks the other officers by a weighted score and recommends the highest.<br>1.4. Displays each score with its explanation. |
| 2. The Organization Admin selects an officer and creates the task. | 2.1. If the details are invalid, displays a message.<br>2.2. If valid, stores the task and notifies the officer. |
| 3. (Optional) The Organization Admin reviews the tasks of a generated event plan and confirms. | 3.1. Validates the due dates and the open task limits.<br>3.2. Creates the tasks and notifies each officer. |
| 4. The Organization Admin edits or deletes a task. | 4.1. Validates and stores the changes.<br>4.2. On deletion, removes the task and logs it. |
| 5. The Organization Admin tracks the tasks, and the Organization Admin or SBO Officer updates the status of a task. | 5.1. Displays the tasks with their status, progress and deadlines.<br>5.2. If the move is not allowed or a required task is not completed, displays an error message.<br>5.3. Otherwise stores the update and notifies the Organization Admins of an officer update. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/TaskController.php:444-464 (task fields: title, deadline, priority, category, preferred role), server/app/Services/TaskDelegationService.php:77 (officer pool of the organization). 1.2 TaskController.php:235-259 (recommendation), TaskDelegationService.php:71-112 (open task counts, eligibility, overloaded officers left out at 91 and 94-112). 1.3 TaskDelegationService.php:114-155 (position, workload, performance and recency scores, ranked, rank assigned), :157 (first officer recommended). 1.4 TaskDelegationService.php:387-407 (explanation sentence for each ranking row).
Step 2: 2.1 server/app/Http/Controllers/TaskController.php:135-175 (validation, eligible officer from the recommendation, messages). 2.2 TaskController.php:183-222 (task stored with scores, audit task_delegated, progress update, notifyAssignee), :984-1002 (notifyAssignee skips when the creator is the assignee).
Step 3: 3.1 server/app/Http/Controllers/EventController.php:968-1049 (confirmWorkflow validates due dates by phase, task order, officer eligibility and the open task limit). 3.2 EventController.php:1051 onward (tasks created from the confirmed draft).
Step 4: 4.1 server/app/Http/Controllers/TaskController.php:261-348 (update validates and stores, reassigned task notifies the officer at 339). 4.2 TaskController.php:350-379 (destroy, audit task_deleted).
Step 5: 5.1 server/app/Http/Controllers/TaskController.php:46-129 (index with filters by status, priority, officer, deadline, search, progress updates loaded). 5.2 TaskController.php:381-418 (updateStatus: creator, assignee or Admin only, transition rule, blocked until the dependency is completed). 5.3 TaskController.php:422-434 (stored, notifyAdminsOfTaskUpdate), :1004-1009 (only for an SBO Officer).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 26 (steps 1 to 9 of that table).
Oval mapping (oval -> user step . system sub-step):
Oval: Get Delegation Recommendation -> step 1.2
Oval: Rank Officers by Weighted Score -> step 1.3
Oval: Explain Ranking -> step 1.4
Oval: Create and Assign Task -> step 2.2
Oval: Validate Task Details -> step 2.1
Oval: Notify Assignee -> step 2.2
Oval: Create Tasks from Event Plan -> step 3.2
Oval: Edit Task -> step 4.1
Oval: Delete Task -> step 4.2
Oval: Track Task Progress -> step 5.1
Oval: Update Task Status -> step 5.3
-->
