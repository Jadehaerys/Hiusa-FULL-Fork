# T-027: Use case descriptions (one per Level 2 figure)

Figure 20 is the Level 1 use case diagram. It shows the whole HIUSA system as one boundary together with all of its actors. Figures 21 to 29 are the Level 2 use case diagrams. There is one Level 2 diagram for each subsystem of HIUSA, and each opens up that subsystem to show its use cases and the actors who take part in them. The use case description after each Level 2 figure describes the subsystem shown in that figure.

There are nine use case descriptions, one for each Level 2 figure (Figures 21 to 29), and they replace the 23 old descriptions. Figure 21 (Members and Organizations) replaces Authenticate & Recover Account, Manage User Accounts & Permissions, Manage Profile and View Role-Based Dashboard. Figure 22 (Finance) replaces Record Financial Transactions, Manage Budget Allocation & Monitoring, Generate Financial Insights and View Transaction History. Figure 23 (Events and Attendance) replaces Manage Events & Scheduling, Generate Event Plan & Workflow, Manage Event Operations and View Activity Calendar & Notifications. Figure 24 (Elections and Voting) replaces Manage Elections, Conduct Voting & Validation and Generate Election Results. Figure 25 (Merchandise and Orders) replaces Manage Inventory, Manage Orders & Fulfillment and Generate Claim Tokens. Figure 26 (Tasks) replaces Manage Tasks, Assign & Delegate Tasks (AI-Assisted) and Monitor Task Progress. Figure 27 (Announcements and Notifications) replaces Manage Announcements and View Announcements. Figure 28 (Approvals and Records) and Figure 29 (AI Assistance) replace no old description; they cover functions the old set did not describe.

## Figure 21: Level 2 (Members and Organizations)

| Field | Description |
|---|---|
| Use Case Name | Members and Organizations |
| Purpose | To let users sign up, sign in and recover access, organizations be registered, and members and fingerprints be managed. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Students sign up and apply to register an organization. The Department Head and the SAO manage records, send invitations and review applications. The Organization Admin manages members and, with the SBO Officer, enrolls fingerprints. Each dashboard opens with the figures and the waiting work that belong to the role, so that the SAO sees review queues, the Department Head sees approvals, the Admin and finance officers see money, the other officers see their own tasks and events, and the student sees fees, voting and orders. |
| Precondition | Other than signing up, recovery and accepting an invitation, operations need an authenticated user with the required role. |
| Post-condition | The records are updated, and the user reaches the landing page or recovers access. |

Replaces: Authenticate & Recover Account; Manage User Accounts & Permissions; Manage Profile; View Role-Based Dashboard

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the school ID, birth date, email and password, and agrees to the Data Privacy Notice. (Sign Up with School Record) | 1.1 Looks up the school record, or displays a message.<br>1.2 Creates the Student account and signs the Student in. |
| 2. The user enters the credentials. (Sign In and Manage Profile) | 2.1 Validates the credentials, or displays an error.<br>2.2 Creates a session and displays the role-based dashboard. |
| 3. If the login fails, the user selects Recover Account, submits the recovery information, then opens the mailed link and enters a new password. (Recover Account) | 3.1 Validates the request and mails a reset link. (Send Reset Link)<br>3.2 Updates the credentials and displays a confirmation. |
| 4. The user edits the details on the Profile page and saves them. (Sign In and Manage Profile) | 4.1 Validates the changes, updates the profile and displays a confirmation. |
| 5. (For Department Head) Manages the student registry, college people and who may apply.<br>(For SAO) Manages the colleges, accounts and organizations. (Manage Colleges, Registry and People) | 5.1 Displays the records the actor may manage.<br>5.2 Validates and stores each change, and archives or restores an organization. |
| 6. (For Department Head) Sends an invitation link to a college office member.<br>(For SAO) Sends an invitation link to a Department Head or SAO office member. (Send Invitation Link) | 6.1 Creates a single-use link and mails it.<br>6.2 When an invited Department Head opens the link, creates the account. |
| 7. The Student files an application to register an organization with its documents, or resubmits a returned one. (Apply to Register an Organization) | 7.1 Validates the details and documents.<br>7.2 Stores the application as pending and notifies the Department Head. |
| 8. (For Department Head) Reviews the documents and endorses the application to the SAO or returns it.<br>(For SAO) Reviews the documents and approves, returns or rejects it. (Review Organization Application) | 8.1 Stores the comment or decision and notifies the applicant.<br>8.2 For an approval, creates the organization and an Organization Admin profile for the applicant. |
| 9. The Organization Admin switches to the approved organization and registers, updates, deactivates or imports accounts with roles, positions and permissions. (Manage Members and Positions) | 9.1 Validates the details and checks for duplicates.<br>9.2 Stores the updates and records them in the audit log. |
| 10. (For SBO Officer or Organization Admin) Enrolls a member's fingerprint through the reader with the member's consent. (Enroll Fingerprint) | 10.1 Captures the samples and stores only the encrypted template.<br>10.2 Confirms the enrollment. |

