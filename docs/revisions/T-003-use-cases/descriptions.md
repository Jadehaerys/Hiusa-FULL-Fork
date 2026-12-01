# T-027: Use case descriptions (one per Level 2 figure)

There are nine use case descriptions, one for each Level 2 figure (Figures 21 to 29), and they replace the 23 old descriptions. Figure 21 (Members and Organizations) replaces Authenticate & Recover Account, Manage User Accounts & Permissions, Manage Profile and View Role-Based Dashboard. Figure 22 (Finance) replaces Record Financial Transactions, Manage Budget Allocation & Monitoring, Generate Financial Insights and View Transaction History. Figure 23 (Events and Attendance) replaces Manage Events & Scheduling, Generate Event Plan & Workflow, Manage Event Operations and View Activity Calendar & Notifications. Figure 24 (Elections and Voting) replaces Manage Elections, Conduct Voting & Validation and Generate Election Results. Figure 25 (Merchandise and Orders) replaces Manage Inventory, Manage Orders & Fulfillment and Generate Claim Tokens. Figure 26 (Tasks) replaces Manage Tasks, Assign & Delegate Tasks (AI-Assisted) and Monitor Task Progress. Figure 27 (Announcements and Notifications) replaces Manage Announcements and View Announcements. Figure 28 (Approvals and Records) and Figure 29 (AI Assistance) replace no old description; they cover functions the old set did not describe.

## Figure 21: Members and Organizations

| Field | Description |
|---|---|
| Use Case Name | Members and Organizations |
| Purpose | To let users sign up, sign in and recover access, organizations be registered and reviewed, and colleges, members, positions and fingerprints be managed. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The Department Head and the SAO use Manage Colleges, Registry and People (with Send Invitation Link) and Review Organization Application. A Student uses Sign Up with School Record and Apply to Register an Organization. All five actors use Sign In and Manage Profile, extended by Recover Account (with Send Reset Link). The Organization Admin uses Manage Members and Positions; the SBO Officer and the Organization Admin use Enroll Fingerprint. |
| Precondition | Sign up, recovery and accepting an invitation with a new account need no session; sign in and recovery need an existing account. Other operations need an authenticated user with the required role. |
| Post-condition | Accounts, invitations, applications, fingerprints and member, position, college and registry records are created or updated, and the user reaches the landing page or recovers access. |

Replaces: Authenticate & Recover Account; Manage User Accounts & Permissions; Manage Profile; View Role-Based Dashboard

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the school ID and the birth date. | 1.1 Looks up the school record that matches both and displays its name, college, program, year level and section.<br>1.2 If no record matches or the record already has an account, displays a message. |
| 2. The Student enters an email and a password and agrees to the Data Privacy Notice. | 2.1 Validates the entries.<br>2.2 Creates the Student account from the school record and marks the record as claimed.<br>2.3 Signs the Student in. |
| 3. The user opens the Login page, enters the credentials of the role and selects Login. | 3.1 Displays the login interface with the login and recovery options.<br>3.2 Validates the credentials, identifies the account role and verifies its permissions.<br>3.3 If invalid, displays an authentication error; if valid, creates an authenticated session. |
| 4. The user accesses the assigned landing page and reviews the summaries of the role. | 4.1 Redirects the user to the dashboard of the role (administrative, operational, student, Department Head or SAO).<br>4.2 Displays the dashboard with role-based information, analytics, reports, notifications and alerts. |
| 5. If the Login fails, the user selects Recover Account. | 5.1 Displays the recovery interface and requests verification details. |
| 6. The user submits the recovery information. | 6.1 Validates the recovery request.<br>6.2 Uses Send Reset Link to create a reset token and mail the reset link.<br>6.3 Displays a message that instructions are sent if an active account matches. |
| 7. The user opens the mailed link and enters a new password. | 7.1 Validates the reset token.<br>7.2 Updates the credentials, ends the existing sessions and removes the token.<br>7.3 Displays a recovery confirmation. |
| 8. (For Department Head) Manages the student registry, the college people and the right to apply.<br>(For SAO) Manages the colleges, system-wide accounts and organizations, and archives and restores organizations. | 8.1 Displays the records the actor may manage.<br>8.2 Validates and stores each change and notifies a student given the right to apply.<br>8.3 Archives or restores the selected organization. |
| 9. (For Department Head) Sends an invitation link to a member of the college office.<br>(For SAO) Sends an invitation link to a Department Head or to a member of the SAO office. | 9.1 Uses Send Invitation Link to create a single-use link that expires after 48 hours.<br>9.2 Mails the link when an email is given. |
| 10. (For a Department Head invited by the SAO) Accepts the invitation sent in step 9 by opening the link and entering the account details. | 10.1 Checks that the link is valid and unused and validates the details.<br>10.2 Creates the account with the Department Head role and signs the user in. |
| 11. The user navigates to the Profile page, edits the profile information and saves it. | 11.1 Displays the profile with the current account details.<br>11.2 Validates the details, requires the current password when the name or email changes, and displays a message if invalid.<br>11.3 Updates the profile and displays a confirmation. |
| 12. The Student files an application to register an organization with its documents, or resubmits a returned application. | 12.1 Checks that the Student was allowed to apply and that requirements are published.<br>12.2 Validates the organization details and one document for each requirement.<br>12.3 Stores the application as pending and notifies the Department Head. |
| 13. (For Department Head) Reviews the documents, comments, and endorses the application to the SAO or returns it with remarks.<br>(For SAO) Reviews the documents, comments, and approves, returns or rejects it. | 13.1 Displays the application, its documents and history.<br>13.2 Stores a comment without changing the status.<br>13.3 Stores the decision and notifies the applicant (and the SAO for an endorsement).<br>13.4 For an approval, creates the organization and an Organization Admin profile for the applicant. |
| 14. The user switches to another profile, such as the organization just approved. | 14.1 Lists the user's profiles and switches the session to the selected one when it and its organization are active. |
| 15. The Organization Admin navigates to User Management and selects an account operation (Register, Update, Deactivate, Import, or Class List Import). | 15.1 Displays the user management interface and the account records.<br>15.2 For Register, Update or Deactivate, displays the form with the existing account information.<br>15.3 For Import or Class List Import, checks every row and reports the result before any record is written. |
| 16. The Organization Admin enters or updates the account information. | 16.1 Validates the account details.<br>16.2 Checks for duplicates.<br>16.3 If invalid, displays a validation message. |
| 17. The Organization Admin assigns user roles, SBO positions and their switches, programs and sections, configures permissions, and saves the changes. | 17.1 Applies the selected role and position assignment.<br>17.2 Stores the venue booking and finance switches, programs and sections.<br>17.3 Configures the module permissions of an SBO Officer.<br>17.4 Stores the account, position and permission updates and records them in the audit log.<br>17.5 Displays a confirmation. |
| 18. (For SBO Officer or Organization Admin) Enrolls a member's fingerprint through the reader and confirms the member's consent. | 18.1 Uses the DigitalPersona fingerprint reader to capture four to eight samples.<br>18.2 Builds the template through the matching service and stores only the encrypted template.<br>18.3 Confirms that the fingerprint is enrolled. |

