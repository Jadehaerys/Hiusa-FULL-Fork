# T-003: Use Case Diagrams and Descriptions

**Use Case Diagrams.** The use case diagrams show what each person can do in HIUSA and how each function is carried out. The system has six actors: the Student, the SBO Officer, the Treasurer (an SBO Officer whose position handles the finance functions of the organization), the Organization Admin, the Department Head and the Student Affairs Office (SAO). Their functions are grouped into twenty use cases, from Login Account and Manage Profile to Manage Transactions, Manage Elections and Use AI Assistant.

The diagrams (refer to Figures 20 to 40) begin with the main diagram in Figure 20, which lists the twenty use cases and the actors who reach each one. Figures 21 to 40 open each use case into a System Use Case Model. In each model the actors connect to the main use cases, and the sub use cases show the behaviour that is included in a main use case or that extends it. A description follows each model with its purpose, triggering actors, precondition and post-condition, and the steps taken by the user and by the system.

## Figure 20: Use Case Diagram of HIUSA

## Figure 21: System Use Case Model - Login Account

| Field | Description |
|---|---|
| Use Case Name | Login Account |
| Purpose | To allow users to sign in, sign up, recover access to their account, reach the dashboard of their role and sign out. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users sign in with their email or school ID and password, and the system validates the credentials. A Student who has no account signs up with a school record, an invited Department Head opens an invitation link, and a user who forgot the password recovers the account with a mailed reset link. After signing in, the user reaches the dashboard of the role and later signs out. Each dashboard opens with the figures and the waiting work that belong to the role, so that the SAO sees review queues, the Department Head sees approvals, the Admin and finance officers see money, the other officers see their own tasks and events, and the student sees fees, voting and orders. |
| Precondition | The user has an active account in an active organization, a Student school record, or an unused invitation link. |
| Post-condition | The user is signed in and sees the dashboard of the role, has a new password, or has ended the session. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user enters the email or school ID and the password on the login page. (Enter Login Credentials) | 1.1. Displays the login form. |
| 2. The user submits the login request. | 2.1. Checks the credentials against the stored account (Validate Credentials).<br>2.2. If invalid, inactive, or locked after too many failed attempts, displays a message and prompts retry.<br>2.3. If valid, creates a session and determines the role. |
| 3. (For Student) The Student enters the school ID and birth date, then the email and a password, and agrees to the Data Privacy Notice. (Sign Up with School Record)<br>(For Department Head) The Department Head opens the invitation link and enters the account details and a password. (Accept Invitation Link) | 3.1. Looks up the school record and displays the name, college and program, or a message if no record matches (Look Up School Record).<br>3.2. Creates the Student account and signs the Student in.<br>3.3. For an invitation link, checks that the link is valid and unused, creates the Department Head account and signs the user in. |
| 4. If the login fails, the user selects Recover Account and enters the email or school ID. (Recover Account) | 4.1. Mails a reset link when an active account matches, and displays the same message for any other entry (Send Reset Link). |
| 5. The user opens the mailed link and enters a new password with its confirmation. (Reset Password) | 5.1. Validates the link and the new password, updates the password, signs out the earlier sessions and displays a confirmation. |
| 6. The user is redirected to the role-based dashboard. (Access Role-Based Dashboard) | 6.1. Loads the figures and the waiting work that belong to the role (Load Dashboard Data). |
| 7. The user selects Sign Out. (Sign Out) | 7.1. Ends the current session and displays a confirmation. |

<!-- SOURCES
Step 1: server/app/Http/Controllers/UserController.php:884 (login takes identifier or school_id and password, validated at 886-890).
Step 2: 2.1 server/app/Http/Controllers/UserController.php:918 (Hash::check against the stored password hash). 2.2 UserController.php:910-916 (too many failed attempts, 429), :920-927 (incorrect credentials message), :934-955 (archived college, inactive organization, inactive account messages). 2.3 UserController.php:957-977 (profile chosen, token issued with the user payload and role).
Step 3: 3.1 server/app/Http/Controllers/UserController.php:842-857 (registerLookup returns name, college, program, year level, section), server/app/Services/Edp/StudentSignup.php:45-48 (no match message). 3.2 UserController.php:860-881 (register validates school ID, birth date, email, password, privacy_accepted, returns the token), StudentSignup.php:65-101 (creates the Student user). Step 3 user text: UserController.php:869 (privacy_accepted), server/app/Http/Controllers/DepartmentHeadInvitationController.php:352-358 (account details, password, privacy). 3.3 DepartmentHeadInvitationController.php:330-380 (link must be valid, unused, not expired; account created; token returned).
Step 4: 4.1 server/app/Http/Controllers/UserController.php:989-1032 (requestPasswordReset, identical message for unknown or inactive accounts), server/app/Services/PasswordResetService.php:21-54 (issues the token and mails the reset link).
Step 5: 5.1 server/app/Http/Controllers/UserController.php:1053-1085 (resetPassword validates token and password min 8 confirmed, updates the password, deletes all tokens, returns "Password updated successfully").
Step 6: 6.1 server/app/Http/Controllers/AdminDashboardController.php:24-37 (organization home figures), server/app/Services/Dashboard/DashboardBriefingService.php:83-93 (build per role).
Step 7: 7.1 server/app/Http/Controllers/UserController.php:1087-1093 (deletes the current access token, "Successfully logged out").
Brief Description, last sentence: the dashboard sentence of docs/revisions/T-028-system-revisions.md 2.3 (role dashboards per Step 6 sources).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 21 (steps 1 to 3 of that table).
-->

## Figure 22: System Use Case Model - Manage Profile