## Figure 22: Level 2 (Finance)

| Field | Description |
|---|---|
| Use Case Name | Finance |
| Purpose | To record, budget, forecast, report and review finances, and let students see their receipts and statement. |
| Triggering Actor | Treasurer, Organization Admin, Student, Department Head, SAO |
| Brief Description | The Treasurer and Organization Admin manage transactions, collections, budgets, forecasts and reports. The Department Head and SAO review them, and the Student views receipts. |
| Precondition | The system authenticates the user and grants access to the financial functions for the user's role. |
| Post-condition | Transactions are stored, budgets are updated, reports are generated, and the history is displayed. |

Replaces: Record Financial Transactions; Manage Budget Allocation & Monitoring; Generate Financial Insights; View Transaction History

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin opens Financial Transactions, enters the transaction details and attaches the receipt (Attach Receipt). | 1.1 Displays the transaction form.<br>1.2 Validates the details and refuses an expense with no receipt. |
| 2. The Treasurer or Organization Admin submits the transaction, reviews and filters the ledger, and may edit or archive a record (Record Transactions and Ledger). | 2.1 Stores the transaction, updates the ledger and budget, and notifies the payer.<br>2.2 Displays the filtered ledger.<br>2.3 Logs any edit or archive with its reason. |
| 3. (For Treasurer or Organization Admin) Records collections and remittances, issues invoices and records payments (Manage Collections and Student Accounts).<br>(For Organization Admin) Verifies a collection that someone else recorded and handles cash advances. | 3.1 Stores a collection as pending and checks its remittance.<br>3.2 Refuses a self-recorded collection, otherwise verifies it and posts income.<br>3.3 Stores invoices, notifies the student and posts payments. |
| 4. The Treasurer or Organization Admin previews the allocation and creates a budget, and the Organization Admin submits it (Manage Budgets and Get Advice). | 4.1 Displays the recommended allocation, the safe spending limit and the reserve, calculated from the current forecast, the free money in the ledger and the budgets already waiting for approval, and shows how far the amount is above the recommendation, if it is.<br>4.2 Validates the budget and stores a Treasurer's budget as a draft.<br>4.3 Requests approval of a submitted budget. |
| 5. The Department Head approves or returns the budget with remarks (Review Budgets and Reports). | 5.1 Requires remarks for a return.<br>5.2 Notifies the requester. |
| 6. The Treasurer or Organization Admin requests a forecast (Forecast Income and Expenses), then advice for the approved budget. | 6.1 Generates and displays next month's forecast.<br>6.2 Calculates the safe spending limit and risk, and displays AI-worded text, or rule-based text if no model answers. |
| 7. The SAO sets the financial report deadline (Set Report Deadline). | 7.1 Validates and stores the deadline. |
| 8. The Treasurer or Organization Admin selects the report type and period, generates the report, reviews its checks (Generate Reports and Checks) and may request an explanation (Explain with AI). | 8.1 Compiles the records into a draft.<br>8.2 Displays the summary and checks, such as missing receipts.<br>8.3 Sends the findings to an AI model to be worded, or shows a rule-based list. |
| 9. (For Organization Admin) Submits the report.<br>(For Department Head and SAO) Approves the report or returns it with remarks (Review Budgets and Reports). | 9.1 Refuses a submission if the ledger changed after generation.<br>9.2 Requests Department Head approval, then final SAO approval.<br>9.3 Notifies the organization of a return. |
| 10. The Student, Treasurer or Organization Admin opens the receipts and statement, and the Student also opens fee usage (View Receipts and Statement). | 10.1 Displays the receipts and statement.<br>10.2 Displays, for the Student, how fees were used. |