## Figure 22: Finance

| Field | Description |
|---|---|
| Use Case Name | Finance |
| Purpose | To record, budget, forecast, report and review finances, and to let students see their receipts and statement of account. |
| Triggering Actor | Treasurer, Organization Admin, Student, Department Head, SAO |
| Brief Description | The Treasurer and Organization Admin manage transactions, collections, student accounts, budgets, forecasts and reports, with wording from the Claude or Groq API. The Department Head and SAO review budgets and reports, the SAO sets the deadline, and the Student views receipts and statements. |
| Precondition | The system authenticates the user and grants access to the financial functions for the user's role. |
| Post-condition | Transaction records are stored, budget records are updated, insights and reports are generated, and the transaction history is displayed. |

Replaces: Record Financial Transactions; Manage Budget Allocation & Monitoring; Generate Financial Insights; View Transaction History

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin opens Financial Transactions and selects Income or Expense. | 1.1 Displays the transaction interface and loads records.<br>1.2 Displays the form and categories. |
| 2. The Treasurer or Organization Admin enters the transaction details and attaches the official receipt file, which an expense requires and an income may omit (Attach Receipt). | 2.1 Validates the details and any receipt file (JPG, PNG, WEBP or PDF up to 5 MB).<br>2.2 Refuses an expense with no receipt file.<br>2.3 Displays a message if invalid. |
| 3. The Treasurer or Organization Admin submits the transaction (Record Transactions and Ledger). | 3.1 Stores the receipt file, if one was attached, and records the transaction with a receipt number.<br>3.2 Updates the ledger and the linked budget.<br>3.3 Notifies the named payer that the receipt is available and displays a confirmation. |
| 4. The Treasurer or Organization Admin opens Transaction History, reviews the ledger and dashboard, filters the records and selects a transaction. | 4.1 Retrieves the organization's records and displays the ledger and category totals.<br>4.2 Filters the results by text, type, budget, event or dates.<br>4.3 Displays the selected transaction and its history. |
| 5. (Optional) The Treasurer or Organization Admin edits or archives a transaction and gives a reason. | 5.1 Validates the reason (at least five characters).<br>5.2 Saves the edit, or archives the entry and keeps its receipt, and adjusts the budget.<br>5.3 Logs the author, time and reason. |
| 6. (Optional) The Treasurer or Organization Admin exports the transaction records. | 6.1 Generates an Excel file or print-ready page. |
| 7. The Treasurer or Organization Admin records a collection with its amount and source (Manage Collections and Student Accounts). | 7.1 Validates the amount and source.<br>7.2 Stores it as pending, not yet in the ledger. |
| 8. The Organization Admin verifies a collection that someone else recorded. | 8.1 Refuses a collection that is not pending or is the user's own.<br>8.2 Marks it verified and posts its amount to the ledger as income. |
| 9. The Treasurer or Organization Admin records a remittance of a verified collection. | 9.1 Checks that the amount does not exceed the unremitted balance.<br>9.2 Stores the remittance. |
| 10. (Optional) The Organization Admin requests a cash advance, another approves and releases it, and repayments are recorded. | 10.1 Stores the request as pending and notifies the borrower of approval.<br>10.2 Posts the released amount to the ledger as an expense.<br>10.3 Posts each repayment as income and updates its status. |
| 11. The Treasurer or Organization Admin issues an invoice to a student, records its payments and reviews student debts. | 11.1 Validates the invoice, stores it and notifies the student.<br>11.2 Refuses a payment above the invoice balance, otherwise posts it as income and updates the invoice status.<br>11.3 Displays student debts. |
| 12. The Treasurer or Organization Admin navigates to Budget Management, previews the allocation for an amount, and creates or edits a budget (Manage Budgets and Get Advice). | 12.1 Displays the recommended allocation without saving it.<br>12.2 Validates the budget.<br>12.3 Stores a Treasurer's budget as a draft. |
| 13. The Organization Admin submits a draft or returned budget for approval. | 13.1 Sets the budget as pending and requests Department Head approval. |
| 14. The Department Head reviews the budget and approves it or returns it with remarks (Review Budgets and Reports). | 14.1 Requires remarks for a return.<br>14.2 Sets the budget as approved or returned and notifies the requester. |
| 15. The Treasurer or Organization Admin navigates to Financial Insights and requests a forecast of income and expenses (Forecast Income and Expenses). | 15.1 Loads financial records.<br>15.2 Generates next month's forecast by ordinary least squares on up to 12 months of data.<br>15.3 Stores the forecast and displays the forecast chart.<br>15.4 Sends the figures to the Claude or Groq API and displays its summary, or rule-based text if no model answers or a figure changes. |
| 16. The Treasurer or Organization Admin reviews budget monitoring and requests advice for the approved budget. | 16.1 Displays the budget utilization and remaining funds.<br>16.2 Calculates the safe spending limit and risk from the remaining balance and the current forecast, or the balance alone if none exists.<br>16.3 Sends the figures to the Claude or Groq API and displays its advice, or rule-based text if no model answers or a figure changes. |
| 17. The SAO sets the financial report deadline for all organizations (Set Report Deadline). | 17.1 Validates that the date is today or later.<br>17.2 Stores the deadline and logs it. |
| 18. The Treasurer or Organization Admin selects the report type, period and signatories, generates the report and reviews its checks (Generate Reports and Checks). | 18.1 Validates the selections.<br>18.2 Compiles the period's ledger, collections, remittances, forecast and budget advice, and saves a draft.<br>18.3 Displays the summary and checks, such as missing receipts and duplicates. |
| 19. (Optional) The Treasurer or Organization Admin requests an explanation of the report checks (Explain with AI). | 19.1 Sends the open findings to the Claude or Groq API to be ordered and worded.<br>19.2 Shows the rule-based list if no model answers.<br>19.3 Displays the explanation. |
| 20. (Optional) The Treasurer or Organization Admin exports the report. | 20.1 Generates a PDF or Excel file. |
| 21. The Organization Admin submits the financial report, with supporting files if any. | 21.1 Validates the supporting files.<br>21.2 Refuses the submission if the ledger changed after generation.<br>21.3 Sets the report as pending and creates the approval request. |
| 22. The Department Head reviews the report and approves or returns it with remarks; after approval the SAO does the same. | 22.1 Displays the summary and supporting files.<br>22.2 Records the Department Head approval and requests SAO approval.<br>22.3 Records the SAO approval as final.<br>22.4 Sets a returned report as returned and notifies the organization. |
| 23. The Student, Treasurer or Organization Admin opens the receipts and statement of account, and the Student also opens where fees go (View Receipts and Statement). | 23.1 Displays the user's receipts with PDFs.<br>23.2 Displays the statement of account with invoices, amount owed and paid.<br>23.3 Displays, for the Student, how the organization used the money. |

