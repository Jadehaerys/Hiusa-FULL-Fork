| Field | Description |
|---|---|
| Use Case Name | Manage Tasks |
| Purpose | To allow the creation, assignment, tracking and status updating of tasks, including officer recommendations ranked by a weighted score. |
| Triggering Actor | Organization Admin, SBO Officer |
| Brief Description | The Organization Admin creates and assigns a task, where the system ranks the officers and recommends one, and edits, deletes and tracks tasks. The Organization Admin may also create the tasks of a generated event plan. The Organization Admin and the SBO Officer update the status of a task, and the SBO Officer sees only own tasks. |
| Precondition | The user is logged into the system with an active account, and the organization has active SBO Officers with positions. |
| Post-condition | The task records and their progress are stored and displayed, and the assigned officers are notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin opens the task page, selects New task and enters the title, deadline and other details of the task. | 1.1. Displays the task form with the active officers. |
| 2. (Optional) The Organization Admin requests an officer recommendation. (Get Delegation Recommendation)<br>The Organization Admin opens the explanation of an officer's score. (Explain Ranking) | 2.1. Retrieves the open tasks and the task history of each active officer, and leaves out an officer at the open task limit.<br>2.2. Ranks the other officers by a weighted score of position fit, workload, performance and recency (Rank Officers by Weighted Score), displays the scores with the explanation of each and marks the highest as recommended. |
| 3. The Organization Admin selects an eligible officer and creates the task. (Create and Assign Task) | 3.1. Validates the details and the eligibility of the officer, or displays a message if invalid (Validate Task Details).<br>3.2. Stores the task with the scores of the officer, records the assignment and notifies the officer, unless the officer is the Organization Admin (Notify Assignee). |
| 4. (Optional) The Organization Admin reviews the tasks of a generated event plan, chooses an officer for each and confirms. (Create Tasks from Event Plan) | 4.1. Validates the due dates against the phase of the event, the order of the tasks and the officers' open task limits.<br>4.2. Creates the tasks, records the assignments and notifies each officer. |
| 5. The Organization Admin edits the details of a task, or reassigns it. (Edit Task)<br>(Optional) The Organization Admin deletes a task. (Delete Task) | 5.1. Validates the changes and stores them, and notifies a newly assigned officer.<br>5.2. Deletes the task and records the deletion in the audit log. |
| 6. The Organization Admin selects the tasks to track and reviews their status, progress and deadlines. (Track Task Progress) | 6.1. Displays the tasks with the assigned officer, status and progress updates, filtered by status, priority, officer or deadline. |
| 7. The Organization Admin or SBO Officer updates the status and progress of a task. (Update Task Status) | 7.1. Validates that the user may update the task, that the move is allowed and that any task it depends on is completed.<br>7.2. Stores the update and, for an SBO Officer, notifies the Organization Admins. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/TaskController.php:444-464 (task fields: title, deadline, priority, category, preferred role), server/app/Services/TaskDelegationService.php:77 (officer pool of the organization).
Step 2: 2.1 server/app/Http/Controllers/TaskController.php:235-259 (recommendation), server/app/Services/TaskDelegationService.php:71-112 (open task counts, eligibility, overloaded officers left out at 91 and 94-112). 2.2 TaskDelegationService.php:114-155 (position, workload, performance and recency scores, ranked, rank assigned), :157 (first officer recommended), :387-407 (explanation sentence for each ranking row).
Step 3: 3.1 server/app/Http/Controllers/TaskController.php:135-175 (validation, eligible officer from the recommendation, messages). 3.2 TaskController.php:183-222 (task stored with scores, audit task_delegated, progress update, notifyAssignee), :984-1002 (notifyAssignee skips when the creator is the assignee).
Step 4: 4.1 server/app/Http/Controllers/EventController.php:968-1049 (confirmWorkflow validates due dates by phase, task order, officer eligibility and the open task limit). 4.2 EventController.php:1051 onward (tasks created from the confirmed draft).
Step 5: 5.1 server/app/Http/Controllers/TaskController.php:261-348 (update validates and stores, reassigned task notifies the officer at 339). 5.2 TaskController.php:350-379 (destroy, audit task_deleted).
Step 6: 6.1 server/app/Http/Controllers/TaskController.php:46-129 (index with filters by status, priority, officer, deadline, search, progress updates loaded).
Step 7: 7.1 server/app/Http/Controllers/TaskController.php:381-418 (updateStatus: creator, assignee or Admin only, transition rule, blocked until the dependency is completed). 7.2 TaskController.php:422-434 (stored, notifyAdminsOfTaskUpdate), :1004-1009 (only for an SBO Officer).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 26 (steps 1 to 9 of that table).
-->