## Figure 23: Level 2 (Events and Attendance)

| Field | Description |
|---|---|
| Use Case Name | Events and Attendance |
| Purpose | To allow organizations to propose, plan, schedule, record and review events, monitor budget usage and operational execution, and book venues, with approval by the Department Head and the SAO. |
| Triggering Actor | Organization Admin, SBO Officer, Student, Department Head, SAO |
| Brief Description | The Organization Admin proposes and plans events. The Department Head and SAO review them. The SBO Officer and Organization Admin record attendance and book venues, which the SAO manages. Users view the calendar and attendance. |
| Precondition | The user is authenticated and has access to events. Attendance requires an approved or ongoing event. Fingerprint check-in requires a connected reader and an enrolled fingerprint. |
| Post-condition | Events, plans, attendance, bookings and decisions are stored, and calendar information and notifications are displayed. |

Replaces: Manage Events & Scheduling; Generate Event Plan & Workflow; Manage Event Operations; View Activity Calendar & Notifications

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin proposes an event, schedules its activities and assigns personnel (Propose and Manage Events). | 1.1 Displays the event records.<br>1.2 Validates the details, stores the event and submits it to the Department Head. |
| 2. The Organization Admin uploads the SAO event files (Upload SAO Event Files). | 2.1 Displays the requirement checklist.<br>2.2 Stores the files. |
| 3. (For Department Head) Approves or returns the event after reviewing it and its files.<br>(For SAO) Clears or returns the event after the Organization Admin sends it (Review Events and Files). | 3.1 Retrieves the event and files.<br>3.2 Refuses to send or clear an event the Department Head has not approved.<br>3.3 Stores the decision and notifies. |
| 4. The Organization Admin selects an event and requests plan generation. | 4.1 Loads the event information.<br>4.2 Generates the timeline, phases and task checklist, and saves a pending draft. |
| 5. The Organization Admin confirms the plan into tasks or discards it, and views the plan history (Generate and Confirm Event Plan). | 5.1 Displays the generated plan.<br>5.2 On confirmation, validates the deadlines and creates the tasks.<br>5.3 Displays the plan versions. |
| 6. The Organization Admin or SBO Officer checks venue availability and books a venue (Book Venue) (Check Venue Availability). | 6.1 Displays the venues and booked slots.<br>6.2 Validates the time, stores the booking as pending and notifies the SAO. |
| 7. The SAO maintains the venue list and approves or returns bookings (Manage Venues and Bookings). | 7.1 Stores the venue changes.<br>7.2 Refuses an approval that overlaps another booking.<br>7.3 Stores the review and notifies the organization. |
| 8. The user opens the Activity Calendar and registers for an event or cancels (View Calendar, RSVP and Attendance Summary). | 8.1 Displays the events allowed for the role.<br>8.2 Checks the event is approved, not started and has capacity, then stores the registration. |
| 9. The Organization Admin or SBO Officer records a participant as present, late, excused or absent (Record Attendance), optionally by fingerprint scan and confirmation (Check In by Fingerprint and Confirm Student). | 9.1 Displays the attendance and participation records.<br>9.2 Validates the event and member, refuses duplicates and stores the record.<br>9.3 Matches the fingerprint and, on confirmation, stores the check-in. |
| 10. The Student, SBO Officer, Organization Admin or Department Head views the attendance summary (View Calendar, RSVP and Attendance Summary). | 10.1 Displays the attendance summary in the scope of the role.<br>10.2 Displays the budget utilization for the officers. |