## Figure 23: Events and Attendance

| Field | Description |
|---|---|
| Use Case Name | Events and Attendance |
| Purpose | To allow organizations to propose, plan, schedule, record and review events, monitor budget usage and operational execution, and book venues, with approval by the Department Head and the SAO. |
| Triggering Actor | Organization Admin, SBO Officer, Student, Department Head, SAO |
| Brief Description | The Organization Admin uses Propose and Manage Events, Upload SAO Event Files and Generate and Confirm Event Plan. The Department Head and SAO use Review Events and Files. The Student, SBO Officer, Organization Admin and Department Head use View Calendar, RSVP and Attendance Summary. The SBO Officer and Organization Admin use Record Attendance, with Check In by Fingerprint and Confirm Student as an optional method, and Book Venue, which includes Check Venue Availability. The SAO uses Manage Venues and Bookings. |
| Precondition | The system authenticates the user and grants access to events. Recording attendance requires an approved or ongoing event. Fingerprint check-in requires a connected reader and an enrolled fingerprint. |
| Post-condition | Events, plans, attendance, venue bookings and approval decisions are stored, and calendar information and notifications are displayed. |

Replaces: Manage Events & Scheduling; Generate Event Plan & Workflow; Manage Event Operations; View Activity Calendar & Notifications

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin navigates to Event Management. | 1.1 Displays the event management interface with the event records. |
| 2. The Organization Admin proposes an event by entering the event information. | 2.1 Validates the event details, venue, budget and semester dates.<br>2.2 Stores the event as planning and submits it to the Department Head. |
| 3. The Organization Admin schedules activities. | 3.1 Validates that the end follows the start within the semester.<br>3.2 Updates the event schedule. |
| 4. The Organization Admin assigns event personnel. | 4.1 Retrieves the active members not yet on the event team.<br>4.2 Stores the personnel assignment. |
| 5. The Organization Admin uploads the SAO event files when SAO requirements apply. | 5.1 Displays the SAO requirement checklist.<br>5.2 Stores the files, and returns the event to the Department Head when they were added after its approval. |
| 6. The Department Head reviews the event and its files, then approves or returns it. | 6.1 Retrieves the submitted event and its files.<br>6.2 Stores the decision, with remarks when returned, and notifies the requester. |
| 7. The Organization Admin sends the approved event to the SAO. | 7.1 Refuses to send the event until the Department Head has approved it.<br>7.2 Sends the event to the SAO for review. |
| 8. The SAO reviews the event files, then clears the event or returns it. | 8.1 Retrieves the event and its files.<br>8.2 Stores the decision, refusing it until the Department Head has approved, sets a cleared event to approved and notifies the organization members. |
| 9. The Organization Admin navigates to Event Planning and selects an event. | 9.1 Displays the event planning interface and loads the event information.<br>9.2 Loads the event requirements and planning options. |
| 10. The Organization Admin requests plan generation. | 10.1 Generates the event timeline, workflow phases and task checklist using Claude, or Groq when it is unavailable.<br>10.2 Saves the plan as a pending draft. |
| 11. The Organization Admin reviews the generated plan, confirms it into tasks or discards it, and views the plan history. | 11.1 Displays the recommended resources and the generated plan.<br>11.2 On confirmation, validates the deadlines and assigned officers and creates the tasks.<br>11.3 On discard, creates no tasks.<br>11.4 Displays the saved plan versions, newest first. |
| 12. The SAO maintains the venue list. | 12.1 Retrieves the venue list.<br>12.2 Stores the venue changes and refuses to delete a venue with bookings. |
| 13. The Organization Admin or SBO Officer browses venues, checks availability and books a venue for a time on one day. | 13.1 Displays the active venues and their booked slots.<br>13.2 Validates the position, the 5:00 AM to 10:00 PM window and overlaps.<br>13.3 Stores the booking as pending and notifies the SAO. |
| 14. The SAO reviews a venue booking and approves it or returns it. | 14.1 Retrieves the pending bookings.<br>14.2 Refuses an approval that overlaps a booking approved meanwhile.<br>14.3 Stores the review and notifies the requesting organization. |
| 15. The Organization Admin or SBO Officer withdraws a booking. | 15.1 Marks a pending or not yet started approved booking as withdrawn. |
| 16. The user navigates to the Activity Calendar and selects a scheduled activity. | 16.1 Displays the activity calendar interface.<br>16.2 Loads the events of the role: all for the Organization Admin, approved, ongoing and completed for the others, and also submitted for the Department Head.<br>16.3 Displays the activity details and notifications, including the event reminder. |
| 17. The Student, SBO Officer, Organization Admin or Department Head registers for an event or cancels it. | 17.1 Checks that the event is approved, not started and has capacity.<br>17.2 Stores the registration, or marks it cancelled before the event starts. |
| 18. The Organization Admin or SBO Officer navigates to Event Operations. The SBO Officer monitors budget usage; the Organization Admin reviews operational execution and participation records. | 18.1 Displays the event operation interface.<br>18.2 Loads the attendance, participation and budget records. |
| 19. The SBO Officer or Organization Admin records a participant as present, late, excused or absent. | 19.1 Validates that the event is approved or ongoing and the member belongs to the organization.<br>19.2 Refuses a duplicate check-in.<br>19.3 Stores the attendance record and marks the registration as attended for a present or late record. |
| 20. Optionally, the Organization Admin or SBO Officer scans a student's fingerprint and confirms the identified student. | 20.1 Accepts a fingerprint scan from the connected reader for an approved or ongoing event.<br>20.2 Matches the scan against enrolled fingerprints and displays the identified student.<br>20.3 Accepts the confirmation within the time limit.<br>20.4 Stores the check-in, or the check-out time of a student already checked in. |
| 21. The Organization Admin or SBO Officer verifies event participation, and the Organization Admin reviews operational execution. | 21.1 Displays the attendance counts of present, late, excused and absent.<br>21.2 Displays the registration summary, task completion and budget utilization (allocated, spent and remaining). |
| 22. The Student, SBO Officer, Organization Admin or Department Head views the attendance summary. | 22.1 Retrieves the attendance records in the scope of the role.<br>22.2 Displays the attendance rate (Student), counts (Department Head) or records (SBO Officer and Organization Admin). |
| 23. The Organization Admin monitors and updates the event status. | 23.1 Retrieves the event progress and displays the monitoring information.<br>23.2 Validates and stores the status change, and releases the venue booking of a cancelled event. |