| Field | Description |
|---|---|
| Use Case Name | Manage Profile |
| Purpose | To enable users to update their personal details and password and to switch between their organization profiles. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users edit their name, email, contact number and notification preferences on the profile page and change their password. A change of name or email asks for the current password. Users who hold profiles in more than one organization switch the profile they are working in. |
| Precondition | The user is logged into the system with an existing profile. |
| Post-condition | The user's profile or password has been updated, or the chosen organization profile is now the active one. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user accesses the profile page from the side panel. | 1.1. Displays the profile page with editable fields (e.g., name, email, contact number, notification preferences). |
| 2. The user edits the desired details and submits the changes. (Edit Profile Details) | 2.1. Validates the name, email and contact number for completeness and correctness. (Validate Profile Changes)<br>2.2. If the name or email changed, requires the current password.<br>2.3. If invalid, displays an error message and prompts correction.<br>2.4. If valid, saves the profile and displays the updated details. |
| 3. The user enters the current password and a new password with its confirmation, and submits them. (Change Password) | 3.1. Checks that the current password is correct. (Validate Current Password)<br>3.2. If incorrect, or if the new password is shorter than 8 characters or not confirmed, displays an error message.<br>3.3. If valid, saves the new password, ends the user's other sessions and displays a confirmation. |
| 4. The user opens the profile switcher. | 4.1. Lists the profiles of the account with their organizations and marks the active one. (View My Profiles) |
| 5. The user selects another organization profile. (Switch Organization Profile) | 5.1. Checks that the profile belongs to the user and that the profile and its organization are active.<br>5.2. If not, displays an error message.<br>5.3. If so, makes it the active profile and displays the user's details under that organization. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Fields and wording of Precondition follow the reference's Manage Profile description (p98). Actors: design.json uc02 (All Users, listed as the five roles).
Step 1: app/Http/Controllers/UserController.php:1131 (the profile payload the page shows), routes/api.php:98 and 99 (profile routes, every role).
Step 2: UserController.php:1096 (updateProfile), :1100-1113 (validation of first_name, last_name, contact_number format, unique email), :1115-1125 (changing name or email needs the current password: "Enter your current password to change your name or email." / "Current password is incorrect."), :1129 (update), :1131 (returns the updated profile).
Step 3: UserController.php:1134 (updatePassword), :1138-1141 (current password required, new password min 8 and confirmed), :1143-1145 ("Current password is incorrect." 422), :1151 (saves the new password), :1152 (deletes the account's other tokens), :1154 ("Password updated successfully.").
Step 4: app/Http/Controllers/AccountProfileController.php:25 (index, the account's profiles with organization and the active profile id).
Step 5: AccountProfileController.php:38 (switch), :41-44 (refused with "Account profile not available." unless the profile is the user's own, active, with an active organization), :51-54 (token profile changed, active profile and user payload returned).
-->

## Figure 23: System Use Case Model - Register Organization

| Field | Description |
|---|---|
| Use Case Name | Register Organization |
| Purpose | To enable Students to apply to register a student organization and Department Heads and the SAO to review the application until the organization is created. |
| Triggering Actor | Student, Department Head, SAO |
| Brief Description | The Student enters the organization details, attaches the required documents, tracks the application and, if it is returned, corrects and resubmits it. The Department Head reviews the documents and either endorses the application to the SAO or returns it. The SAO reviews it and approves, returns or rejects it, and an approval creates the organization and gives the Student an Organization Admin profile. |
| Precondition | The user is logged into the system. The Student has been allowed to apply, and the registration requirements of the active semester are set. |
| Post-condition | The application and its decision are stored and the Student is notified. If approved, the organization is created and the Student holds an Organization Admin profile. If returned, the Student can correct the application and send it again. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student opens the organization registration page, enters the organization's name, acronym, description and position title, attaches each required document and submits the application. (Apply to Register Organization) | 1.1. Displays the registration form with the required documents of the active semester.<br>1.2. Validates the details and documents, and refuses a name or acronym that is already in use. (Validate Application Documents)<br>1.3. Stores the application as waiting for the Department Head and notifies the Department Heads of the college. |
| 2. The Student opens the application to follow its progress. (Track Application Status) | 2.1. Displays the status of the application with the remarks and the marked requirements of the reviewers. |
| 3. The Department Head or the SAO opens an application that is waiting for them, reviews the submitted documents and marks each requirement as OK, missing or needs changes. (Review Application Documents) | 3.1. Displays the application, its documents and the history of notes and decisions. |
| 4. (Optional) The Department Head or the SAO writes a note on the application. (Comment on Application) | 4.1. Saves the note in the history without changing the status or notifying the Student. |
| 5. (For Department Head) The Department Head endorses the application to the SAO or returns it with remarks. (Endorse or Return Application) | 5.1. Requires every requirement to be marked OK for an endorsement, and a remark or a marked requirement for a return.<br>5.2. Sets the application as waiting for the SAO, or as returned, and notifies the Student and, for an endorsement, the SAO. (Notify Applicant) |
| 6. (For SAO) The SAO approves, returns or rejects the application. (Approve, Return or Reject Application) | 6.1. Applies the same checks as the Department Head and requires a remark for a rejection.<br>6.2. If approved, creates the organization and gives the Student an Organization Admin profile for it. (Create Organization and Admin Profile)<br>6.3. Stores the decision and notifies the Student of the approval, return or rejection. (Notify Applicant) |
| 7. (For returned application) The Student corrects the details, replaces the documents that need changes and resubmits the application. (Resubmit Returned Application) | 7.1. Validates the changes, clears the earlier decision, sets the application as waiting for the Department Head again and notifies the Department Heads. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Detail dropped as developer level: file types and sizes, field length limits, locking, audit rows, review file attachments.
Precondition: server/app/Http/Controllers/OrganizationApplicationController.php:82 (an open grant from the Department Head is required), :86-89 (no requirement types for the semester refuses the application).
Step 1: server/app/Http/Controllers/OrganizationApplicationController.php:62-76 (form data: can_apply, requirements of the active semester), :79-97 (validation of name, acronym, description, position title and one file per requirement; unique name and acronym), :114-126 (status pending_dean, round 1), :139 and :277-285 (Department Heads of the college notified, title "Organization application awaiting your review").
Step 1 oval Validate Application Documents: server/app/Http/Controllers/OrganizationApplicationController.php:90-99.
Step 2: server/app/Http/Controllers/OrganizationApplicationController.php:62-76 (applications of the Student with status), :144-150 (detail); server/app/Services/OrganizationApplicationPresenter.php:24 (status, round, remarks) and :38-60 (requirement marks with notes by round and stage).
Step 3: server/app/Http/Controllers/OrganizationApplicationReviewController.php:72-77 (detail with history), :256-272 (history of comments and decisions from the audit log), :164-171 (requirement status values), server/app/Models/OrganizationApplicationRequirementReview.php:9 (ok, missing, needs_changes), :197-206 (marks stored per requirement, round and stage).
Step 4: server/app/Http/Controllers/OrganizationApplicationReviewController.php:229-243 (a note that never touches the status, the requirement marks or the applicant's notifications).
Step 5: server/app/Http/Controllers/OrganizationApplicationReviewController.php:165 (Department Head actions endorse or return), :184-191 (every requirement OK to endorse, remark or marked requirement to return), :208-209 and :211 (status pending_sao or returned), :307-327 (notification to the Student: "Your application is with the SAO", "Your application was returned"; SAO notified on endorse at :310-313).
Step 6: server/app/Http/Controllers/OrganizationApplicationReviewController.php:165-166 (SAO actions approve, return, reject; remarks required for reject), :184-195 (same checks, all documents present), :210 and :275-305 (approve creates the organization, the ADMIN position and the Organization Admin profile of the applicant, copies the documents), :212 (rejected), :317-327 (notification text for approve, return, reject).
Step 7: server/app/Http/Controllers/OrganizationApplicationController.php:152-169 (only a returned application; same details; replacement files only where changed), :183-208 (replaced and obsolete documents), :210-218 (status back to pending_dean, round plus one, earlier decision fields cleared), :228 and :277-285 (title "Resubmitted organization application awaiting your review").
-->

## Figure 24: System Use Case Model - Manage Accounts

| Field | Description |
|---|---|
| Use Case Name | Manage Accounts |
| Purpose | To allow authorized users to register, import, update and deactivate member accounts, assign positions and permissions, enroll fingerprints and manage the records that decide who may sign up. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin registers, imports and updates the member accounts of the organization and assigns positions and permissions. The Organization Admin and the SBO Officer enroll fingerprints. The Department Head manages the student registry, the college people and who may apply to register an organization, and the SAO manages the colleges and archives or restores organizations. |
| Precondition | The user is logged into the system with an active account and the permissions of the role. |
| Post-condition | The account and record changes are stored and shown in the lists, and each change is recorded in the audit log. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin enters the details of a new Student or SBO Officer and a password on the Members page. (Register Member Account) | 1.1. Validates the details, such as an unused email and school ID, and that a Student is on the school records (Validate Account Details).<br>1.2. Stores the account with a temporary password the member must change, and records it in the audit log. |
| 2. The Organization Admin uploads a CSV file of members. (Import Member Accounts)<br>The Organization Admin edits a member or changes the account status to inactive or disabled. (Update or Deactivate Member Account) | 2.1. Checks every row of the file with the same rules as one account, and imports only if no row has an error.<br>2.2. Validates the changes, refuses the ones the role may not make, stores them and records them in the audit log. |
| 3. The Organization Admin assigns a position, a role and the permitted modules to a member. (Assign Positions and Permissions) | 3.1. Validates the grant, refuses a change that leaves the organization without an active Admin, stores it and records the access change in the audit log. |
| 4. (For Organization Admin or SBO Officer) The user enrolls a member's fingerprint through the reader after the member agrees. (Enroll Fingerprint) | 4.1. Requires the member's consent and the captured samples, stores only the encrypted template (Store Fingerprint Template) and confirms the enrollment. |
| 5. (For Department Head) The Department Head adds or corrects a student record. (Manage Student Registry)<br>The Department Head opens the people of the college and sends an invitation link to a member of the college. (Manage College People) | 5.1. Validates a record with the same rules as an import, and refuses a school ID that is already in the records or a record of another college.<br>5.2. Displays the people of the college, then creates a single-use invitation link and mails it (Send Invitation Link). |
| 6. (For Department Head) The Department Head lets a student apply to register an organization. (Grant Right to Apply) | 6.1. Allows only a student of the college who has an account and belongs to no organization, then stores the right and notifies the student. |
| 7. (For SAO) The SAO adds, edits or archives a college and invites its Department Head. (Manage Colleges)<br>The SAO archives an active student organization or restores an archived one. (Archive or Restore Organization) | 7.1. Validates that the college name and code are unique, then creates the college with its home organization.<br>7.2. Creates the link for the Department Head and mails it when mail is on (Send Invitation Link), unless the college already has an active Department Head.<br>7.3. Archives an active student organization or restores an archived one, and records the change in the audit log. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/UserController.php:185-205 (memberRules with unique school_id and email at 471-479, assertStudentIsInRegistry at 205), server/app/Http/Controllers/UserController.php:180 (store). 1.2 UserController.php:210-231 (must_change_password true, audit 'created'). Student or SBO Officer only: UserController.php:196-202 (the Admin cannot name another organization head).
Step 2: 2.1 server/app/Http/Controllers/UserController.php:244-324 (CSV rows checked with the member rules, nothing written unless every row passes, dry_run only reports). 2.2 UserController.php:492-566 (update refuses what the role may not change), :614 (audit 'updated'), :750 (audit 'deactivated').
Step 3: 3.1 server/app/Http/Controllers/AccountProfileController.php:300-336 (update validates the grant, aborts "Assign another active Admin before changing the last one.", stores role, position, modules, writes audit organization_access_changed).
Step 4: 4.1 server/app/Http/Controllers/FingerprintController.php:33-84 (samples 4 to 8, consent_confirmed required, only the encrypted template stored at 69, "Fingerprint enrolled successfully.").
Step 5: 5.1 server/app/Http/Controllers/StudentRegistryController.php:67-112 (same rules as the CSV import, refuses a school ID already in the records, "own college only"). 5.2 server/app/Http/Controllers/CollegePeopleController.php:28-48 (people of the college), server/app/Http/Controllers/DepartmentHeadInvitationController.php:114-160 (inviteStaff creates a link and mails it unless mail is off).
Step 6: 6.1 server/app/Http/Controllers/ApplicantGrantController.php:42-79 (student of the college with an account, not already in an organization, grant stored, notification "You can apply for an organization").
Step 7: 7.1 server/app/Http/Controllers/CollegeController.php:38-69 (name and code unique, college created with its home organization), :141 (update), :215 (archive). 7.2 server/app/Http/Controllers/DepartmentHeadInvitationController.php:76-111 (refuses when the college has an active head, link created, mailed only when mail is on). 7.3 server/app/Http/Controllers/OrganizationLifecycleController.php:119-159 (archive an active student organization, restore an archived one, audit rows).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 21 (steps 5, 6, 9 and 10 of that table).
-->

## Figure 25: System Use Case Model - Manage Transactions

| Field | Description |
|---|---|
| Use Case Name | Manage Transactions |
| Purpose | To enable finance officers to record and correct the organization's income and expenses, collections, student invoices and cash advances, and to let students see their receipts and statement. |
| Triggering Actor | Treasurer, Organization Admin, Student |
| Brief Description | The Treasurer and Organization Admin record transactions with their receipts, review and correct the ledger, record collections and issue invoices with their payments. The Organization Admin also verifies collections recorded by someone else and manages cash advances. The Student, Treasurer and Organization Admin view receipts and the statement, and the Student also sees how fees were used. |
| Precondition | The user is logged into the system with access to the financial functions of the user's role. |
| Post-condition | Transactions, collections, invoices and cash advances are recorded and the ledger is updated, and the receipts and statement are displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin opens Financial Transactions and selects Income or Expense. | 1.1. Displays the transaction form with the categories. |
| 2. The Treasurer or Organization Admin enters the transaction details, attaches the official receipt file, which an expense requires, and submits the transaction. (Record Transaction) (Attach Receipt) | 2.1. Validates the details and the receipt file, and refuses an expense with no receipt.<br>2.2. If valid, stores the transaction with a receipt number, updates the ledger and the linked budget, and notifies the named payer. |
| 3. The Treasurer or Organization Admin opens the ledger, filters the records, and edits or archives a transaction with a reason. (Review Ledger) (Correct or Archive Transaction) | 3.1. Displays the ledger with the category totals, filtered by text, type, budget, event or dates.<br>3.2. For an edit or an archive, lets only the recorder or the Organization Admin make it, requires a reason of at least five characters, saves the change or archives the entry while keeping its receipt, adjusts the budget and logs the author, time and reason. |
| 4. The Treasurer or Organization Admin records a collection with its amount and source. (Record Collection)<br>(For Organization Admin) Verifies a collection that someone else recorded. (Verify Collection) | 4.1. Validates the amount and source and stores the collection as pending, not yet in the ledger.<br>4.2. Refuses a collection that is not pending or that the user recorded, otherwise marks it verified and posts its amount to the ledger as income. |
| 5. The Treasurer or Organization Admin issues an invoice to a student (Issue Invoice) and records its payments. (Record Invoice Payment) | 5.1. Validates the invoice, stores it and notifies the student.<br>5.2. Refuses a payment above the invoice balance, otherwise posts it as income, updates the invoice status and notifies the student. |
| 6. (For Organization Admin) Requests a cash advance, which another Organization Admin approves and releases, and records its repayments. (Manage Cash Advance) | 6.1. Refuses an approval of the user's own request, posts the released amount to the ledger as an expense and each repayment as income, and notifies the borrower of an approval and a release. |
| 7. The Student, Treasurer or Organization Admin opens the receipts and the statement of account and downloads a receipt as a PDF, and the Student also opens where fees go. (View Receipts and Statement) (Download Receipt PDF) (View Fee Usage) | 7.1. Displays the user's receipts, the statement of account with the invoices, the amount owed and the amount paid, and, for the Student, how the organization used the fees.<br>7.2. Generates the selected receipt as a PDF. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-2.detailed.md and descriptions.md Figure 22. The Treasurer is an SBO Officer whose position handles finance (routes/api.php:326 role ADMIN,SBO_OFFICER with finance.writer).
Step 1: client page (no server line); the categories come with the form.
Step 2: app/Http/Controllers/TransactionController.php:270 (store), :272 (validation), :282-284 (expense with no receipt refused: "Attach the official receipt for this expense."), :313-323 (receipt number), :325-339 (transaction stored, budget moved at :337, payer notified at :339 and :934-950 "Receipt Available"); routes/api.php:326.
Step 3: TransactionController.php:56 (index, ledger with filters by search, type, budget, event, dates at :58-109), :353 (update), :369-371 ("You can only change transactions you recorded." unless ADMIN), :373 (edit_reason min 5), :427-446 (budget moved, audit with reason), :554 (archive), :556-562 (reason min 5), :573-575 (only own unless ADMIN), :598-606 (budget given back, archived_at, archive_reason, audit; the receipt file stays).
Step 4: app/Http/Controllers/FinancialAccountabilityController.php:117 (storeCollection), :119 (amount and source rules), :125-133 (stored, status pending by the column default at database/migrations/2026_08_27_000001_add_financial_accountability_tables.php:30, audit), :139 (verifyCollection), :145-148 ("Only pending collections can be verified." and "You cannot verify your own collection."), :149-150 (ledger income posted, status verified); routes/api.php:333-334 (record by ADMIN,SBO_OFFICER, verify by ADMIN).
Step 5: FinancialAccountabilityController.php:408 (storeInvoice), :417 ("The student must belong to your organization."), :446-447 (stored, notifyInvoiceIssued), :452 (recordInvoicePayment), :464-465 ("Payment cannot exceed the invoice balance."), :466-471 (posted to the ledger as income, status set, student notified); routes/api.php:343-344.
Step 6: FinancialAccountabilityController.php:188 (storeAdvance), :203 (approveAdvance), :206-207 ("You cannot approve your own cash advance."), :217 (releaseAdvance, expense posted at :225), :234 (repayAdvance, income posted at :247), :212 and :228 (borrower notified of the approval and the release), :252 (approver notified of a repayment), routes/api.php:337-340 (role ADMIN).
Step 7: TransactionController.php:501 (personalReceipts), :514 (personalReceiptPdf, rendered PDF at :522); FinancialAccountabilityController.php:258 (invoices: a student's own, with payments, for the statement); app/Http/Controllers/StudentFeeUsageController.php:10 (fee usage, route api.php:117 role STUDENT); routes/api.php:321-322 (receipts for ADMIN, SBO_OFFICER, DEPARTMENT_HEAD, STUDENT).
-->

## Figure 26: System Use Case Model - Manage Budgets

| Field | Description |
|---|---|
| Use Case Name | Manage Budgets |
| Purpose | To enable the Treasurer and Organization Admin to propose, submit and monitor budgets, and Department Heads to approve or return them. |
| Triggering Actor | Treasurer, Organization Admin, Department Head |
| Brief Description | The Treasurer and Organization Admin create a budget after previewing the recommended allocation, and the Organization Admin submits it to the Department Head, who approves it or returns it with remarks. For an approved budget they request advice with a safe spending limit, forecast income and expenses, and view how accurate the earlier forecasts were. |
| Precondition | The user is logged into the system with finance access for the organization or the college. |
| Post-condition | Budgets are created, submitted and decided as specified, and the advice and forecasts are stored and displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin enters the budget title, allocated amount, warning threshold and, optionally, the event, and reviews the recommended allocation before saving the budget. (Create Budget) | 1.1. Displays the recommended allocation for the entered amount without saving anything. (Preview Budget Allocation)<br>1.2. Validates the budget and stores it as a draft when the Treasurer creates it, or sends it for approval when the Organization Admin creates it. |
| 2. The Organization Admin submits a draft or returned budget for approval. (Submit Budget) | 2.1. Refuses a budget that is not a draft or returned, and refreshes its allocation advice.<br>2.2. Sets the budget as pending and requests the approval of the Department Head. (Request Department Head Approval) |
| 3. The Department Head reviews the budget and approves it or returns it with remarks. (Approve or Return Budget) | 3.1. Requires remarks for a return.<br>3.2. Sets the budget as approved or returned and notifies the requester. |
| 4. The Treasurer or Organization Admin selects an approved budget and requests advice. (Get Budget Advice) | 4.1. Refuses advice for a budget that is not approved, then calculates the safe spending limit, recommended allocation and overspending risk from the remaining balance and the current forecast, or from the balance alone if there is no forecast. (Calculate Safe Spending Limit)<br>4.2. Words the advice with an AI language model and displays it, or keeps the rule-based text if no model answers or the wording changes a figure. (Explain Advice with AI) |
| 5. The Treasurer or Organization Admin requests a forecast of income and expenses. (Forecast Income and Expenses) | 5.1. Reads the recorded transactions of up to the last 12 months, leaves out the current month, and projects next month's income, expenses and balance from their trend. (Compute Forecast)<br>5.2. Stores the forecast with its safe spending limit and risk, and displays it with a summary worded by an AI language model, or a rule-based text if none is available. |
| 6. (Optional) The Treasurer, Organization Admin or Department Head opens the forecast accuracy page. (View Forecast Accuracy) | 6.1. Displays each saved forecast beside what actually happened, with a backtest of the method, for every organization the user may read. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps for budget preview, submission, approval, advice and forecast of old L2-2 (D:/Claude/scratch/hiusa-t027/L2-2.detailed.md, old steps 12 to 16). Detail dropped as developer level: amount limits, the forecast API fallbacks, stored model details, audit rows.
Precondition: server/routes/api.php:310-316 (budget routes: roles ADMIN, SBO_OFFICER with finance.writer for writes, DEPARTMENT_HEAD for reading), :350-352 (forecast routes).
Step 1: server/app/Http/Controllers/BudgetController.php:68-80 (allocation preview, nothing saved), :84-90 (validation of title, allocated amount, warning threshold, event, semester), :96 (draft for an SBO Officer), :100-109 (allocation advice stored, status draft or submitted), :111-119 (an approval request is created at once when the budget is not a draft), :533-536 (pending_department_head).
Step 1 oval Preview Budget Allocation: server/app/Http/Controllers/BudgetController.php:68-80.
Step 2: server/app/Http/Controllers/BudgetController.php:227-228 (only a draft or returned budget, message "Only a draft or a returned budget can be submitted."), :232-234 (allocation advice refreshed), :236-247 (approval request created for the role in config/approvals.php or restarted at the Department Head), server/routes/api.php:314 (role ADMIN). Oval Request Department Head Approval: server/app/Http/Controllers/BudgetController.php:236-246 and server/config/approvals.php:6 (budget routed to DEPARTMENT_HEAD).
Step 3: server/app/Http/Controllers/ApprovalRequestController.php:211-214 (remarks required when rejected), :267-285 (decision stored, approval or rejection applied, requester notified), :485-520 (approveBudget sets submission_status approved when budget_final is null, server/config/approvals.php:17), :700-702 (rejection returns the budget).
Step 4: server/app/Http/Controllers/BudgetController.php:313-315 (advice only once approved), :317-319 (current forecast or balance alone), :335-340 (advice from the advice service, rule based fallback), :375-381 (limit, allocation and risk stored); rules server/app/Services/BudgetAdviceRules.php:25-64 (available amount, safe limit at 0.8 of it, recommended allocation, risk).
Step 4 oval Explain Advice with AI: server/app/Http/Controllers/BudgetController.php:355-373 (wording generated inside the advice request; dropped when a figure changes, rule text stands).
Step 5: server/app/Http/Controllers/FinancialForecastController.php:81-95 (12 months by default, next month as the target, current month left out), :97 and :105 (confidence note: the current unfinished month is left out of the trend), :133-141 (advice and summary), :163-199 (forecast stored with the safe spending limit and risk); server/app/Services/Finance/ForecastModel.php:93-107 (ordinary least squares trend for income and expense). Oval Compute Forecast: the same lines.
Step 6: server/app/Http/Controllers/FinancialForecastController.php:46-63 (accuracy: saved forecasts against the actual months and a backtest per readable organization), server/routes/api.php:351 (roles ADMIN, SBO_OFFICER, DEPARTMENT_HEAD).
-->

## Figure 27: System Use Case Model - Manage Financial Reports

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

## Figure 28: System Use Case Model - Manage Events

| Field | Description |
|---|---|
| Use Case Name | Manage Events |
| Purpose | To enable organizations to propose and plan events and book venues, with review by the Department Head and the SAO. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin proposes an event, assigns personnel, uploads the SAO event files and generates and confirms an event plan. The Department Head and SAO review the event and its files. The Organization Admin and SBO Officer check venue availability and book a venue, and the SAO manages the venue list and reviews the bookings. |
| Precondition | The user is logged into the system with access to event management for the user's role. |
| Post-condition | Events, personnel, files, plans, venue bookings and review decisions are stored as specified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin opens Event Management, proposes an event by entering its information and assigns the event personnel. (Propose Event) (Assign Event Personnel) | 1.1. Displays the event records and the proposal form.<br>1.2. Validates the event details, venue, budget and semester dates, and displays an error message if invalid. (Validate Event Details)<br>1.3. If valid, stores the event as planning, submits it to the Department Head and records the assigned personnel. |
| 2. The Organization Admin uploads the SAO event files and, once the Department Head has approved, sends the event to the SAO. (Upload SAO Event Files) | 2.1. Displays the SAO requirement checklist and stores the files, sending the event back to the Department Head when they were added after its approval. |
| 3. (For Department Head) Reviews the event and its files, then approves or returns the event.<br>(For SAO) Reviews the files, then clears the event or returns it. (Review Event and Files) | 3.1. Retrieves the event and its files.<br>3.2. Requires remarks for a return, refuses a clearance that the Department Head has not approved, stores the decision and notifies the organization. |
| 4. The Organization Admin selects an event, requests plan generation (Generate Event Plan), then reviews the plan and confirms it into tasks or discards it. (Confirm Event Plan) | 4.1. Generates the event timeline, workflow phases and task checklist with an AI language model and saves it as a pending draft.<br>4.2. On confirmation, validates the deadlines and assigned officers and creates the tasks. On discard, creates no tasks. |
| 5. The Organization Admin or SBO Officer checks the availability of a venue and books it for a time on one day. (Book Venue) | 5.1. Displays the active venues with their booked slots. (Check Venue Availability)<br>5.2. Validates the time window and overlaps, stores the booking as pending and notifies the SAO. |
| 6. The SAO maintains the venue list and approves or returns venue bookings. (Manage Venues) (Review Venue Booking) | 6.1. Stores the venue changes and refuses to delete a venue with bookings.<br>6.2. Refuses an approval that overlaps another approved booking, stores the review and notifies the organization. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-3.detailed.md (which holds the paper and code provenance) and descriptions.md Figure 23. Accuracy flag from design.md section 7.6(a): the Department Head and SAO review runs through the approval request chain, not the event status route.
Step 1: app/Http/Controllers/EventController.php:58-127 (index, event records), :264 (store), :270 (validation), :296-306 (venue and semester date checks, "Event dates must fall within the academic semester."), :329 (status planning), :335 (submitToHead); app/Http/Controllers/EventPersonnelController.php:75 (store, personnel assignment), :211-222 (member notified).
Step 2: app/Http/Controllers/EventRequirementController.php:161-181 (checklist), :183 (submit), :208-212 (sending with no files refused until the Department Head approved: "The Department Head must approve this event before it can be sent to the Student Affairs Office."), :226-257 (files stored), :259-265 (event goes back to the Department Head when files were added after its approval).
Step 3: app/Http/Controllers/ApprovalRequestController.php:177-300 (review, remarks required when returned at :213, decision stored at :267-274, requester notified at :1008-1034), :639 (approveEvent), :653-655 (Department Head approval required first), :661-664 (status approved), :666-683 (members notified); app/Services/EventFileReview.php:64 (file marks recorded); app/Http/Controllers/EventRequirementController.php:161-181 (event and files retrieved).
Step 4: app/Http/Controllers/EventController.php:807 (generatePlan, cancelled event and start time checks), :927-950 (pending draft saved), :968 (confirmWorkflow, deadlines and assigned officers validated, tasks created, draft accepted at :1138), :1255-1272 (discard creates no tasks); app/Providers/AppServiceProvider.php:44-52 (Claude, or Groq as the fallback).
Step 5: app/Http/Controllers/VenueController.php:14 (availability, booked slots), :50-65 (active venues for the role); app/Http/Controllers/VenueBookingController.php:67 (store), :84-86 (one day between 5:00 AM and 10:00 PM), :105 and :131 (overlap with a pending or approved booking refused), :113-122 (stored as pending), :148-156 (SAO notified).
Step 6: app/Http/Controllers/VenueController.php:67 (store, update and deactivate), :122-152 (delete refused for a venue with booking history); app/Http/Controllers/VenueBookingController.php:164 (review), :187-188 (overlap with a booking approved meanwhile refused), :192-197 (decision stored), :225-240 (organization notified).
-->

## Figure 29: System Use Case Model - Record Attendance

| Field | Description |
|---|---|
| Use Case Name | Record Attendance |
| Purpose | To enable users to view the activity calendar and register for events, and officers to record and review the attendance of members at events. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head |
| Brief Description | Users open the activity calendar and register for an approved event, or cancel the registration. The SBO Officer and Organization Admin record the attendance of each member by hand or by fingerprint after confirming the identified student. The Student, SBO Officer, Organization Admin and Department Head view the attendance summary within the scope of their role. |
| Precondition | The user is logged into the system. Recording attendance requires an approved or ongoing event, and a fingerprint check-in requires a connected reader and an enrolled fingerprint. |
| Post-condition | Registrations and attendance records are stored, and the calendar and the attendance summary are displayed according to the role. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user opens the Activity Calendar and selects an event. (View Activity Calendar) | 1.1. Displays the events the role may see: all events for the Organization Admin, approved, ongoing and completed events for the others, and also submitted events for the Department Head. |
| 2. (For Student, SBO Officer, Organization Admin) The user registers for an approved event that has not started. (Register for Event) | 2.1. Checks that the event is approved and has not started, and that its capacity is not yet reached. (Check Event Capacity)<br>2.2. Stores the registration and notifies the organizers when the capacity is reached. |
| 3. (Optional) The user cancels the registration. (Cancel Event Registration) | 3.1. Refuses the cancellation if the user already attended or the event has started, otherwise marks the registration as cancelled. |
| 4. The SBO Officer or Organization Admin selects an approved or ongoing event and records a member as present, late, excused or absent. (Record Attendance) | 4.1. Displays the enrollment and dues standing of the member, which only informs the officer and never blocks the check-in. (Check Attendance Eligibility)<br>4.2. Validates that the event is approved or ongoing and that the member belongs to the organization, refuses a duplicate check-in and stores the attendance record. |
| 5. (Optional) The SBO Officer or Organization Admin scans the fingerprint of a student and confirms the identified student. (Check In by Fingerprint) | 5.1. Matches the scan against the enrolled fingerprints of the organization's members and displays the identified student.<br>5.2. Accepts the confirmation within its time limit, and refuses it if the attendance changed in the meantime. (Confirm Student Match)<br>5.3. Stores the check-in as present, or the check-out time of a student who is already checked in. |
| 6. The Student, SBO Officer, Organization Admin or Department Head opens the attendance summary. (View Attendance Summary) | 6.1. Displays the attendance summary within the scope of the role: every record of the event with the totals of present, late, excused and absent for the SBO Officer and Organization Admin, and only the user's own records for the other roles. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the registration, attendance and fingerprint steps of old L2-3 (D:/Claude/scratch/hiusa-t027/L2-3.detailed.md, old steps 16 to 22). Detail dropped as developer level: matcher thresholds and the confirmation token, audit rows, filters and paging.
Precondition: server/app/Http/Controllers/EventController.php:1460-1462 and server/app/Http/Controllers/FingerprintController.php:130-132 (only approved or ongoing events accept attendance); FingerprintController.php:154 and :208 (fingerprint identification and confirmation need an enrolled member).
Step 1: server/app/Http/Controllers/EventController.php:58-93 (events of the readable organizations; a student also reads the events of the clubs they belong to; all statuses for ADMIN, approved, ongoing and completed for the others, plus submitted events for DEPARTMENT_HEAD at :87-90).
Step 2: server/app/Http/Controllers/EventRegistrationController.php:19-38 (event visible and registrable), :253-256 (isRegistrable: approved and in the future), :46-51 (already attended or registered refused), :53-66 (capacity from planning_details expected_participants, refused when reached), :68-79 (registration stored or reactivated), :93-95 (organizers notified at capacity), :258-263.
Step 2 oval Check Event Capacity: server/app/Http/Controllers/EventRegistrationController.php:53-66.
Step 3: server/app/Http/Controllers/EventRegistrationController.php:101-144 (cancel: refused after attendance at :122-124 and after the start at :126-128; otherwise status cancelled).
Step 4: server/app/Http/Controllers/EventController.php:1440-1444 (ADMIN and SBO_OFFICER only), :1452-1458 (member, method, status present, late, excused or absent), :1460-1462 (approved or ongoing), :1470-1476 (member belongs to the organization), :1478-1484 (duplicate refused), :1486-1496 (record stored).
Step 4 oval Check Attendance Eligibility: server/app/Http/Controllers/EventController.php:1304-1322 and server/app/Services/EventEligibility.php:9-14 (it only informs the officer: nothing blocks a check-in), :26-60 (enrollment in the school records and dues state).
Step 5: server/app/Http/Controllers/FingerprintController.php:124-174 (scan matched within the organization, identified student returned with a confirmation to accept), :176-206 (confirmation within the time limit, valid for the same operator and event), :216-243 (check-in stored as present, or the check-out time set), :244-256 (attendance changed before confirmation refused). Oval Confirm Student Match: FingerprintController.php:176-206.
Step 6: server/app/Http/Controllers/EventController.php:1358-1438 (getAttendance: all records of the event with the totals present, late, excused and absent for ADMIN and SBO_OFFICER, only the user's own records otherwise at :1379-1382), :1324-1356 (personalAttendance: the Student's attended and missed totals), server/routes/api.php:269 and :291.
-->

## Figure 30: System Use Case Model - Manage Elections

| Field | Description |
|---|---|
| Use Case Name | Manage Elections |
| Purpose | To allow authorized users to create, approve, run and settle an election, from the ballot and the candidate screening to the runoff, the tie and the election report. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin creates the election, submits it for approval, manages the ballot, screens the candidates and partylists, and may suspend or cancel it. The Department Head approves or returns the election, and the SBO Officer and the Organization Admin monitor the turnout without seeing who voted for whom. After voting closes, the Organization Admin schedules a runoff, and the Department Head or the SAO settles a tie that remains. |
| Precondition | The user is logged into the system with an active account, and the SAO has activated an academic semester. |
| Post-condition | The election records are updated, the decisions are saved and the winners and the report are available after voting closes. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin enters the election title, the positions, the schedule and the rules, and attaches the informative letter. (Create Election) | 1.1. Validates the title and the positions, and that the dates are in order and inside the semester (Validate Election Details).<br>1.2. Stores the election as pending approval, or as a draft if the Organization Admin saves a draft. |
| 2. The Organization Admin submits the election for approval. (Submit Election for Approval) | 2.1. Checks that the schedule, the rules and the tie-break rule are complete, then sends the approval request to the Department Head. |
| 3. The Department Head approves the election or returns it with remarks. (Approve or Return Election) | 3.1. Requires remarks for a return.<br>3.2. Records the decision and notifies the Organization Admin. If approved, saves the rules as a new version. |
| 4. The Organization Admin adds the candidates and partylists to the ballot and finalizes it. (Manage Ballot)<br>(For an election with filing) The Organization Admin approves, returns for correction or rejects each application, with notes. (Screen Candidates and Partylists) | 4.1. Accepts only students and officers of the organization as candidates, and locks the ballot when every position has a candidate.<br>4.2. Requires notes for a correction or a rejection, creates the candidate record on approval and notifies the applicant. |
| 5. (Optional) The Organization Admin suspends, resumes or cancels the election with a reason. (Suspend or Cancel Election) | 5.1. Records the reason, halts or restores the election, and notifies the reviewer and the other Organization Admins. |
| 6. The Organization Admin or SBO Officer monitors the voters and the turnout. (Monitor Voters and Turnout)<br>The Organization Admin, SBO Officer or Department Head requests an election report. (Generate Election Report) | 6.1. Counts the eligible voters and the ballots cast, and displays the turnout but never who voted for whom.<br>6.2. Builds the requested report as a view or a PDF, and releases the results report only after voting closes. |
| 7. After voting closes, the Organization Admin schedules a runoff for the tied positions. (Run Runoff)<br>(For Department Head or SAO) The user settles a tie that remains with an explanation. (Resolve Tie) | 7.1. Checks that the runoff starts in the future, ends after it starts and stays inside the semester, then stores the schedule.<br>7.2. Records the winners with the explanation and the rule used for a tie settled by the reviewer. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/ElectionController.php:559-590 (title, positions, dates in order and inside the semester). 1.2 ElectionController.php:599-624 (status pending_approval, submitted_at null for a draft), :626-636 (positions, approval request only when not a draft). informative_letter: ElectionController.php:567.
Step 2: 2.1 server/app/Http/Controllers/ElectionController.php:1003-1042 (submit checks submissionProblems at 504-547: dates, rules, tie-break rule), :446-455 (requestApproval to the role in config approvals.routes.election), server/config/approvals.php:8 (election routed to DEPARTMENT_HEAD).
Step 3: 3.1 server/app/Http/Controllers/ApprovalRequestController.php:213 (remarks required_if rejected). 3.2 ApprovalRequestController.php:555-572 (approveElection sets status upcoming), :574-611 (snapshotRules saves the rules as the next version), :1008-1033 (notifyRequester). Returned elections can be resubmitted: ElectionController.php:1014-1017, :1033-1034.
Step 4: 4.1 server/app/Http/Controllers/ElectionController.php:1402-1446 (candidatesStore accepts students and officers of the organization only, one candidacy per election), :683-711 (finalize requires a candidate in every position, locks the ballot). 4.2 server/app/Http/Controllers/ElectionApplicationController.php:406-421 (review decision approve, correction or reject, notes required), server/app/Services/ElectionApplicationService.php:411-450 (candidate created on approval).
Step 5: 5.1 server/app/Http/Controllers/ElectionGovernanceController.php:30-77 (suspend, resume, cancel with reason), :163-204 (transition and audit), :217-241 (notifyHalt to the reviewers and the organization administrators).
Step 6: 6.1 server/app/Http/Controllers/ElectionBallotController.php:177-200 (eligible voters and voted count, participation read from election_ballots, never the choices, comment at 185). 6.2 server/app/Http/Controllers/ElectionReportController.php:61-100 (report types candidates, screening, partylists, participation, canvassing, results, audit; format json or pdf; canvassing and results only after voting closes at 81-89).
Step 7: 7.1 server/app/Http/Controllers/ElectionResultsController.php:150-213 (runoff must start in the future, end after start, inside the semester). 7.2 server/app/Http/Controllers/ElectionResultsController.php:217-254 (resolveTie by the reviewer with winner_candidate_ids, explanation, rule_used).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 24 (steps 1 to 3, 5, 8 and 9 of that table).
-->

## Figure 31: System Use Case Model - Cast Vote

| Field | Description |
|---|---|
| Use Case Name | Cast Vote |
| Purpose | To enable eligible members to file or withdraw a candidacy, cast one secret ballot and view the election results. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Eligible users file a candidacy or a partylist for a position and may withdraw it before voting opens. They then cast one vote for each position, and the system records the vote with no link to the voter and issues a receipt. Every role views the results once they are released. |
| Precondition | The user is logged into the system and the election is approved. The user is a voting member of the organization, except for the Department Head and SAO, who only view the results. |
| Post-condition | The application, withdrawal or vote is recorded, the vote receipt is issued and the results are displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student, SBO Officer or Organization Admin files a candidacy, or a partylist with its members, for a position and attaches the required documents. (File Candidacy or Partylist) | 1.1. Checks that filing is open and that each candidate is a voting member who may run for the position. (Check Filing Eligibility)<br>1.2. If not eligible, displays an error message.<br>1.3. If eligible, stores the application and, on submission, marks it as pending review and notifies the Organization Admins. |
| 2. (Optional) The Student, SBO Officer or Organization Admin withdraws an application before voting opens. (Withdraw Candidacy) | 2.1. Checks that voting has not opened.<br>2.2. Marks the application as withdrawn and removes any candidate record made from it. |
| 3. The Student, SBO Officer or Organization Admin opens Voting and selects the preferred candidates, or skips a position. (Cast Vote) | 3.1. Displays the candidates by position and refuses a user who is not on the voter list.<br>3.2. Checks that the choices for each position stay within its vote limit, one vote for a single-seat position. (Check One Vote per Position) |
| 4. The Student, SBO Officer or Organization Admin reviews the selection and submits the vote. | 4.1. Displays the vote summary and requests confirmation.<br>4.2. Checks for a vote already cast and records the votes with no link to the voter.<br>4.3. Issues the vote receipt reference. (Issue Vote Receipt) |
| 5. The Student, SBO Officer, Organization Admin, Department Head or SAO opens Election Results once they are released. (View Election Results) | 5.1. Displays the final results for each position, with the votes, the winners and any runoff or tie outcome.<br>5.2. If the results are not released, displays a message that they are not available yet. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 24 and D:/Claude/scratch/hiusa-t027/L2-4.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/ElectionApplicationController.php:88 (store), :92-93 (election running, "Candidacy filing is not open for this election." unless the filing phase), :104-106 (position, assertMayRun, assertEligible); app/Services/ElectionApplicationService.php:96-110 (assertMayRun: "... not a voting member of this organization, so you cannot run in its election."), :121-138 (assertEligible: executive rule and year levels), :372-384 (submit sets pending_review and notifies the Organization Admins); routes/elections/filing.php:9-22.
Step 2: app/Http/Controllers/ElectionApplicationController.php:204 (withdraw), :209 (statuses draft, pending_review, for_revision and approved may be withdrawn), :214-215 (assertCanWithdrawIn); app/Services/ElectionApplicationService.php:88-94 (assertCanWithdrawIn: "A candidacy cannot be withdrawn once voting has opened."), :387-403 (marked withdrawn, candidate row deleted).
Step 3: app/Http/Controllers/ElectionController.php:273-322 (show: candidates by position, voter roll refusal at :319); app/Http/Controllers/ElectionBallotController.php:33 (vote), :52-54 (voter list), :29-31 and :123-166 (any position may be skipped, choices checked against the vote limit, one for a single seat at :151-156).
Step 4: app/Http/Controllers/ElectionBallotController.php:63-67 ("You have already voted in this election."), :72-98 (ballot and votes stored, votes with voter_id null and day precision only), :77 and :109 (receipt reference returned), :106-113; C:/BSIT/React/Hiusa-FULL/client/src/pages/modules/elections/CastVotePage.jsx:249-269 (vote summary and confirmation).
Step 5: app/Http/Controllers/ElectionResultsController.php:32 (results), :42-43 (no results before the ballot is finalized and voting opens), :48-50 (Election results have not been released yet. for any role but the Organization Admin, and a reviewer who reads a tie awaiting a decision), :115-138 (votes, winners, runoff and resolution in the payload).
-->

## Figure 32: System Use Case Model - Manage Merchandise Orders

| Field | Description |
|---|---|
| Use Case Name | Manage Merchandise Orders |
| Purpose | To enable users to order and track merchandise, officers to verify payments and release orders, and the Organization Admin to manage the items, the stock and the GCash payment details. |
| Triggering Actor | Student, SBO Officer, Organization Admin |
| Brief Description | Users place an order after the system checks the stock, may submit a GCash payment proof or cancel the order while it is pending, and track it. The SBO Officer and Organization Admin verify payments, release an order against its claim token, and review and export the orders. The Organization Admin manages the items, the stock and the GCash payment details. |
| Precondition | The user is logged into the system with a role that can access merchandise. GCash payment requires the GCash QR code of the organization. |
| Post-condition | Items, stock, orders, payments and claims are stored as specified, and the progress of each order is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Organization Admin) The Organization Admin adds, updates or adjusts the stock of an item (Manage Items and Stock) and uploads the GCash QR code image. (Set GCash Payment Details) | 1.1. Validates and saves the item or the stock adjustment, and records the change in the audit history of the item.<br>1.2. Validates the image, saves it as the GCash payment details and logs the change. |
| 2. The user selects an item, a quantity and a payment method (cash or GCash), enters the 13-digit reference number and the payment proof for GCash, and confirms the order. (Place Order) | 2.1. Checks that the item is still offered, that the user has fewer than 2 unpaid orders for it and that the quantity is within the stock. (Check Stock)<br>2.2. Records the order as pending, reserves the stock, creates a hidden claim token and notifies the SBO Officers and Organization Admins. |
| 3. (Optional) While the order is pending, the user submits the GCash reference number and payment proof (Submit GCash Proof) or cancels the order. (Cancel Order) | 3.1. Validates that the order is still awaiting review, then records the proof, or cancels an order that has no payment activity and returns the reserved stock. |
| 4. The user who placed the order tracks it. (Track Order) | 4.1. Displays the progress of the order, and the claim token once the order is paid. |
| 5. The SBO Officer or Organization Admin reviews the submitted order and verifies the payment. (Verify Payment and Update Order) | 5.1. Displays the order and its payment proof, and checks that the verified amount equals the order total and that a GCash order has its reference number and proof.<br>5.2. Sends a payment verified by an SBO Officer to the Organization Admin for approval, and on approval marks the order paid, issues the receipt and notifies the buyer.<br>5.3. If rejected, requires remarks, cancels the order, returns the reserved stock and notifies the buyer. |
| 6. The SBO Officer or Organization Admin enters the claim token and confirms the release of the merchandise. (Claim Order by Token) | 6.1. If the token is unknown or already used, or the order is not paid, displays an error message. Otherwise displays the buyer, the items and the receipt. (Verify Token)<br>6.2. Marks the order as claimed, records who released it and notifies the buyer. |
| 7. The SBO Officer or Organization Admin reviews the order analytics and exports the filtered orders. (View Order Analytics and Export) | 7.1. Displays the analytics of the orders and exports the filtered orders as a CSV file. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-5 (D:/Claude/scratch/hiusa-t027/L2-5.detailed.md, old steps 1 to 21). Detail dropped as developer level: file types and sizes, variants and promotions, the Approvals module hand-off, audit rows, invoice settlement.
Precondition: server/routes/api.php:371-393 (merchandise and order routes by role), server/app/Http/Controllers/OrderController.php:439-441 (GCash unavailable until the QR code is uploaded).
Step 1: server/app/Http/Controllers/MerchandiseController.php:67-105 (item validated, saved, audit recorded), :107-133 (update with stock), server/routes/api.php:372-375 and :376 (role ADMIN, audit history).
Step 1 oval Set GCash Payment Details: server/app/Http/Controllers/GcashSettingsController.php:40-81 (image validated, saved as the organization's GCash QR code, audit gcash_qr_updated), server/routes/api.php:379 (role ADMIN).
Step 2: server/app/Http/Controllers/OrderController.php:417-431 (merchandise, quantity, payment method, 13-digit reference, proof), :443-446 (GCash needs reference and proof), :455-472 (item offered, 2 unpaid orders per item, stock), :499-519 (order pending, claim token), :521-523 (stock held, fulfillment team notified at :1007-1030).
Step 2 oval Check Stock: server/app/Http/Controllers/OrderController.php:455-486.
Step 3: server/app/Http/Controllers/OrderController.php:536-596 (submit proof only while pending and awaiting review, :579-581), :613-667 (cancel: pending only, refused after payment activity at :642-644, stock released at :653).
Step 4: server/app/Http/Controllers/OrderController.php:63-80 (order shown to the buyer or the fulfillment team), :104-110 (claim token hidden until the order is paid).
Step 5: server/app/Http/Controllers/OrderController.php:679-704 (status paid or cancelled, remarks required for cancelled, verified amount required of an SBO Officer, GCash reference and proof), :697-699 (amount must equal the order total), :733-769 (SBO Officer: officer review approved and an approval request for the Organization Admin), :770-777 and server/app/Services/OrderFulfillmentService.php:170-241 (approval marks the order paid, issues the receipt, notifies "Your merchandise payment was approved"), :243-274 (rejection cancels the order, releases the stock, notifies the buyer).
Step 6: server/app/Http/Controllers/OrderController.php:880-929 (claim by token: unknown :892-894, used :896-898, not paid :900-902, then claimed with the verifier and a notification "Order released"). Oval Verify Token: server/app/Http/Controllers/OrderController.php:944-975 (loads the buyer, items and receipt; same three refusals).
Step 7: server/app/Http/Controllers/OrderController.php:112-150 (analytics of buyers by group), :153-189 (CSV export of the filtered orders), server/routes/api.php:390-391 (roles ADMIN, SBO_OFFICER).
-->

## Figure 33: System Use Case Model - Manage Tasks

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

## Figure 34: System Use Case Model - Manage Announcements

| Field | Description |
|---|---|
| Use Case Name | Manage Announcements |
| Purpose | To enable authorized users to write, approve and publish announcements to their audience. |
| Triggering Actor | SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The SBO Officer, Organization Admin and Department Head write, edit and delete announcements, with an AI-generated draft as an option. The Organization Admin and Department Head publish an announcement, while the SBO Officer submits it for approval and an Organization Admin approves and publishes it. The SAO publishes official announcements to selected recipients, now or on a schedule. |
| Precondition | The user is logged into the system with access to announcements for the user's role. |
| Post-condition | Announcements are saved, approved, published or scheduled, and the audience is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The SBO Officer, Organization Admin or Department Head opens the announcements page and writes an announcement by entering its title, text, audience and category. (Write Announcement)<br>(For Department Head) Chooses one organization of the college or all of them. | 1.1. Displays the announcement form and, for the Department Head, lists the active organizations of the college.<br>1.2. Validates the details and displays a message if they are invalid. |
| 2. (Optional) The user requests a draft using the title, audience and instructions already entered. (Generate AI Draft) | 2.1. Refuses the request when the user has used the daily draft allowance. (Check Daily Quota)<br>2.2. Prepares and displays a draft for review, using a template when the AI service gives no usable text. |
| 3. The user edits or deletes an announcement. (Edit or Delete Announcement) | 3.1. Validates and saves the changes, returning an edited officer announcement to pending.<br>3.2. On deletion, removes the announcement with its approval request and image. |
| 4. (For Organization Admin and Department Head) Publishes the announcement. (Publish Announcement)<br>(For SBO Officer) Submits the announcement for approval. (Submit Announcement for Approval) | 4.1. Publishes the announcement and notifies each active member of the audience.<br>4.2. For the SBO Officer, marks the announcement as pending and records an approval request, and publishes nothing yet. |
| 5. The Organization Admin approves and publishes a pending announcement. (Approve and Publish Announcement) | 5.1. Refuses the approval if the user submitted the announcement.<br>5.2. Approves and publishes it, and notifies the officer and the audience. |
| 6. The SAO writes an official announcement, selects the recipients and chooses to publish it now (Publish Official Announcement) or on a scheduled date. (Schedule Official Announcement) | 6.1. Validates the details, refuses a selected audience with none chosen and builds the recipient list.<br>6.2. Publishes the announcement and notifies each recipient, or holds it until the scheduled time and then notifies them. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 27 and D:/Claude/scratch/hiusa-t027/L2-7.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/AnnouncementController.php:391 (store), :397-410 (title, body, audience, category rules), :399 and :414-423 (the Department Head names one organization of the college or all), :393-395 (the SAO publishes only through global announcements).
Step 2: app/Http/Controllers/AnnouncementController.php:50 (generateDraft), :45 and :80-82, :104-109 (daily allowance, "You have used all announcement drafts available today"), :137-140 (template draft), :160-167 (draft returned for review); :876-886 (quota counted per user).
Step 3: app/Http/Controllers/AnnouncementController.php:500 (update), :514-524 (validation), :555-580 (an edited officer announcement returns to pending), :598-624 (destroy: approval request and record deleted, then the stored image).
Step 4: app/Http/Controllers/AnnouncementController.php:426-427 (Organization Admin and Department Head publish directly), :458 and :467-475 (an officer's announcement is pending and an approval request is created, required_role from config/approvals.php), :477-481 and :770-804 (notifications to the active members of the audience, author excluded), :643-645 (an officer cannot publish).
Step 5: app/Http/Controllers/AnnouncementController.php:667 ("You cannot approve your own announcement request." 403), :649-668 (pending request found), :672-690 (request approved, announcement published, requester notified through :929-943), :703 (audience notified).
Step 6: app/Http/Controllers/GlobalAnnouncementController.php:43 (store), :48-67 (publish now), :153-184 (validatedPayload: refusal when a selected scope has no organization or department), :186-203 (recipient list), :141 (publishScheduled), :205-213 (notification per recipient).
-->

## Figure 35: System Use Case Model - View Announcements and Notifications

| Field | Description |
|---|---|
| Use Case Name | View Announcements and Notifications |
| Purpose | To enable users to read the announcements meant for them and to read and manage their notifications. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users open the announcement feed to read the published announcements for their role, search and filter them and, optionally, react to them. All users also open their notifications, mark them as read, choose which types to mute and open the page a notification refers to. |
| Precondition | The user is logged into the system. |
| Post-condition | The announcements and notifications are displayed for the role, and the views, reactions, read status and preferences are saved. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Student, SBO Officer, Organization Admin, Department Head) The user opens the announcement feed, and searches or filters the announcements. (View Announcement Feed) | 1.1. Loads the published and approved announcements for the role of the user, newest first, with their content and reaction counts, and leaves out those scheduled for later or expired.<br>1.2. Records a view of each announcement the user reads, once per user. (Record Announcement View) |
| 2. (Optional) The user reacts to an announcement or removes the reaction. (React to Announcement) | 2.1. Stores or removes the reaction and returns the updated count. |
| 3. The user opens the notifications. (View Notifications) | 3.1. Displays the notifications, newest first, with the unread count and without the muted types. |
| 4. (Optional) The user marks one notification or all notifications as read. (Mark Notifications as Read) | 4.1. Updates the read status of the selected notifications. |
| 5. (Optional) The user chooses the notification types to mute. (Set Notification Preferences) | 5.1. Saves the preferences, so that the muted types are no longer displayed. |
| 6. (Optional) The user selects a notification to open the page it refers to. (Open Linked Page) | 6.1. Opens the page the notification refers to for the role of the user, or opens nothing if the role has no page for it. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-7 (D:/Claude/scratch/hiusa-t027/L2-7.detailed.md, old steps 13 to 19). Detail dropped as developer level: filter names, paging, scheduling and expiry rules beyond the mention, audit rows.
Precondition and actors: server/routes/api.php:162 and :169-171 (the announcement feed routes allow ADMIN, SBO_OFFICER, STUDENT and DEPARTMENT_HEAD; the SAO has no feed route and publishes through the global announcement routes at :252-256), :434-436 (notification routes allow all five roles including SUPER_ADMIN, the SAO). This is why step 1 is limited to four roles although the figure draws the grouped actor All Users.
Step 1: server/app/Http/Controllers/AnnouncementController.php:170-186 (search, category, sort), :188-202 (announcements of the organizations the user reads, plus SAO announcements sent to the user), :251-256 (published and approved only, scheduled and expired ones left out), :258-263 (target role all or the user's role), :265-270 (newest first by default), :282-303 (page returned with the reaction count at :194-195).
Step 1 oval Record Announcement View: server/app/Http/Controllers/AnnouncementController.php:327-349 (one view per user and announcement, views_count incremented, a repeat answers "View already recorded.").
Step 2: server/app/Http/Controllers/AnnouncementController.php:351-361 (reaction stored once per user, count returned), :363-372 (reaction removed).
Step 3: server/app/Http/Controllers/NotificationController.php:13-33 (muted types excluded, unread count, newest first by sent_at).
Step 4: server/app/Http/Controllers/NotificationController.php:49-65 (one notification marked read), :67-78 (all unread notifications marked read).
Step 5: server/app/Http/Controllers/NotificationController.php:35-47 (preferences: the muted types saved from the mutable types), server/app/Models/Notification.php:19 (mutable types announcement, event, election, merchandise).
Step 6: client/src/utils/notificationLinks.js:42-45 (reference type normalized), :172-181 (getEntityDestination returns null when the role has no page for the entity or the type is unknown). The Open Linked Page behaviour lives in the web client, the only non-server source in this file.
-->

## Figure 36: System Use Case Model - Manage Approval Requests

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

## Figure 37: System Use Case Model - Manage Semester Compliance

| Field | Description |
|---|---|
| Use Case Name | Manage Semester Compliance |
| Purpose | To enable the SAO, Department Heads and organizations to manage the semester calendar, the compliance documents and the handover of officers. |
| Triggering Actor | Organization Admin, Department Head, SAO |
| Brief Description | The SAO manages academic years and semesters, adds requirement types and reviews the submitted documents. The Organization Admin uploads the compliance documents and prepares and acknowledges the officer handover, with an AI-drafted narrative and note as an option. The Organization Admin, Department Head and SAO view the compliance status, and the Department Head and SAO send reminders. |
| Precondition | The user is logged into the system with access to semester compliance for the user's role. |
| Post-condition | The calendar, requirement types, documents, review decisions and handover items are stored, and the compliance status is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For SAO) Creates an academic year with its semesters and activates a semester. (Manage Academic Years and Semesters) | 1.1. Checks that the dates do not overlap and that each semester lies inside its year, then saves them. (Check Semester Dates)<br>1.2. On activation, refuses a semester that has not started or a current semester with an election upcoming or open, otherwise completes the current semester and activates the chosen one. |
| 2. (For SAO) Adds a requirement type with a deadline and a template file or link. (Add Requirement Type) | 2.1. Saves the requirement type under the active semester, refuses a deadline outside it and notifies the administrators of every student organization. |
| 3. (For Organization Admin) Uploads the document for a requirement type, optionally with a semester narrative drafted by AI. (Upload Compliance Document) (Draft Semester Narrative with AI) | 3.1. Writes the narrative for editing from what the system recorded that semester, using a template if the AI service does not respond.<br>3.2. Checks the file and that the semester is open, stores it as submitted, replacing an earlier unapproved file, and notifies the SAO. |
| 4. The Organization Admin, Department Head or SAO opens Manage Semester Compliance to see the status of the semester documents. (View Compliance Status)<br>(For Department Head and SAO) Sends a reminder for an organization and a requirement type. (Send Compliance Reminder) | 4.1. Displays each requirement type with its deadline and status, for the user's organization or each organization in the user's scope.<br>4.2. Refuses a reminder for a requirement already approved, otherwise publishes it as an announcement and notifies the members of the organization. |
| 5. (For SAO) Selects a submitted document and approves or returns it. (Review Compliance Document) | 5.1. Requires remarks for a return, saves the decision and notifies the administrators of the organization. |
| 6. (For Organization Admin) Prepares a handover item, optionally with a handover note drafted by AI. (Prepare Officer Handover) (Draft Handover Note with AI) | 6.1. Drafts the note from the term's recorded figures, using a template if the AI service does not respond.<br>6.2. Refuses an acknowledged item, otherwise saves the item as prepared and notifies the incoming officers. |
| 7. (For the incoming Organization Admin) Acknowledges a prepared item. (Acknowledge Handover) | 7.1. Accepts only an incoming officer whose term has started, once for each item, marks it acknowledged and notifies the officer who prepared it. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 28 and D:/Claude/scratch/hiusa-t027/L2-8.detailed.md (which holds the code provenance for each step).
Step 1: app/Http/Controllers/AcademicYearController.php:32 (store), :278 (assertNoOverlap); app/Http/Controllers/AcademicSemesterController.php:41-68 (store), :70 (updateDates), :296-306 (validateDates: inside the year, no overlap), :106-147 (activate: :119-121 not before the start, :122-125 upcoming or open election of the current semester, :131-133 snapshot and completion of the active semester, :137-139 year made current); routes/api.php:221-233.
Step 2: app/Http/Controllers/ComplianceController.php:83 (storeRequirementType), :97-100 (active semester), :104 (deadline inside the semester), :129-141 (administrators of every student organization notified), :259-280 (template upload and link); routes/api.php:442-449 (SAO only).
Step 3: app/Http/Controllers/SemesterNarrativeController.php:20 (draft for the Admin's own organization), :27 (refused for an upcoming semester); app/Services/Ai/SemesterNarrativeDrafter.php:30-49 (Claude or Groq, template fallback); app/Http/Controllers/ComplianceController.php:506 (storeSubmission), :508-513 (file rules), :514 (closed semester refused), :538-547 and :567-569 (earlier unapproved file replaced), :610-621 (SAO notified); routes/api.php:450 and :454 (role ADMIN).
Step 4: app/Http/Controllers/ComplianceController.php:373 (status), :382-393 (own organization for the Admin, scoped organizations for the Department Head and SAO), :409-410 and :436-443 (requirement status); app/Http/Controllers/ComplianceReminderController.php:19 (store), :22-23 (roles and college scope), :32 ("This requirement has already been approved."), :53-67 (announcement), :75-82 (notifications); routes/api.php:451-452.
Step 5: app/Http/Controllers/ComplianceController.php:729 (reviewSubmission), :733 (remarks required for returned), :766-771 (decision saved), :804-817 (administrators notified); routes/api.php:457 (SUPER_ADMIN, the SAO).
Step 6: app/Http/Controllers/OfficerTransitionController.php:108 (draftNote), :152 (prepare), :158 ("This item was acknowledged and is now read only."), :167 and :174 (status prepared), :193-195 (incoming officers notified); app/Services/Ai/HandoverNoteDrafter.php:38-55 (template fallback); routes/elections/transition.php:11 and :16.
Step 7: app/Http/Controllers/OfficerTransitionController.php:200 (acknowledge), :205 (only an incoming officer whose term has started), :206 ("Only a prepared item can be acknowledged, and only once."), :209-216 (acknowledged, preparer notified).
-->

## Figure 38: System Use Case Model - Manage Clearance

| Field | Description |
|---|---|
| Use Case Name | Manage Clearance |
| Purpose | To enable the SAO to open and close clearance periods, signatories to sign the clearance of students, and Students to follow their own clearance. |
| Triggering Actor | Student, Organization Admin, Department Head, SAO |
| Brief Description | The SAO opens a clearance period with its required signatories, and the system adds a signature line for each active student. The Organization Admin, Department Head and SAO review the lines that wait for their role and clear, hold or reopen them. The Student views the status of their own clearance, and the SAO closes the period when the clearance ends. |
| Precondition | The user is logged into the system with the role required for the action. |
| Post-condition | The clearance period and the signature lines are stored with their status, the students are notified of each change, and the status of the clearance is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For SAO) The SAO opens a clearance period by entering the academic year, the title, the required signatories and the deadline. (Open Clearance Period) | 1.1. Validates the details and stores the period.<br>1.2. Adds a pending signature line for each required signatory of every active student, and adds the lines of students who join later when the period is synced. (Sync Student Signature Lines)<br>1.3. Notifies the students that the clearance is open. |
| 2. The Organization Admin, Department Head or SAO opens the signature lines that wait for their role, and filters them by period or status or searches for a student. (Review Clearance Signatures) | 2.1. Displays the lines of the role: the organization lines of the organization for the Organization Admin, the department head lines of the college for the Department Head and the SAO lines for the SAO, without those of an archived year. |
| 3. The Organization Admin, Department Head or SAO clears the line of a student, holds it with a reason, or reopens a cleared line with a reason. (Sign Clearance) | 3.1. Requires a reason to hold or reopen a line, and refuses a line that already has that status or belongs to an archived year.<br>3.2. Stores the status with the signatory and the time, and notifies the student that the clearance was updated or is complete. |
| 4. The Student opens the clearance page to see the status of each required signature. (View Own Clearance) | 4.1. Displays each clearance period of the student with the status and remarks of every signature, and whether the clearance is complete. |
| 5. (For SAO) The SAO closes the clearance period. (Close Clearance Period) | 5.1. Sets the deadline of the period to the current moment, which closes it, and refuses a period that is already closed or belongs to an archived year. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the clearance steps of old L2-8 (D:/Claude/scratch/hiusa-t027/L2-8.detailed.md, old steps 17 and 18). Detail dropped as developer level: archived year rules beyond the mention, role removal history rule, audit rows, the update route for a period.
Precondition and roles: server/routes/api.php:487-500 (period routes SUPER_ADMIN only for open, update, close and sync; student clearance route STUDENT only; signature routes SUPER_ADMIN, ADMIN, SBO_OFFICER, DEPARTMENT_HEAD).
Step 1: server/app/Http/Controllers/ClearanceController.php:39-65 (academic year, title, description, required roles from organization, department_head and sao, deadline; period stored), :67-69 and :525-540 (insertMissingRows adds a pending line per student and required role), :84 (students notified that the clearance opened).
Step 1 oval Sync Student Signature Lines: server/app/Http/Controllers/ClearanceController.php:206-243 (gives every active student who joined after the period opened the same lines; students already in the period are skipped; a closed period refuses it at :241-243; students notified at :223), :513-520 (active student memberships).
Step 2: server/app/Http/Controllers/ClearanceController.php:380-413 (signaturesIndex: SUPER_ADMIN sees the sao lines, DEPARTMENT_HEAD the department_head lines of the scoped organizations, others the organization lines of their own organization; filters period, status and student search at :383-385 and :398-406; archived years left out at :401).
Step 3: server/app/Http/Controllers/ClearanceController.php:415-428 (who may sign at :417-419 and :582-596; archived year refused; status pending, cleared or held with a reason required for held and for reopening), :430-447 (conflicts for an unchanged, already cleared or not cleared line; status, signer and time stored), :476-494 (student notified: "Your clearance was updated" or "Your clearance is complete").
Step 4: server/app/Http/Controllers/ClearanceController.php:350-378 (mine: periods of the student with every signature's status and remarks and is_complete), server/routes/api.php:498.
Step 5: server/app/Http/Controllers/ClearanceController.php:166-203 (a period has no status column; closing moves its deadline to now; an already closed period answers "This clearance period is already closed."; an archived year refuses at :170-172).
-->

## Figure 39: System Use Case Model - File Grievance

| Field | Description |
|---|---|
| Use Case Name | File Grievance |
| Purpose | To allow a Student to file a confidential grievance, and the Organization Admin and the SAO to follow it and update its status. |
| Triggering Actor | Student, Organization Admin, SAO |
| Brief Description | The Student files a grievance addressed to an organization the Student belongs to or to the SAO, optionally without a name, and the system classifies its category and urgency. The Organization Admin and the SAO follow the grievance and update its status, and the SAO may correct its classification. The Student tracks the grievance and may withdraw it before it is reviewed. |
| Precondition | The user is logged into the system with an active account. |
| Post-condition | The grievance is stored with its classification and its status is updated, and the Student is notified of each update. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the title and the description of the grievance and chooses the organization or the SAO to address it to. (File Grievance) | 1.1. Validates the title, the description and that the organization is one the Student belongs to.<br>1.2. Assigns a category and an urgency level, using an AI classification or keyword rules if the service does not answer (Classify Grievance).<br>1.3. Stores the grievance as submitted and notifies the SAO and the addressed organization. |
| 2. (Optional) The Student chooses to file the grievance without a name. (File Anonymously) | 2.1. Marks the grievance as anonymous and hides the name of the Student from the Organization Admin. |
| 3. The Student, Organization Admin or SAO opens the list of grievances and selects one. (Track Grievance) | 3.1. Displays the grievances of the Student, of the organization or all of them for the SAO, with their status, urgency and category. |
| 4. (For Organization Admin or SAO) The user moves the grievance to under review, resolved or dismissed, and enters remarks. (Update Grievance Status) | 4.1. Requires remarks for resolved or dismissed, and allows only the moves that follow the current status.<br>4.2. Stores the status, records it in the audit log and notifies the Student. |
| 5. (For SAO) The SAO corrects the category or the urgency of the grievance. (Reclassify Grievance) | 5.1. Stores the corrected values, keeps the first classification and records the correction in the audit log. |
| 6. The Student withdraws a grievance that was not reviewed. (Withdraw Grievance) | 6.1. Deletes the grievance and its notifications, or refuses if it is no longer submitted. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/GrievanceController.php:138-162 (title, description, addressed_to organization or sao, "Choose an organization you belong to."). 1.2 GrievanceController.php:163-168 (aiService grievanceClassification, php-fallback localClassification), :417-447 (keyword rules for urgency and category). 1.3 GrievanceController.php:170-182 (stored with status submitted), :203-229 (notifies the SAO and the organization administrators). Route role STUDENT: server/routes/api.php:482.
Step 2: 2.1 server/app/Http/Controllers/GrievanceController.php:144 (is_anonymous), :391-394 (redact hides submitted_by and submitter from an ADMIN), :223 (notification text for an anonymous filer).
Step 3: 3.1 server/app/Http/Controllers/GrievanceController.php:67-107 (index: Student own, Admin own organization, SAO all; status, urgency, category filters), :109-119 (show).
Step 4: 4.1 server/app/Http/Controllers/GrievanceController.php:234-262 (allowed status moves, remarks required_if resolved or dismissed), :380-389 (canTransition: SAO, or the Admin of the addressed organization). 4.2 GrievanceController.php:266-299 (status stored, audit row, notification "Your grievance was updated"). Route roles SUPER_ADMIN and ADMIN: server/routes/api.php:483.
Step 5: 5.1 server/app/Http/Controllers/GrievanceController.php:306-336 (updateClassification keeps machine_urgency and machine_category, audit grievance_classification_corrected), route role SUPER_ADMIN: server/routes/api.php:484.
Step 6: 6.1 server/app/Http/Controllers/GrievanceController.php:341-362 (a Student may delete only a submitted grievance, notifications deleted, "Only grievances that have not been reviewed can be deleted.").
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 28 (step 9 of that table).
-->

## Figure 40: System Use Case Model - Use AI Assistant

| Field | Description |
|---|---|
| Use Case Name | Use AI Assistant |
| Purpose | To enable users to ask the AI assistant questions, confirm the actions it proposes and review their earlier conversations. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users accept the Data Privacy Notice and ask the AI assistant a question, optionally with a file. The assistant answers with text generated by Claude, or by Groq when Claude is unavailable, and may propose an action that the user confirms or cancels. Users reopen earlier conversations and record what they did with a drafted note. |
| Precondition | The user is logged into the system. |
| Post-condition | The assistant has answered the user, each proposed action is carried out or cancelled, and the outcome of a drafted note is recorded. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user opens the AI assistant and accepts the Data Privacy Notice if it is shown. (Accept Data Privacy Notice) | 1.1. Checks whether the user has accepted the current notice and, if not, withholds the assistant and displays the notice.<br>1.2. On acceptance, stores the time and the notice version, records an audit entry and opens the chat. |
| 2. The user asks a question and may attach a JPG, PNG or WebP photo or a PDF of up to 5 MB. (Ask AI Assistant) (Attach File to Question) | 2.1. Validates the question and the file.<br>2.2. Generates the answer with Claude, or with Groq when Claude is unavailable. (Generate Text with Claude or Groq)<br>2.3. Stores the question and the answer in the user's conversation and displays the answer. |
| 3. (Optional) The user asks the assistant to do something in the system. (Propose Action) | 3.1. Displays the proposed action as a card with the fields to be filled, awaiting confirmation, and sets an expiry time. |
| 4. The user confirms or cancels the proposed action. (Confirm Proposed Action) (Cancel Proposed Action) | 4.1. On confirmation, validates the fields, carries out the action and displays the result.<br>4.2. On cancellation, changes nothing and displays "Cancelled. Nothing was changed."<br>4.3. If the card was already answered or has expired, displays that the request is no longer waiting for confirmation or that it expired. |
| 5. The user opens the list of earlier conversations and selects one. (View Conversation History) | 5.1. Displays the user's own conversations, newest first, and the messages of the chosen one. |
| 6. The user sends a drafted review note, semester narrative, handover note or report-check explanation as it is, edits it first, or discards it. (Record Output Outcome) | 6.1. Checks that the draft is one of these four kinds and was requested by the user.<br>6.2. Records the outcome as accepted, edited or discarded and refuses a second record for the same draft. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 29 and D:/Claude/scratch/hiusa-t027/L2-9.detailed.md (which holds the code provenance for each step).
Step 1: app/Http/Middleware/EnsurePrivacyConsent.php:25-26 (403 "Please accept the privacy notice first." until the current notice version is accepted); app/Http/Controllers/PrivacyConsentController.php:16 (store), :18-20 (acceptance required), :26-32 (time and version stored), :35-41 (audit entry privacy_consent_given); routes/api.php:112 and :121-124.
Step 2: app/Http/Controllers/AskAiController.php:57 (chat), :63-75 (question rules, JPG, PNG, WebP or PDF, 5 MB with the messages "Attach a JPG, PNG or WebP photo, or a PDF." and "That file is over 5 MB. Choose a smaller one."); app/Services/Ai/AskAiAttachments.php:31 (file stored with the message); app/Services/Ai/AskAiChatService.php:141 (conversation created), :633-634 (answer generated through the text generator); app/Providers/AppServiceProvider.php:44-52 (Claude with Groq as the fallback), app/Services/GroqResponsesService.php:102 (converse).
Step 3: app/Services/Ai/AskAiActions.php:648 (propose), :715-747 (card stored with the fields, status awaiting_confirmation and expires_at); app/Services/Ai/AskAiChatService.php:172-175 (a proposal is tried before an ordinary answer).
Step 4: app/Http/Controllers/AskAiActionController.php:24 (confirm), :31-40 (fields validated), :43-64 (action executed, result displayed), :67 (cancel), :76 ("Cancelled. Nothing was changed."), :114-116 ("This request is no longer waiting for confirmation."), :118-123 ("This request expired. Ask me again if you still want it.").
Step 5: app/Http/Controllers/AskAiController.php:155 (conversations: the user's own, newest first), :191 (showConversation, the messages of one conversation).
Step 6: app/Http/Controllers/AiOutputOutcomeController.php:15 (the four eligible kinds), :17 (store), :21-23 (404 "This draft could not be found." for another kind or another user's draft), :24-26 and :37-39 (409 "This draft has already been recorded."), :44-50 (discarded when no final text, accepted when equal to the stored text, otherwise edited); routes/api.php:119.
-->