## Figure 24: Level 2 (Elections and Voting)

| Field | Description |
|---|---|
| Use Case Name | Elections and Voting |
| Purpose | To allow authorized users to administer elections, eligible users to file candidacies and vote once only, and to view and settle the results. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The Organization Admin creates and manages an election, and the Department Head approves it. Eligible users file candidacies and vote once per position. Turnout is monitored without showing who voted for whom, and a runoff or tie is settled when needed. |
| Precondition | The system authenticates and authorizes the user. Results exist only after voting closes. |
| Post-condition | The election records are updated, the votes are recorded, and the results are published. |

Replaces: Manage Elections, Conduct Voting & Validation, Generate Election Results

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin enters the election details and positions, and submits the election for approval (Manage Election and Ballot). | 1.1 Validates the details and stores a draft.<br>1.2 Sends the approval request to the Department Head. |
| 2. The Department Head approves the election, or returns it with remarks (Approve or Return Election). | 2.1 Requires remarks for a return.<br>2.2 Records the decision and notifies the Organization Admin. |
| 3. The Organization Admin adds partylists and candidates, finalizes the ballot, or suspends, resumes, or cancels the election (Manage Election and Ballot). | 3.1 Stores each partylist and candidate.<br>3.2 Locks the ballot on finalization.<br>3.3 Records a suspension, resumption, or cancellation and notifies the Department Head. |
| 4. The Student, SBO Officer, or Organization Admin files or withdraws a candidacy or a partylist (File Candidacy or Partylist). | 4.1 Checks that filing is open and the candidates are eligible.<br>4.2 Stores the application and notifies the Organization Admins. |
| 5. The Organization Admin approves, returns for correction, or rejects each application, with notes (Screen Candidates and Partylists). | 5.1 Requires notes for a correction or a rejection.<br>5.2 Records the decision, creates the candidate record on approval, and notifies the applicant. |
| 6. The Student, SBO Officer, or Organization Admin opens Voting and selects candidates, or skips a position (Cast Vote). | 6.1 Displays the candidates by position.<br>6.2 Checks the vote limit (Check One Vote per Position). |
| 7. The Student, SBO Officer, or Organization Admin reviews and submits the vote. | 7.1 Requests confirmation.<br>7.2 Checks for a vote already cast and records the votes with no link to the voter.<br>7.3 Issues the vote receipt (Issue Vote Receipt). |
| 8. The SBO Officer or Organization Admin monitors the voters and the turnout (Monitor Voters and Turnout). | 8.1 Counts the eligible voters and the ballots cast.<br>8.2 Displays the turnout, but never who voted for whom. |
| 9. After voting closes, the Organization Admin schedules a runoff for tied positions. The Department Head or SAO resolves a tie that remains (Run Runoff or Resolve Tie). | 9.1 Counts the votes without reading who cast them.<br>9.2 Stores the runoff schedule and notifies the voting members.<br>9.3 Records the winners and the explanation of a resolved tie. |
| 10. The Student, SBO Officer, Organization Admin, Department Head, or SAO opens Election Results once released. The SBO Officer or Organization Admin may request a report (View Election Results). | 10.1 Publishes the results and notifies the voting members.<br>10.2 Displays the winners for each position.<br>10.3 Builds the requested report. |

## Figure 25: Level 2 (Merchandise and Orders)

| Field | Description |
|---|---|
| Use Case Name | Merchandise and Orders |
| Purpose | To allow the management of merchandise and stock, and the placing, payment, claiming and analysis of merchandise orders. |
| Triggering Actor | Student, SBO Officer, Organization Admin |
| Brief Description | The Organization Admin manages merchandise, stock and GCash payment details. Users place and track orders after the system checks stock. The SBO Officer and Organization Admin verify payments, release merchandise against a verified claim token, and review and export orders. |
| Precondition | The system authenticates the user and grants role-based access. |
| Post-condition | The system successfully updates merchandise, stock, order, payment and claim records. |