## Figure 24: Elections and Voting

| Field | Description |
|---|---|
| Use Case Name | Elections and Voting |
| Purpose | To allow the Organization Admin to set up and administer elections, the Department Head to approve or return them, eligible users to file candidacies and vote once only, and authorized users to view, report, and settle the results. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The Organization Admin uses Manage Election and Ballot to create an election with its positions, submit it for approval, add partylists and candidates where the election has no filing period, finalize the ballot, and suspend, resume, or cancel it. The Department Head uses Approve or Return Election. The Student, SBO Officer, and Organization Admin use File Candidacy or Partylist, and the Organization Admin uses Screen Candidates and Partylists. The SBO Officer and Organization Admin use Monitor Voters and Turnout, which never shows who voted for whom. The Student, SBO Officer, and Organization Admin use Cast Vote, which includes Check One Vote per Position and Issue Vote Receipt, and View Election Results, which Run Runoff or Resolve Tie extends. |
| Precondition | The system authenticates and authorizes the user for the action. The system activates the elections and confirms that voters are eligible. Results exist only after voting closes. |
| Post-condition | The election records are created or updated, approved or returned, and the votes are validated and recorded. The election results are counted and published, and any runoff or tie is settled. |

Replaces: Manage Elections, Conduct Voting & Validation, Generate Election Results

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin navigates to Election Management. | 1.1 Displays the election management interface.<br>1.2 Loads election records. |
| 2. The Organization Admin enters the election information, schedule, rules, and positions. | 2.1 Validates the election details and the schedule.<br>2.2 Stores the election and its positions as a draft. |
| 3. The Organization Admin submits the election for approval. | 3.1 Checks that the required dates, rules, letter, and positions are present.<br>3.2 Sends the approval request to the Department Head. |
| 4. The Department Head approves the election request, or returns it with remarks. | 4.1 Requires remarks for a return.<br>4.2 Records the decision and notifies the Organization Admin.<br>4.3 For an approval, sets the election as upcoming. |
| 5. The Organization Admin adds partylists and candidates to an election that has no filing period. | 5.1 Stores each partylist for the organization.<br>5.2 Checks that the candidate belongs to the organization, is not already a candidate, and that the ballot is not locked.<br>5.3 Stores the candidate with the chosen position and partylist. |
| 6. The Student, SBO Officer, or Organization Admin files a candidacy, or a partylist slate with its members, with the required documents, and submits it for screening. | 6.1 Checks that filing is open and that each candidate is an eligible voting member.<br>6.2 Stores the application as a draft, or the partylist slate with its members.<br>6.3 On submission, marks the application as pending review and notifies the Organization Admins. |
| 7. The Organization Admin screens each application and approves it, asks for a correction, or rejects it, with notes. | 7.1 Requires notes for a correction or a rejection.<br>7.2 Records the decision and, for an approval, creates the official candidate record.<br>7.3 Notifies the applicant. |
| 8. The Student, SBO Officer, or Organization Admin withdraws an application, including one already approved, before voting opens. | 8.1 Checks that voting has not opened.<br>8.2 Marks the application as withdrawn and removes any candidate record made from it. |
| 9. The Organization Admin finalizes the ballot of an election without a filing period. | 9.1 Checks that the election is approved and that every position has a candidate.<br>9.2 Records the finalization, which locks the ballot. |
| 10. The Organization Admin suspends, resumes, or cancels the election, giving a reason for a suspension or a cancellation. | 10.1 Checks that the change is allowed for the state of the election.<br>10.2 Applies and records the change and notifies the Department Head and the Organization Admins. |
| 11. The Student, SBO Officer, or Organization Admin navigates to Voting. | 11.1 Displays the active election information.<br>11.2 Loads the candidate records by position.<br>11.3 Refuses a user who is not on the voter list. |
| 12. The Student, SBO Officer, or Organization Admin selects the preferred candidates, or skips a position. | 12.1 Checks that the choices for each position stay within its vote limit (one vote for a single-seat position). |
| 13. The Student, SBO Officer, or Organization Admin reviews the vote selection. | 13.1 Displays the vote summary.<br>13.2 Requests confirmation. |
| 14. The Student, SBO Officer, or Organization Admin submits the vote. | 14.1 Validates voter eligibility and checks for a vote already cast in the open round.<br>14.2 Records the ballot, and the votes separately with no link to the voter.<br>14.3 Issues the vote receipt reference. |
| 15. The Student, SBO Officer, or Organization Admin reviews the voting status. | 15.1 Displays the submission confirmation with the receipt.<br>15.2 Shows the recorded receipt to a voter who returns after voting. |
| 16. The SBO Officer or Organization Admin monitors the voters and the turnout. | 16.1 Counts the eligible voters and the ballots cast.<br>16.2 Displays the voter roster with the has-voted flag and the turnout, but never who voted for whom. |
| 17. The Organization Admin navigates to Election Results after voting closes. | 17.1 Counts the submitted votes for each candidate, without reading who cast them.<br>17.2 Displays the outcome for each position: winners, a runoff required, or a tie pending. |
| 18. The Organization Admin schedules a runoff for the tied positions. | 18.1 Validates the runoff dates against the current time, each other, and the semester.<br>18.2 Stores the runoff schedule and notifies the voting members.<br>18.3 Accepts runoff ballots, limited to the tied candidates, through the same voting steps. |
| 19. The Department Head or SAO resolves a tie that the runoff did not break, choosing the winners and giving an explanation. | 19.1 Checks that the position awaits a tie decision and that exactly the open seats are chosen from the tied candidates.<br>19.2 Records the winners, rule, explanation, reviewer, and time. |
| 20. The Student, SBO Officer, Organization Admin, Department Head, or SAO navigates to Election Results once they are released. | 20.1 For an election with a filing period, publishes the results at the scheduled time and notifies the voting members; until then only the Organization Admin sees them. An election without one shows its results at close, with no notice, unless the Organization Admin holds them back.<br>20.2 Displays the final results for each position, with the votes, the winners, the runoff outcome, and any tie resolution. |
| 21. The SBO Officer or Organization Admin requests an election report on screen or as a PDF. | 21.1 Builds the report (candidates, screening, partylists, participation, canvassing, results, or audit), and refuses the canvassing and results reports until voting closes and, for an officer, until the results are released.<br>21.2 Records the export in the audit trail and returns the report. |

## Figure 25: Merchandise and Orders

| Field | Description |
|---|---|
| Use Case Name | Merchandise and Orders |
| Purpose | To allow the management of merchandise items, stock and GCash payment details, and the placing, payment verification, tracking, claiming, analysis and export of merchandise orders. |
| Triggering Actor | Student, SBO Officer, Organization Admin |
| Brief Description | The Organization Admin manages merchandise items and stock, reviews the stock audit history, and sets the GCash payment details by uploading the QR code. The Student, SBO Officer and Organization Admin place and track orders, and the system checks stock before it accepts an order. The user who placed the order may submit a GCash payment proof or cancel the order while it is pending. The SBO Officer and Organization Admin verify the payment, update the order, and release the merchandise after the system verifies the claim token. They also review order analytics and the audit history and export the orders. |
| Precondition | The system authenticates the user and grants access to the merchandise and order functions of the user's role. The system maintains merchandise records. |
| Post-condition | The system successfully updates merchandise, stock, order, payment and claim records. |

Replaces: Manage Inventory; Manage Orders & Fulfillment; Generate Claim Tokens

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin navigates to Inventory Management to Manage Items and Stock. | 1.1 Displays inventory management interface.<br>1.2 Loads merchandise inventory records. |
| 2. The Organization Admin reviews inventory availability and the audit history of stock adjustments. | 2.1 Retrieves inventory information.<br>2.2 Displays current stock levels.<br>2.3 Displays the audit history of the selected item's stock adjustments. |
| 3. The Organization Admin selects an inventory operation (Add, Update, or Adjust). | 3.1 Displays inventory modification options.<br>3.2 Retrieves selected inventory details. |
| 4. The Organization Admin enters inventory changes. | 4.1 Validates inventory information.<br>4.2 Updates merchandise stock records. |
| 5. The Organization Admin confirms inventory updates. | 5.1 Saves inventory changes and records them in the audit history.<br>5.2 Displays successful inventory update confirmation. |
| 6. The Organization Admin uploads the GCash QR code image to Set GCash Payment Details. | 6.1 Validates that the file is a JPEG, PNG or WebP image of at most 5 MB.<br>6.2 Saves the QR code as the organization's GCash payment details and records the change in the audit log. |
| 7. The user navigates to Merchandise Orders to Place and Track Order. | 7.1 Displays merchandise ordering interface.<br>7.2 Loads available merchandise records. |
| 8. The user selects a merchandise item, a variant if any, a quantity and a payment method (cash or GCash), and adds the item to the order. | 8.1 Retrieves selected merchandise details.<br>8.2 Keeps the quantity within the available stock and refuses a quantity above it. |
| 9. The user reviews order information. | 9.1 Displays order summary.<br>9.2 Displays fulfillment details. |
| 10. The user confirms the order, and for a GCash order enters the 13-digit reference number and attaches the payment proof image. | 10.1 For a GCash order, requires the 13-digit reference number and the payment proof image.<br>10.2 Performs Check Stock: rejects an item no longer offered, a third unpaid order for the item, or a quantity above the available stock of the item or its variant.<br>10.3 Records the merchandise order as pending, reserves the ordered units in stock and generates a 16-character claim token, hidden until the payment is verified.<br>10.4 Sets the fulfillment status to pending and notifies the SBO Officers and Organization Admins to verify the payment. |
| 11. (Optional) The user who placed the order submits the 13-digit GCash reference number and the payment proof image (Submit GCash Proof). | 11.1 Validates that the organization has a GCash QR code, the reference number is unique and the order is still pending.<br>11.2 Records the reference number and payment proof on the order and notifies the SBO Officers and Organization Admins. |
| 12. (Optional) The user who placed the order cancels it (Cancel Order). | 12.1 Validates that the order is pending with no payment proof or review in progress.<br>12.2 Records the cancellation and returns the reserved units to stock. The order then ends. |
| 13. The SBO Officer or Organization Admin reviews the submitted orders that were not cancelled and verifies the payment (Verify Payment and Update Order). | 13.1 Retrieves pending order records and the payment proof of the selected order.<br>13.2 Validates that the amount equals the order total and that a GCash order has its reference and proof.<br>13.3 Sends a payment verified by an SBO Officer to the Organization Admin for approval.<br>13.4 On approval, sets the order status to paid, issues the receipt and notifies the user who placed the order that the claim token is ready.<br>13.5 On rejection with remarks, sets the status to cancelled, returns the reserved units to stock and notifies that user. |
| 14. The user who placed the order tracks it and sees the order and its claim token. | 14.1 Displays order progress.<br>14.2 Displays the claim token of the order once the order is paid or claimed, and withholds it before then.<br>14.3 Displays when an unpaid order lapses. |
| 15. The SBO Officer or Organization Admin navigates to Claim Token Management to handle Claim Order by Token. | 15.1 Displays claim token interface.<br>15.2 Loads the paid orders that are eligible for release. |
| 16. The SBO Officer or Organization Admin enters the claim token of the order, or selects a paid order from the list. | 16.1 Performs Verify Token: checks that the token has 16 letters or digits and belongs to an order of the organization.<br>16.2 Rejects a token that is unknown, already used, or tied to an order that is not paid.<br>16.3 Retrieves the order with its purchaser and receipt. |
| 17. The SBO Officer or Organization Admin reviews the order details. | 17.1 Displays the purchaser's school ID, the items and the receipt of the order.<br>17.2 Displays the instruction to check the school ID and items with the purchaser before release. |
| 18. The SBO Officer or Organization Admin confirms the release of the merchandise. | 18.1 Marks the order as claimed and records the releasing user and time in the order and audit history.<br>18.2 Notifies the user who placed the order that the order was released.<br>18.3 Displays successful claim confirmation. |
| 19. The SBO Officer or Organization Admin navigates to View Order Analytics and Export to review order analytics. | 19.1 Retrieves the orders of the organization with the selected filters.<br>19.2 Displays the order analytics: counts of pending, unclaimed and cancelled orders, the total collected, the outstanding balance, and purchasers grouped by purchase status. |
| 20. The SBO Officer or Organization Admin selects an order to review its audit history. | 20.1 Retrieves the audit entries of the selected order.<br>20.2 Displays them, newest first. |
| 21. The SBO Officer or Organization Admin exports the orders. | 21.1 Generates a CSV file of the filtered orders with buyer, item, payment, review and release details.<br>21.2 Downloads the file. |

## Figure 26: Tasks

| Field | Description |
|---|---|
| Use Case Name | Tasks |
| Purpose | To allow the creation, assignment, delegation, tracking and status updating of operational responsibilities, including AI-assisted delegation recommendations based on workload and organizational factors. |
| Triggering Actor | Organization Admin, SBO Officer |
| Brief Description | The Organization Admin can Create and Assign Tasks, where Get Delegation Recommendation will Rank Officers by Weighted Score and Notify Assignee sends an in-app notification to the chosen officer. Explain Ranking can then show the ranking in plain words, and Create Tasks from Event Plan can create tasks when a generated event plan is confirmed. The Organization Admin can Edit and Track Tasks (edit, delete, track progress) to review progress, deadlines and completion. The Organization Admin and the SBO Officer can View and Update Task Status on the task board, where officers see only their own tasks. |
| Precondition | The system authenticates the user, grants access to the Tasks module and maintains task and personnel records. |
| Post-condition | The system successfully creates, assigns, updates or displays task records and progress information. |