Replaces: Manage Inventory; Manage Orders & Fulfillment; Generate Claim Tokens

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin navigates to Inventory Management to Manage Items and Stock, reviews stock, then adds, updates or adjusts an item and confirms. | 1.1 Displays current stock levels and the audit history.<br>1.2 Validates and saves the changes, recording them in the audit history.<br>1.3 Displays a confirmation. |
| 2. The Organization Admin uploads the GCash QR code image to Set GCash Payment Details. | 2.1 Validates the image.<br>2.2 Saves it as the GCash payment details and logs the change. |
| 3. The user navigates to Merchandise Orders to Place and Track Order, then selects an item, quantity and payment method (cash or GCash). | 3.1 Displays the available merchandise.<br>3.2 Keeps the quantity within stock. |
| 4. The user confirms the order, and for GCash enters the reference number and payment proof. | 4.1 Displays the order summary.<br>4.2 Performs Check Stock: rejects an item no longer offered or a quantity above stock.<br>4.3 Records the order as pending, reserves the stock and generates a hidden claim token.<br>4.4 Notifies the SBO Officers and Organization Admins. |
| 5. (Optional) While the order is pending, the user submits the GCash reference number and payment proof (Submit GCash Proof), or cancels the order (Cancel Order). | 5.1 Validates that the order is still pending.<br>5.2 Records the proof, or records the cancellation and returns the reserved stock. |
| 6. The SBO Officer or Organization Admin reviews the submitted orders and verifies the payment (Verify Payment and Update Order). | 6.1 Displays the order and its payment proof.<br>6.2 Validates the payment details.<br>6.3 Sends a payment verified by an SBO Officer to the Organization Admin for approval.<br>6.4 On approval, marks the order paid, issues the receipt and notifies the user.<br>6.5 On rejection, cancels the order and returns the stock. |
| 7. The user who placed the order tracks it and sees its claim token. | 7.1 Displays the order progress.<br>7.2 Displays the claim token once the order is paid. |
| 8. The SBO Officer or Organization Admin navigates to Claim Token Management to handle Claim Order by Token, enters the token or selects a paid order, and confirms the release. | 8.1 Performs Verify Token: rejects an unknown or used token, or an unpaid order.<br>8.2 Displays the purchaser, items and receipt.<br>8.3 Marks the order as claimed, records the release and notifies the user. |
| 9. The SBO Officer or Organization Admin navigates to View Order Analytics and Export, reviews the analytics and an order's audit history, and exports the orders. | 9.1 Displays the order analytics.<br>9.2 Displays the audit history of the selected order.<br>9.3 Exports the filtered orders as a file. |

## Figure 26: Level 2 (Tasks)

| Field | Description |
|---|---|
| Use Case Name | Tasks |
| Purpose | To allow the creation, assignment, tracking and status updating of tasks, including AI-assisted delegation recommendations. |
| Triggering Actor | Organization Admin, SBO Officer |
| Brief Description | The Organization Admin can Create and Assign Tasks, where Get Delegation Recommendation will Rank Officers by Weighted Score and Notify Assignee informs the officer. Explain Ranking and Create Tasks from Event Plan extend this. The Organization Admin can Edit and Track Tasks. Both actors can View and Update Task Status, where officers see only their own tasks. |
| Precondition | The system authenticates the user, grants access to the Tasks module and maintains task and personnel records. |
| Post-condition | The system successfully creates, assigns, updates or displays task records and progress information. |

Replaces: Manage Tasks; Assign & Delegate Tasks (AI-Assisted); Monitor Task Progress

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin opens Task Management, selects New task and enters the details. | 1.1 Displays the task form with the active officers.<br>1.2 Enables the officer recommendation once a title is entered. |
| 2. The Organization Admin requests an officer recommendation (Get Delegation Recommendation). | 2.1 Retrieves the workload and task history of each active officer, excluding those at their task limit.<br>2.2 Ranks the remaining officers by weighted score of position fit, workload, performance and recency (Rank Officers by Weighted Score).<br>2.3 Displays the ranked officers with scores and marks the highest as Recommended. |
| 3. The Organization Admin selects an officer and creates the task (Create and Assign Tasks). | 3.1 Validates the details and the officer's eligibility, displaying a message if invalid.<br>3.2 Stores the task with the officer's scores and explanation, and records the assignment.<br>3.3 Notifies the officer (Notify Assignee) and confirms the task was created and assigned. |
| 4. (Optional) The Organization Admin opens the officer ranking (Explain Ranking). | 4.1 Displays each officer's scores, the weights and the explanation saved with the task. |
| 5. (Optional) The Organization Admin reviews a generated event plan, chooses an officer for each task and confirms (Create Tasks from Event Plan). | 5.1 Validates the due dates, task order and officers' eligibility.<br>5.2 Creates the tasks and notifies each officer.<br>5.3 Confirms the tasks were assigned. |
| 6. The Organization Admin edits a task (Edit and Track Tasks) and enters the changes. | 6.1 Displays the task form with the task information.<br>6.2 Validates the changes, displaying a message if invalid.<br>6.3 Stores the changes, notifies a newly assigned officer and confirms the update. |
| 7. (Optional) The Organization Admin deletes a task and confirms. | 7.1 Asks for confirmation that the task and its progress history will be deleted.<br>7.2 Deletes them and records the deletion. |
| 8. The Organization Admin selects a task to track and reviews progress and deadlines. | 8.1 Displays the task status and progress updates.<br>8.2 Displays each officer's tasks completed out of those assigned.<br>8.3 Displays the completion percentage and highlights overdue tasks. |
| 9. The Organization Admin or SBO Officer updates the status and progress of a task on the task board (View and Update Task Status). | 9.1 Displays the task board (for the SBO Officer, only own tasks).<br>9.2 Validates that the user may update the task, the new status is allowed and any task it depends on is completed.<br>9.3 Stores the update, notifies the Organization Admins of an officer's update and displays the updated task. |

## Figure 27: Level 2 (Announcements and Notifications)

| Field | Description |
|---|---|
| Use Case Name | Announcements and Notifications |
| Purpose | To allow authorized users to write, approve, publish and view announcements, and every role to manage notifications. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | SBO Officers, Organization Admins and Department Heads write announcements, with Generate AI Draft as an option. An SBO Officer submits one for approval and an Organization Admin approves and publishes it, never a submission of the same user. The SAO publishes official announcements. Other roles read and react to them, and all roles manage notifications. |
| Precondition | The user is authenticated and has access to the module. |
| Post-condition | The system saves, publishes and displays announcements and notifications, and records reactions and preferences. |