Replaces: Manage Tasks; Assign & Delegate Tasks (AI-Assisted); Monitor Task Progress

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin navigates to Task Management. | 1.1 Displays the task board.<br>1.2 Loads the organization's task records. |
| 2. The Organization Admin selects New task. | 2.1 Displays the task form.<br>2.2 Loads the active officers and their positions. |
| 3. The Organization Admin enters the task details, such as title, description, priority, deadline and related event. | 3.1 Clears any earlier officer ranking when the title, category or required position changes.<br>3.2 Enables Review officer recommendation once a title is entered. |
| 4. The Organization Admin selects Review officer recommendation (Get Delegation Recommendation). | 4.1 Retrieves the workload and task history of each active officer.<br>4.2 Excludes officers who are inactive or already at the open task limit.<br>4.3 Ranks the remaining officers by weighted score of position fit, workload, performance and recency (Rank Officers by Weighted Score).<br>4.4 Displays the ranked officers with their scores and marks the highest as Recommended. |
| 5. The Organization Admin selects an officer from the ranking and creates the task (Create and Assign Tasks). | 5.1 Validates the task information (deadline today or later, related event and organization links).<br>5.2 Displays a validation message if invalid.<br>5.3 Checks that the selected officer is eligible for the task.<br>5.4 Stores the task with the officer's scores and a plain-words explanation note, using the standard note instead when the written wording changes any score.<br>5.5 Records the assignment in the audit log and the task's progress history.<br>5.6 Sends an in-app notification to the officer (Notify Assignee).<br>5.7 Displays a confirmation that the task was created and assigned. |
| 6. (Optional) The Organization Admin opens the Suggested officers view and the full officer ranking (Explain Ranking). | 6.1 Displays each officer's scores, the weights and the plain-words explanation from the ranking saved with the task. |
| 7. (Optional) The Organization Admin reviews the to-do list of a generated event plan, chooses an officer for each task and confirms it (Create Tasks from Event Plan). | 7.1 Validates the due dates, task order and each officer's eligibility and open task limit.<br>7.2 Creates the tasks with each officer's scores.<br>7.3 Sends an in-app notification to each assigned officer.<br>7.4 Displays a confirmation that the tasks were saved and assigned. |
| 8. The Organization Admin selects a task to edit (Edit and Track Tasks). | 8.1 Displays the task form.<br>8.2 Retrieves the task information. |
| 9. The Organization Admin enters the changes and submits the task information. | 9.1 Validates the task information.<br>9.2 Displays a validation message if invalid.<br>9.3 Stores the changes.<br>9.4 If the officer was changed, checks eligibility, stores the new scores and notifies the new officer.<br>9.5 Displays a confirmation that the task was updated. |
| 10. (Optional) The Organization Admin selects a task to delete. | 10.1 Asks for confirmation, stating that the task and its progress history will be deleted. |
| 11. (Optional) The Organization Admin confirms the deletion. | 11.1 Deletes the task and its progress history and records the deletion in the audit log.<br>11.2 Displays a confirmation that the task was deleted. |
| 12. The Organization Admin selects a task to track. | 12.1 Retrieves the task status and progress updates.<br>12.2 Displays the progress details. |
| 13. The Organization Admin opens Officer progress. | 13.1 Retrieves the task records of each officer.<br>13.2 Displays, for each officer, the tasks completed out of the tasks assigned and each task's status. |
| 14. The Organization Admin reviews deadlines and completion records. | 14.1 Displays the completion percentage.<br>14.2 Highlights overdue tasks, which are tasks whose deadline has passed without completion. |
| 15. (Optional) The Organization Admin exports the tasks. | 15.1 Generates a spreadsheet of the tasks that match the current filters, with status, progress and deadline.<br>15.2 Downloads the file. |
| 16. The Organization Admin or SBO Officer opens the task board and updates the status and progress of a task (View and Update Task Status). | 16.1 Displays the task board (for the SBO Officer, only the officer's own tasks).<br>16.2 Validates that the user may update the task, that the new status is allowed and that any earlier task it depends on is completed.<br>16.3 Stores the status, progress and note and adds an entry to the progress history.<br>16.4 Notifies the Organization Admins when an officer made the update.<br>16.5 Displays the updated task on the board. |

## Figure 27: Announcements and Notifications

| Field | Description |
|---|---|
| Use Case Name | Announcements and Notifications |
| Purpose | To allow authorized users to write, approve, publish and view announcements, and to allow every role to receive and manage notifications. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | SBO Officers, Organization Admins and Department Heads use Write and Edit Announcement to create, edit or delete announcements, and may use Generate AI Draft (which includes Check Daily Quota) to prepare the text. An SBO Officer uses Submit Announcement for Approval, and an Organization Admin uses Approve and Publish Announcement to publish it (a submission is never approved by the user who submitted it). The SAO uses Publish Official Announcement to send an announcement to chosen organizations, departments or roles, now or on a schedule. Students, SBO Officers, Organization Admins and Department Heads use View Feed and React to read announcements and react to them. All five roles use View Notifications and Preferences to read and manage notifications, and Open Linked Page to reach the page a notification points to. |
| Precondition | The user is authenticated and has access to the announcements or notifications module. |
| Post-condition | The system successfully saves, submits, approves or publishes announcement records, displays announcements and notifications, and records reactions, read status and notification preferences. |

Replaces: Manage Announcements, View Announcements

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The SBO Officer, Organization Admin or Department Head chooses Write and Edit Announcement. | 1.1 Displays the announcement management interface.<br>1.2 Loads the existing announcement records that the user may manage. |
| 2. (For Organization Admin) Creates organization-wide announcements.<br>(For Department Head) Chooses one organization of the college, or all of them, to announce to.<br>(For SBO Officer) Creates operational announcements. | 2.1 Opens the announcement creation form.<br>2.2 For the Department Head, lists the active organizations of the college.<br>2.3 For the SBO Officer, withholds publication until an Organization Admin approves the announcement. |
| 3. The user enters the announcement title, text, audience and category, or edits an existing announcement. | 3.1 Validates the announcement details.<br>3.2 Displays a validation message if the details are invalid. |
| 4. (Optional) The user requests a draft through Generate AI Draft, using the title, audience and instructions already entered. | 4.1 Runs Check Daily Quota and refuses the request with a message when the user has used the daily draft allowance.<br>4.2 Sends the details to the Claude or Groq API, or builds a template draft when neither returns usable text, and displays the draft text for the user to review. |
| 5. The user reviews or edits the text and configures the announcement visibility. | 5.1 Applies the visibility settings: the audience role and the pinned and important marks.<br>5.2 Saves the announcement record, and links an accepted AI draft to it. |
| 6. (For Organization Admin and Department Head) Publishes the announcement.<br>(For SBO Officer) Chooses Submit Announcement for Approval. | 6.1 For the Organization Admin and Department Head, publishes the announcement and sends a notification to each active member of the chosen audience.<br>6.2 For the SBO Officer, marks the announcement as pending and records an approval request in the officer's name; nothing is published or sent yet. |
| 7. The Organization Admin chooses Approve and Publish Announcement for a pending announcement. | 7.1 Finds the pending approval request and refuses the approval if the Organization Admin is the user who submitted it.<br>7.2 Marks the request as approved, publishes the announcement and notifies the officer that it was approved.<br>7.3 Sends a notification to each active member of the chosen audience. |
| 8. The user chooses Delete for an announcement. | 8.1 Deletes the announcement record, its approval request and its image. |
| 9. The SAO chooses Publish Official Announcement, enters the title and text, and selects the organizations, departments or roles that will receive it. | 9.1 Validates the details and refuses an audience of selected organizations or departments with none chosen.<br>9.2 Builds the recipient list from the selected organizations, departments or roles. |
| 10. The SAO chooses to publish now or on a scheduled date. | 10.1 Publishes the official announcement and sends a notification to each recipient, or holds it until the scheduled time and then sends the notifications. |
| 11. The Student, SBO Officer, Organization Admin or Department Head chooses View Feed and React by opening the Announcements page. | 11.1 Displays the announcement interface.<br>11.2 Loads the available announcements.<br>11.3 Once the announcements are loaded, records a view for each one listed, once per visit to the page. |
| 12. (For Student) Reviews published announcements.<br>(For SBO Officer and Organization Admin) Reviews the published announcements of the organization.<br>(For Department Head) Reviews the published announcements of the organizations of the college. | 12.1 Retrieves for the Student the published announcements of the audience and of the official announcements addressed to the Student.<br>12.2 Retrieves for the Organization Admin and SBO Officer the published and approved announcements of the organization that are addressed to all or to their role, leaving out drafts and pending ones.<br>12.3 Retrieves the published announcements of the college's organizations for the Department Head. |
| 13. The user searches the announcements, or filters them by category or date range. | 13.1 Searches the announcements by title, text and author name, and applies the category and date filters.<br>13.2 Retrieves the matching announcements, newest first, one page at a time. |
| 14. The user reviews the announcement content. | 14.1 Displays the announcement's title, posted date and text, and its source organization when the list mixes organizations.<br>14.2 Displays the announcement's image, if it has one. |
| 15. (Optional) The user reacts to an announcement. | 15.1 Stores the reaction and returns the updated reaction count. |
| 16. The Student, SBO Officer, Organization Admin, Department Head or SAO chooses View Notifications and Preferences. | 16.1 Displays the user's notification list, newest first, with the unread count, leaving out the types the user has muted. |
| 17. The user marks a notification, or all notifications, as read. | 17.1 Updates the read status of the notification. |
| 18. The user chooses which notification types to mute: announcements, events, elections or merchandise. | 18.1 Validates and saves the notification preferences. |
| 19. The user selects a notification to use Open Linked Page. | 19.1 Marks the notification as read and opens the page it points to for the user's role, or displays the full message when it has no page. |

## Figure 28: Approvals and Records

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
| 2. (For SAO) Selects Manage Academic Years and Semesters, creates an academic year and its semesters, and activates a semester. | 2.1 Checks that the dates do not overlap and that each semester lies inside its year, then saves them.<br>2.2 On activation, refuses a semester that has not started or a current semester with an election upcoming or open; otherwise completes the current semester with a snapshot and activates the chosen one. |
| 3. (For SAO) Opens Manage Semester Compliance and adds a requirement type with a deadline and a template file or link. | 3.1 Saves the requirement type under the active semester, refuses a deadline outside it, and notifies the administrators of every student organization. |
| 4. (For Organization Admin) Selects Draft with AI to draft the semester narrative. | 4.1 Gathers what the system recorded for the organization that semester, has Claude or Groq write the narrative, or uses a template when neither responds, and displays it for editing, logging it as an AI output without attaching it to the requirement. |
| 5. (For Organization Admin) Uploads the document for a requirement type. | 5.1 Checks the file and that the semester is open, stores it as submitted, replacing an earlier unapproved file, and notifies the SAO. |
| 6. (For Organization Admin, Department Head and SAO) Opens Manage Semester Compliance to see the status of the semester documents. | 6.1 Displays each requirement type with its deadline and status, for the user's organization or each organization in scope for the Department Head and SAO. |
| 7. (For Department Head and SAO) Selects Send Compliance Reminder for an organization and a requirement type and writes the message. | 7.1 Refuses a requirement already approved; otherwise publishes the reminder as an announcement and notifies the organization's members. |
| 8. (For SAO) Selects a submitted document, selects Draft with AI for the review note, and approves or returns the document. | 8.1 Has Claude or Groq write the note from the document's facts and the reviewer's marks, or uses a template when neither responds.<br>8.2 Requires remarks for a return, saves the decision and notifies the organization's administrators. |
| 9. (For Organization Admin) Selects a request type (budget, event, election or financial report) and completes its form. | 9.1 Saves the record and creates an approval request for the Department Head, who approves these four types. |
| 10. (For Organization Admin) Opens the submitted requests to track them. | 10.1 Displays the organization's requests with status, remarks and reviewer. |
| 11. (For Organization Admin, Department Head and SAO) Opens the requests awaiting review (the Organization Admin reviews announcements and payments). | 11.1 Displays the pending requests for the user's approving role with each record's details. |
| 12. (For Department Head and SAO) Marks each file of an event request as accepted. | 12.1 Saves each mark at once, and refuses a request that is not pending or belongs to a closed semester. |
| 13. (For Organization Admin, Department Head and SAO) Selects Draft with AI for the review note, then approves or returns the request. | 13.1 Drafts the review note as in 8.1.<br>13.2 Requires remarks for a return; otherwise saves the decision, applies it to the record and notifies the requester. |
| 14. (For Organization Admin) Opens Prepare and Acknowledge Handover. | 14.1 Displays the six handover items (finance, events, tasks, records, election results and compliance) with their status.<br>14.2 Displays the renewal checklist with status, deadline and progress. |
| 15. (For Organization Admin) Selects Draft with AI for a handover note, edits it, and saves the item. | 15.1 Drafts the note from the term's recorded figures with Claude or Groq, or from a template when neither responds.<br>15.2 Refuses an acknowledged item; otherwise saves it as prepared and notifies the incoming officers. |
| 16. (For the incoming Organization Admin) Acknowledges a prepared item. | 16.1 Accepts only an incoming officer whose term has started, once per item, marks it acknowledged and notifies the officer who prepared it. |
| 17. (For SAO) Selects Open Clearance Period, enters the year, title, required signatories and deadline, and later syncs the students. | 17.1 Creates the period, adds one signature line per required signatory for each active student and notifies the students.<br>17.2 On sync, adds lines for active students who joined later and refuses a closed period. |
| 18. (For Organization Admin, Department Head and SAO) Signs the clearance.<br>(For Student) Views own clearance. | 18.1 Displays the lines waiting for the user's signatory role.<br>18.2 Saves the line as cleared, or held or reopened with remarks, and notifies the student.<br>18.3 Displays each of the student's clearance periods with the status of every signature. |
| 19. (For Student) Opens File and Update Grievances and files a grievance addressed to an organization or the SAO, optionally anonymous. | 19.1 Classifies category and urgency with the AI service, or a keyword rule when it is unavailable, stores the grievance and notifies the SAO and, if addressed to an organization, its administrators.<br>19.2 Displays the student's own grievances. |
| 20. (For Organization Admin and SAO) Opens the grievances and updates one to under review, resolved or dismissed. | 20.1 Lists the grievances of the Organization Admin's organization, or all for the SAO.<br>20.2 Accepts only an allowed status change, requires remarks for resolved or dismissed, saves it and notifies the student. |
| 21. (For Organization Admin and SAO) Opens View Audit Trail, searches the log and exports it. | 21.1 Displays ten entries per page, for the user's organization or all organizations for the SAO, filtered by the search.<br>21.2 Exports the same filtered log as a CSV file. |
| 22. (For SAO) Closes the active semester by typing its name, and closes the academic year once both semesters are complete. | 22.1 Refuses the semester while an election is upcoming or open; otherwise saves a snapshot and completes it.<br>22.2 Closes the academic year only when it is current and both semesters are completed. |

## Figure 29: AI Assistance

| Field | Description |
|---|---|
| Use Case Name | AI Assistance |
| Purpose | To allow signed-in users to ask the AI assistant, confirm the actions it proposes, and obtain AI-generated drafts, event plans, and explanations of finance and ranking results. |
| Triggering Actor | Signed-in User, Organization Admin, Department Head, SAO |
| Brief Description | The Signed-in User uses Ask AI Assistant after the system obtains consent through Accept Privacy Consent, uses Propose and Confirm Actions to confirm or cancel the actions the assistant proposes, and uses Record Output Outcome to mark an AI output as accepted, edited, or discarded. The Organization Admin and the Department Head use Draft Announcements and Notes. The Organization Admin uses Generate Event Plans. The Organization Admin, the Department Head, and the SAO use Explain Finance and Ranking Results, which relies on Compute Forecast, Budget Rules and Ranking. Draft Announcements and Notes, Generate Event Plans, and Explain Finance and Ranking Results rely on Generate Text with Claude or Groq. |
| Precondition | The user is signed in. |
| Post-condition | The assistant has answered the user's questions. Each action the assistant proposed is either confirmed and carried out or cancelled. Each draft, event plan, or explanation the user requested is generated and stored, and an outcome is recorded for each review note, semester narrative, handover note, or report-check explanation the user marked. |

Replaces: none (new in this version of the system)

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Signed-in User opens the AI assistant. | 1.1 Checks whether the user has accepted the current Data Privacy Notice. If not, withholds the assistant and displays the notice. |
| 2. The Signed-in User ticks the agreement box to accept the notice. | 2.1 Validates the acceptance, stores the time and the notice version, records an audit entry, and opens the chat. |
| 3. The Signed-in User asks a question and may attach a JPG, PNG, or WebP photo or a PDF of up to 5 MB. | 3.1 Validates the question and the file.<br>3.2 Stores them in the user's conversation and displays the answer in the chat. |
| 4. The Signed-in User rates an answer as helpful or not helpful. | 4.1 Stores the rating on that answer. |
| 5. The Signed-in User reopens an earlier conversation or saves a memory for the assistant. | 5.1 Displays the user's own saved conversations and the chosen one, or stores the memory if the user has not reached the memory limit. |
| 6. The Signed-in User asks the assistant to do something in the system. | 6.1 Displays the proposed action as a card with the fields to be filled and a status of awaiting confirmation, and sets an expiry time. |
| 7. The Signed-in User confirms or cancels the proposed action. | 7.1 On confirmation, validates the fields, carries out the action, and displays the result. On cancellation, changes nothing and displays "Cancelled. Nothing was changed." If the card was already answered, displays that the request is no longer waiting for confirmation. If the card has expired, marks it expired and displays that the request expired and that the user should ask again if it is still wanted. |
| 8. The Organization Admin or the Department Head requests a draft of an announcement or a review note. | 8.1 Generates the draft with Claude first and Groq as the fallback, and uses a plain template if neither answers.<br>8.2 Stores the draft as pending and displays it for editing. |
| 9. The Organization Admin requests a draft of a semester narrative or a handover note. | 9.1 Gathers the facts recorded for the term and generates the draft with Claude first and Groq as the fallback, or from a template if neither answers.<br>9.2 Stores the draft as pending and displays it for editing. |
| 10. The Organization Admin requests an event plan for an event. | 10.1 Checks that the event is not cancelled and starts at least five minutes from now.<br>10.2 Generates the event plan with Claude first and Groq as the fallback, and stores and displays it. |
| 11. The Organization Admin, the Department Head, or the SAO asks for an explanation of the checks on a financial report. | 11.1 Collects the open findings of the report and generates an explanation with Claude first and Groq as the fallback, without adding or dropping a finding.<br>11.2 Stores the explanation as pending and displays it. |
| 12. The Signed-in User sends a review note, a semester narrative, a handover note, or a report-check explanation as it is, edits it first, or discards it. | 12.1 Checks that the output is of one of these four kinds and was requested by the user.<br>12.2 Compares the final text with the stored output, records the outcome as accepted, edited, or discarded, and refuses a second record for the same output. |
| 13. The Organization Admin asks for an explanation of the forecast and the budget advice. | 13.1 Computes the forecast and the budget advice rules without a language model.<br>13.2 Generates the explanation with Claude first and Groq as the fallback, discards it if it changes a figure, and stores and displays the result. |
| 14. The Organization Admin asks for an explanation of the officer ranking when assigning a task. | 14.1 Scores each eligible officer by weighted rules without a language model and ranks them.<br>14.2 Generates the explanation of the ranking with Claude first and Groq as the fallback, keeping the scores unchanged, and displays it. |