Replaces: Manage Announcements, View Announcements

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The SBO Officer, Organization Admin or Department Head chooses Write and Edit Announcement. | 1.1 Displays the user's announcements. |
| 2. The user creates, edits or deletes an announcement, entering its title, text, audience and category.<br>(For Department Head) Chooses one organization of the college or all. | 2.1 Opens the form and, for the Department Head, lists the organizations of the college.<br>2.2 Validates the details.<br>2.3 On deletion, removes the announcement and its related records. |
| 3. (Optional) The user requests a draft through Generate AI Draft. | 3.1 Runs Check Daily Quota and refuses the request when the daily allowance is used.<br>3.2 Prepares and displays a draft, using a template when the AI service gives no usable text. |
| 4. The user reviews the text and sets the visibility. | 4.1 Applies the visibility settings and saves the announcement, linking an accepted draft. |
| 5. (For Organization Admin and Department Head) Publishes the announcement.<br>(For SBO Officer) Chooses Submit Announcement for Approval. | 5.1 Publishes it and notifies the audience.<br>5.2 For the SBO Officer, marks it pending and records an approval request; nothing is published yet. |
| 6. The Organization Admin chooses Approve and Publish Announcement for a pending announcement. | 6.1 Refuses the approval if the same user submitted it.<br>6.2 Approves and publishes it, and notifies the officer and the audience. |
| 7. The SAO chooses Publish Official Announcement, enters the details, selects the recipients and chooses to publish now or on a schedule. | 7.1 Validates the details and lists the recipients.<br>7.2 Publishes and notifies each recipient, or holds it until the scheduled time. |
| 8. The Student, SBO Officer, Organization Admin or Department Head chooses View Feed and React.<br>(For Student) Reviews the announcements of the audience and the official ones.<br>(For SBO Officer and Organization Admin) Reviews those of the organization.<br>(For Department Head) Reviews those of the college. | 8.1 Loads the published announcements for the user's role.<br>8.2 Records a view for each listed announcement. |
| 9. The user searches or filters the announcements, reviews them and, optionally, reacts. | 9.1 Lists the matching announcements, newest first, with their content.<br>9.2 Stores a reaction and returns the updated count. |
| 10. Any role chooses View Notifications and Preferences, marks notifications as read, chooses types to mute and selects a notification to use Open Linked Page. | 10.1 Displays the notifications, newest first, with the unread count, without muted types.<br>10.2 Updates the read status and saves the preferences.<br>10.3 Opens the linked page for the user's role, or shows the full message. |

## Figure 28: Level 2 (Approvals and Records)

| Field | Description |
|---|---|
| Use Case Name | Approvals and Records |
| Purpose | To allow students, the organization and the school offices to handle approval requests, semester compliance, handovers, grievances, clearance, the audit trail and academic years and semesters. |
| Triggering Actor | Student, Organization Admin, Department Head, SAO |
| Brief Description | Users submit and review approval requests, manage semester compliance and send reminders, prepare and acknowledge handovers, file and update grievances, open a clearance period, sign and view clearance, view the audit trail, and manage academic years and semesters. Draft with AI writes review notes, semester narratives and handover notes. |
| Precondition | The user is signed in to the system. |
| Post-condition | The function the user selected is completed and its result is saved. |

Replaces: none (new in this version of the system)

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user navigates to Approvals and Records. | 1.1 Displays the pages of the user's role. |
| 2. (For SAO) Creates an academic year and its semesters, activates a semester, and later closes them (Manage Academic Years and Semesters). | 2.1 Checks the dates and saves them.<br>2.2 Completes the current semester and activates the chosen one, or closes a semester or year when allowed. |
| 3. (For SAO) Adds a requirement type with a deadline (Manage Semester Compliance). | 3.1 Saves it and notifies the administrators. |
| 4. (For Organization Admin) Drafts the semester narrative (Draft with AI) and uploads the document. | 4.1 Writes the narrative for editing, using a template if the AI service does not respond.<br>4.2 Stores the document and notifies the SAO. |
| 5. (For Department Head and SAO) Sends a reminder (Send Compliance Reminder).<br>(For SAO) Drafts a review note (Draft with AI) and approves or returns a document. | 5.1 Publishes the reminder and notifies the members.<br>5.2 Drafts the note, requires remarks for a return, saves the decision and notifies the administrators. |
| 6. (For Organization Admin) Submits a budget, event, election or financial report request and tracks it.<br>(For Organization Admin, Department Head and SAO) Reviews pending requests and approves or returns them (Submit and Review Approval Requests). | 6.1 Saves the record, creates the approval request and displays its status.<br>6.2 Displays the pending requests, saves the decision and notifies the requester. |
| 7. (For Organization Admin) Prepares a handover item.<br>(For the incoming Organization Admin) Acknowledges it (Prepare and Acknowledge Handover). | 7.1 Saves the item as prepared and notifies the incoming officers.<br>7.2 Marks it acknowledged and notifies the preparer. |
| 8. (For SAO) Opens a clearance period (Open Clearance Period).<br>(For Organization Admin, Department Head and SAO) Signs the clearance.<br>(For Student) Views own clearance (Sign and View Clearance). | 8.1 Adds the signature lines for each active student and notifies the students.<br>8.2 Saves the signature and notifies the student.<br>8.3 Displays the signature status. |
| 9. (For Student) Files a grievance, optionally anonymous.<br>(For Organization Admin and SAO) Updates its status (File and Update Grievances). | 9.1 Classifies and stores the grievance and notifies the SAO and the addressed organization.<br>9.2 Saves an allowed status change and notifies the student. |
| 10. (For Organization Admin and SAO) Searches the audit log and exports it (View Audit Trail). | 10.1 Displays the matching entries.<br>10.2 Exports the filtered log. |

## Figure 29: Level 2 (AI Assistance)

| Field | Description |
|---|---|
| Use Case Name | AI Assistance |
| Purpose | To allow signed-in users to ask the AI assistant, confirm the actions it proposes, and obtain AI-generated drafts, event plans, and explanations of finance and ranking results. |
| Triggering Actor | Signed-in User, Organization Admin, Department Head, SAO |
| Brief Description | The Signed-in User uses Ask AI Assistant after Accept Privacy Consent, Propose and Confirm Actions, and Record Output Outcome. The Organization Admin and the Department Head use Draft Announcements and Notes. The Organization Admin uses Generate Event Plans. The Organization Admin, the Department Head, and the SAO use Explain Finance and Ranking Results, which relies on Compute Forecast, Budget Rules and Ranking. Generated text relies on Generate Text with Claude or Groq. |
| Precondition | The user is signed in. |
| Post-condition | The assistant has answered the user. Each proposed action is carried out or cancelled. Each requested draft, plan, or explanation is stored, and each marked outcome is recorded. |

Replaces: none (new in this version of the system)

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Signed-in User opens the assistant and accepts the Data Privacy Notice (Accept Privacy Consent). | 1.1 Checks whether the notice is accepted and, if not, displays it.<br>1.2 Stores the acceptance and opens the chat. |
| 2. The Signed-in User asks a question, optionally with a file (Ask AI Assistant). | 2.1 Validates the question and the file.<br>2.2 Stores them in the conversation and displays the answer. |
| 3. The Signed-in User asks the assistant to do something in the system (Propose and Confirm Actions). | 3.1 Displays the proposed action, awaiting confirmation. |
| 4. The Signed-in User confirms or cancels the proposed action. | 4.1 On confirmation, carries out the action and displays the result.<br>4.2 On cancellation, changes nothing and tells the user.<br>4.3 If already answered or expired, informs the user. |
| 5. (For Organization Admin) Requests a draft of an announcement, review note, semester narrative, or handover note.<br>(For Department Head) Requests a draft of an announcement or review note (Draft Announcements and Notes). | 5.1 Gathers the recorded facts where needed.<br>5.2 Generates the draft, or uses a plain template if generation fails (Generate Text with Claude or Groq).<br>5.3 Stores the draft as pending and displays it. |
| 6. (For Organization Admin) Requests an event plan (Generate Event Plans). | 6.1 Checks that the event is not cancelled and starts far enough ahead.<br>6.2 Generates, stores, and displays the plan. |
| 7. (For Organization Admin, Department Head, SAO) Asks for an explanation of the checks on a financial report (Explain Finance and Ranking Results). | 7.1 Generates an explanation of the open findings without adding or dropping any.<br>7.2 Stores it as pending and displays it. |
| 8. (For Organization Admin) Asks for an explanation of the forecast and budget advice, or of the officer ranking for a task (Compute Forecast, Budget Rules and Ranking). | 8.1 Computes them by fixed rules, without a language model.<br>8.2 Generates the explanation, discards it if it changes a figure, and displays it. |
| 9. The Signed-in User sends a review note, semester narrative, handover note, or report-check explanation as it is, edits it first, or discards it (Record Output Outcome). | 9.1 Checks that the output is eligible.<br>9.2 Records the outcome as accepted, edited, or discarded, and refuses a second record. |
