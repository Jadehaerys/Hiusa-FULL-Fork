# T-003: Use Case Diagrams and Descriptions

**Use Case Diagrams.** The use case diagrams show what each person can do in HIUSA and how each function is carried out. The system has six actors: the Student, the SBO Officer, the Treasurer (an SBO Officer whose position handles the finance functions of the organization), the Organization Admin, the Department Head and the Student Affairs Office (SAO). Their functions are grouped into twenty use cases, from Login Account and Manage Profile to Manage Transactions, Manage Elections and Use AI Assistant.

The diagrams (refer to Figures 20 to 40) begin with the main diagram in Figure 20, which lists the twenty use cases and the actors who reach each one. Figures 21 to 40 open each use case into a System Use Case Model. In each model the actors connect to the main use cases, and the sub use cases show the behaviour that is included in a main use case or that extends it. A description follows each model with its purpose, triggering actors, precondition and post-condition, and the steps taken by the user and by the system.

## Figure 20: Use Case Diagram of HIUSA

## Figure 21: System Use Case Model - Login Account

| Field | Description |
|---|---|
| Use Case Name | Login Account |
| Purpose | To allow users to sign in, sign up, recover their account, reach their dashboard and sign out. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users sign in with their email or school ID and password. A new Student signs up with a school record, an invited Department Head opens an invitation link, and a user who forgot the password recovers it with a mailed link. Each user reaches the dashboard of the role. |
| Precondition | The user has an account, a school record, or an invitation link. |
| Post-condition | The user is signed in, has a new password, or has signed out. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user enters the email or school ID and the password and submits. | 1.1. Displays the login form.<br>1.2. Checks the credentials.<br>1.3. If invalid, inactive or locked after too many attempts, displays a message and prompts retry.<br>1.4. If valid, creates a session and determines the role. |
| 2. (For Student) The Student enters the school ID, birth date, email and password and accepts the Data Privacy Notice.<br>(For Department Head) The Department Head opens the invitation link and enters the account details. | 2.1. Looks up the school record, or displays a message if none matches.<br>2.2. Creates the Student account and signs the Student in.<br>2.3. For an invitation link, checks that it is unused, then creates the Department Head account. |
| 3. If the login fails, the user selects Recover Account and enters the email or school ID. | 3.1. Mails a reset link when an active account matches. |
| 4. The user opens the link and enters a new password. | 4.1. Validates the link, updates the password and ends the earlier sessions. |
| 5. The user reaches the dashboard and later selects Sign Out. | 5.1. Loads the figures and waiting work of the role.<br>5.2. Ends the session. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/UserController.php:884-890 (login takes identifier or school_id and password). 1.2 UserController.php:918 (Hash::check against the stored password hash). 1.3 UserController.php:910-916 (too many failed attempts, 429), :920-927 (incorrect credentials message), :934-955 (archived college, inactive organization, inactive account messages). 1.4 UserController.php:957-977 (profile chosen, token issued with the user payload and role).
Step 2: 2.1 server/app/Http/Controllers/UserController.php:842-857 (registerLookup returns name, college, program, year level, section), server/app/Services/Edp/StudentSignup.php:45-48 (no match message). 2.2 UserController.php:860-881 (register validates school ID, birth date, email, password, privacy_accepted, returns the token), StudentSignup.php:65-101 (creates the Student user). User text: UserController.php:869 (privacy_accepted), server/app/Http/Controllers/DepartmentHeadInvitationController.php:352-358 (account details, password, privacy). 2.3 DepartmentHeadInvitationController.php:330-380 (link must be valid, unused, not expired; account created; token returned).
Step 3: 3.1 server/app/Http/Controllers/UserController.php:989-1032 (requestPasswordReset, identical message for unknown or inactive accounts), server/app/Services/PasswordResetService.php:21-54 (issues the token and mails the reset link).
Step 4: 4.1 server/app/Http/Controllers/UserController.php:1053-1085 (resetPassword validates token and password min 8 confirmed, updates the password, deletes all tokens, returns "Password updated successfully").
Step 5: 5.1 server/app/Http/Controllers/AdminDashboardController.php:24-37 (organization home figures), server/app/Services/Dashboard/DashboardBriefingService.php:83-93 (build per role). 5.2 UserController.php:1087-1093 (deletes the current access token, "Successfully logged out").
Brief Description, last sentence: the dashboard sentence of docs/revisions/T-028-system-revisions.md 2.3 (role dashboards per step 5 sources).
Oval mapping (oval -> step):
Enter Login Credentials -> step 1.1
Validate Credentials -> step 1.2
Sign Up with School Record -> step 2.2
Look Up School Record -> step 2.1
Accept Invitation Link -> step 2.3
Recover Account -> step 3.1
Send Reset Link -> step 3.1
Reset Password -> step 4.1
Access Role-Based Dashboard -> step 5.1
Load Dashboard Data -> step 5.1
Sign Out -> step 5.2
-->

## Figure 22: System Use Case Model - Manage Profile

| Field | Description |
|---|---|
| Use Case Name | Manage Profile |
| Purpose | To enable users to update their details and password and to switch between their organization profiles. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users edit their name, email, contact number and notification preferences and change their password. A change of name or email asks for the current password. Users with profiles in several organizations switch the active profile. |
| Precondition | The user is logged into the system with an existing profile. |
| Post-condition | The user's profile or password is updated, or the chosen profile is active. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user accesses the profile page from the side panel. | 1.1. Displays the profile page with editable fields (e.g., name, email, contact number). |
| 2. The user edits the details and submits the changes. | 2.1. Validates the name, email and contact number.<br>2.2. If the name or email changed, requires the current password.<br>2.3. If invalid, displays an error message and prompts correction.<br>2.4. If valid, saves the profile and displays the updated details. |
| 3. The user enters the current password and a new password with its confirmation. | 3.1. Checks the current password.<br>3.2. If incorrect, or the new password is shorter than 8 characters or not confirmed, displays an error message.<br>3.3. If valid, saves the new password and ends the other sessions. |
| 4. The user opens the profile switcher and selects another organization profile. | 4.1. Lists the profiles and marks the active one.<br>4.2. Checks that the profile belongs to the user and that it and its organization are active.<br>4.3. If not, displays an error message.<br>4.4. If so, makes it the active profile. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Fields and wording of Precondition follow the reference's Manage Profile description (p98). Actors: design.json uc02 (All Users, listed as the five roles).
Step 1: 1.1 app/Http/Controllers/UserController.php:1131 (the profile payload the page shows), routes/api.php:98 and 99 (profile routes, every role).
Step 2: UserController.php:1096 (updateProfile), :1100-1113 (validation of first_name, last_name, contact_number format, unique email), :1115-1125 (changing name or email needs the current password: "Enter your current password to change your name or email." / "Current password is incorrect."), :1129 (update), :1131 (returns the updated profile).
Step 3: UserController.php:1134 (updatePassword), :1138-1141 (current password required, new password min 8 and confirmed), :1143-1145 ("Current password is incorrect." 422), :1151 (saves the new password), :1152 (deletes the account's other tokens), :1154 ("Password updated successfully.").
Step 4: 4.1 app/Http/Controllers/AccountProfileController.php:25 (index, the account's profiles with organization and the active profile id). 4.2 to 4.4 AccountProfileController.php:38 (switch), :41-44 (refused with "Account profile not available." unless the profile is the user's own, active, with an active organization), :51-54 (token profile changed, active profile and user payload returned).
Oval mapping (oval -> step):
Edit Profile Details -> step 2.4
Validate Profile Changes -> step 2.1
Change Password -> step 3.3
Validate Current Password -> step 3.1
View My Profiles -> step 4.1
Switch Organization Profile -> step 4.4
-->

## Figure 23: System Use Case Model - Register Organization

| Field | Description |
|---|---|
| Use Case Name | Register Organization |
| Purpose | To enable Students to apply to register a student organization and Department Heads and the SAO to review it. |
| Triggering Actor | Student, Department Head, SAO |
| Brief Description | The Student applies with the organization details and documents, tracks the application and resubmits it if it is returned. The Department Head endorses the application to the SAO or returns it, and the SAO approves, returns or rejects it. An approval creates the organization. |
| Precondition | The user is logged into the system and the Student has been allowed to apply. |
| Post-condition | The decision is stored and the Student is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the organization's name, acronym, description and position title, attaches each required document and submits. | 1.1. Displays the form with the required documents.<br>1.2. Validates the details and documents, and refuses a name or acronym already in use.<br>1.3. Stores the application as waiting for the Department Head and notifies the Department Heads. |
| 2. The Student opens the application to follow its progress. | 2.1. Displays the status with the remarks of the reviewers. |
| 3. The Department Head or the SAO opens a waiting application, marks each requirement as OK, missing or needs changes and, optionally, writes a note. | 3.1. Displays the application, its documents and its history.<br>3.2. Saves a note without changing the status. |
| 4. (For Department Head) The Department Head endorses the application or returns it with remarks.<br>(For SAO) The SAO approves, returns or rejects it. | 4.1. Requires every requirement OK for an endorsement or approval, and a remark for a return or rejection.<br>4.2. Sets the application as waiting for the SAO, returned, approved or rejected.<br>4.3. If approved, creates the organization and an Organization Admin profile for the Student.<br>4.4. Stores the decision and notifies the Student. |
| 5. (For returned application) The Student corrects the application and resubmits it. | 5.1. Validates the changes, clears the earlier decision and returns the application to the Department Head. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Detail dropped as developer level: file types and sizes, field length limits, locking, audit rows, review file attachments.
Precondition: server/app/Http/Controllers/OrganizationApplicationController.php:82 (an open grant from the Department Head is required), :86-89 (no requirement types for the semester refuses the application).
Step 1: 1.1 server/app/Http/Controllers/OrganizationApplicationController.php:62-76 (form data: can_apply, requirements of the active semester). 1.2 :79-99 (validation of name, acronym, description, position title and one file per requirement; unique name and acronym). 1.3 :114-126 (status pending_dean, round 1), :139 and :277-285 (Department Heads of the college notified, title "Organization application awaiting your review").
Step 2: 2.1 server/app/Http/Controllers/OrganizationApplicationController.php:62-76 (applications of the Student with status), :144-150 (detail); server/app/Services/OrganizationApplicationPresenter.php:24 (status, round, remarks) and :38-60 (requirement marks with notes by round and stage).
Step 3: 3.1 server/app/Http/Controllers/OrganizationApplicationReviewController.php:72-77 (detail with history), :256-272 (history of comments and decisions from the audit log), :164-171 (requirement status values), server/app/Models/OrganizationApplicationRequirementReview.php:9 (ok, missing, needs_changes), :197-206 (marks stored per requirement, round and stage). 3.2 OrganizationApplicationReviewController.php:229-243 (a note that never touches the status, the requirement marks or the applicant's notifications).
Step 4: 4.1 server/app/Http/Controllers/OrganizationApplicationReviewController.php:165-166 (Department Head actions endorse or return, SAO actions approve, return, reject), :184-195 (every requirement OK, remark or marked requirement to return, remark for reject). 4.2 :208-212 (status pending_sao, returned, approved, rejected). 4.3 :210 and :275-305 (approve creates the organization, the ADMIN position and the Organization Admin profile of the applicant, copies the documents). 4.4 :307-327 (notification to the Student: "Your application is with the SAO", "Your application was returned", approval and rejection texts; SAO notified on endorse at :310-313).
Step 5: 5.1 server/app/Http/Controllers/OrganizationApplicationController.php:152-169 (only a returned application; same details; replacement files only where changed), :183-208 (replaced and obsolete documents), :210-218 (status back to pending_dean, round plus one, earlier decision fields cleared), :228 and :277-285 (title "Resubmitted organization application awaiting your review").
Oval mapping (oval -> step):
Apply to Register Organization -> step 1.1
Validate Application Documents -> step 1.2
Track Application Status -> step 2.1
Review Application Documents -> step 3.1
Comment on Application -> step 3.2
Endorse or Return Application -> step 4.2
Approve, Return or Reject Application -> step 4.2
Create Organization and Admin Profile -> step 4.3
Notify Applicant -> step 4.4
Resubmit Returned Application -> step 5.1
-->

## Figure 24: System Use Case Model - Manage Accounts

| Field | Description |
|---|---|
| Use Case Name | Manage Accounts |
| Purpose | To allow authorized users to manage member accounts, fingerprints and the records that decide who may sign up. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin registers, imports and updates member accounts and, with the SBO Officer, enrolls fingerprints. The Department Head manages the student registry and who may apply to register an organization. The SAO manages the colleges and organizations. |
| Precondition | The user is logged into the system with the permissions of the role. |
| Post-condition | The changes are stored and shown in the lists. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin enters the details of a new Student or SBO Officer, or uploads a CSV file of members. | 1.1. Validates the details, such as an unused email and school ID.<br>1.2. For a file, checks every row and imports only if no row has an error.<br>1.3. Stores the account with a temporary password. |
| 2. The Organization Admin edits a member, sets the account to inactive, or assigns a position and permissions. | 2.1. Validates the changes and refuses the ones the role may not make.<br>2.2. Refuses a change that leaves the organization without an active Admin.<br>2.3. Stores the change and records it in the audit log. |
| 3. (For Organization Admin or SBO Officer) The user enrolls a member's fingerprint after the member agrees. | 3.1. Requires consent, stores only the encrypted template and confirms. |
| 4. (For Department Head) The Department Head corrects a student record, invites a college member, or lets a student apply to register an organization. | 4.1. Validates the record and refuses a duplicate school ID.<br>4.2. Displays the college people, then mails a single-use invitation link.<br>4.3. Allows only a student of the college with no organization and notifies the student. |
| 5. (For SAO) The SAO adds, edits or archives a college and invites its Department Head, or archives or restores an organization. | 5.1. Validates a unique college name and code, then creates the college.<br>5.2. Mails the link to the Department Head unless one is active.<br>5.3. Archives or restores the organization. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/UserController.php:185-205 (memberRules with unique school_id and email at 471-479, assertStudentIsInRegistry at 205), server/app/Http/Controllers/UserController.php:180 (store). Student or SBO Officer only: UserController.php:196-202 (the Admin cannot name another organization head). 1.2 UserController.php:244-324 (CSV rows checked with the member rules, nothing written unless every row passes, dry_run only reports). 1.3 UserController.php:210-231 (must_change_password true, audit 'created').
Step 2: 2.1 server/app/Http/Controllers/UserController.php:492-566 (update refuses what the role may not change), server/app/Http/Controllers/AccountProfileController.php:300-336 (update validates the grant of role, position, modules). 2.2 AccountProfileController.php:300-336 (aborts "Assign another active Admin before changing the last one."). 2.3 UserController.php:614 (audit 'updated'), :750 (audit 'deactivated'), AccountProfileController.php:300-336 (writes audit organization_access_changed).
Step 3: 3.1 server/app/Http/Controllers/FingerprintController.php:33-84 (samples 4 to 8, consent_confirmed required, only the encrypted template stored at 69, "Fingerprint enrolled successfully.").
Step 4: 4.1 server/app/Http/Controllers/StudentRegistryController.php:67-112 (same rules as the CSV import, refuses a school ID already in the records, "own college only"). 4.2 server/app/Http/Controllers/CollegePeopleController.php:28-48 (people of the college), server/app/Http/Controllers/DepartmentHeadInvitationController.php:114-160 (inviteStaff creates a link and mails it unless mail is off). 4.3 server/app/Http/Controllers/ApplicantGrantController.php:42-79 (student of the college with an account, not already in an organization, grant stored, notification "You can apply for an organization").
Step 5: 5.1 server/app/Http/Controllers/CollegeController.php:38-69 (name and code unique, college created with its home organization), :141 (update), :215 (archive). 5.2 server/app/Http/Controllers/DepartmentHeadInvitationController.php:76-111 (refuses when the college has an active head, link created, mailed only when mail is on). 5.3 server/app/Http/Controllers/OrganizationLifecycleController.php:119-159 (archive an active student organization, restore an archived one, audit rows).
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 21 (steps 5, 6, 9 and 10 of that table).
Oval mapping (oval -> step):
Register Member Account -> step 1.3
Validate Account Details -> step 1.1
Import Member Accounts -> step 1.2
Update or Deactivate Member Account -> step 2.3
Assign Positions and Permissions -> step 2.2
Enroll Fingerprint -> step 3.1
Store Fingerprint Template -> step 3.1
Manage Student Registry -> step 4.1
Manage College People -> step 4.2
Send Invitation Link -> step 4.2 and step 5.2
Grant Right to Apply -> step 4.3
Manage Colleges -> step 5.1
Archive or Restore Organization -> step 5.3
-->

## Figure 25: System Use Case Model - Manage Transactions

| Field | Description |
|---|---|
| Use Case Name | Manage Transactions |
| Purpose | To enable finance officers to record income, expenses, collections, invoices and cash advances, and students to see their receipts. |
| Triggering Actor | Treasurer, Organization Admin, Student |
| Brief Description | The Treasurer and Organization Admin record transactions with receipts, correct the ledger, record collections and issue invoices. The Organization Admin also verifies collections and manages cash advances. The Student views receipts and the statement. |
| Precondition | The user is logged into the system with financial access. |
| Post-condition | The records are stored and the ledger is updated. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin enters an income or expense, attaches the official receipt, which an expense requires, and submits. | 1.1. Displays the form with the categories.<br>1.2. Validates the details and refuses an expense with no receipt.<br>1.3. Stores the transaction, updates the ledger and the budget, and notifies the payer. |
| 2. The Treasurer or Organization Admin opens the ledger and edits or archives a transaction with a reason. | 2.1. Displays the ledger with the category totals.<br>2.2. Lets only the recorder or the Admin change it, requires a reason and adjusts the budget. |
| 3. The Treasurer or Organization Admin records a collection.<br>(For Organization Admin) The Admin verifies a collection recorded by someone else. | 3.1. Validates and stores the collection as pending.<br>3.2. Refuses the user's own collection, otherwise marks it verified and posts it as income. |
| 4. The Treasurer or Organization Admin issues an invoice to a student and records its payments.<br>(For Organization Admin) The Admin requests a cash advance, which another Admin approves. | 4.1. Validates the invoice, stores it and notifies the student.<br>4.2. Refuses a payment above the balance, otherwise posts it as income.<br>4.3. Refuses approval of the user's own request, posts the release as an expense and each repayment as income. |
| 5. The Student, Treasurer or Organization Admin opens the receipts and statement and downloads a receipt as a PDF. The Student also opens where fees go. | 5.1. Displays the receipts, the statement and, for the Student, how the fees were used.<br>5.2. Generates the receipt as a PDF. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-2.detailed.md and descriptions.md Figure 22. The Treasurer is an SBO Officer whose position handles finance (routes/api.php:326 role ADMIN,SBO_OFFICER with finance.writer).
Step 1: 1.1 client page (no server line); the categories come with the form. 1.2 app/Http/Controllers/TransactionController.php:270 (store), :272 (validation), :282-284 (expense with no receipt refused: "Attach the official receipt for this expense."). 1.3 TransactionController.php:313-323 (receipt number), :325-339 (transaction stored, budget moved at :337, payer notified at :339 and :934-950 "Receipt Available"); routes/api.php:326.
Step 2: 2.1 TransactionController.php:56 (index, ledger with filters by search, type, budget, event, dates at :58-109). 2.2 :353 (update), :369-371 ("You can only change transactions you recorded." unless ADMIN), :373 (edit_reason min 5), :427-446 (budget moved, audit with reason), :554 (archive), :556-562 (reason min 5), :573-575 (only own unless ADMIN), :598-606 (budget given back, archived_at, archive_reason, audit; the receipt file stays).
Step 3: 3.1 app/Http/Controllers/FinancialAccountabilityController.php:117 (storeCollection), :119 (amount and source rules), :125-133 (stored, status pending by the column default at database/migrations/2026_08_27_000001_add_financial_accountability_tables.php:30, audit). 3.2 :139 (verifyCollection), :145-148 ("Only pending collections can be verified." and "You cannot verify your own collection."), :149-150 (ledger income posted, status verified); routes/api.php:333-334 (record by ADMIN,SBO_OFFICER, verify by ADMIN).
Step 4: 4.1 FinancialAccountabilityController.php:408 (storeInvoice), :417 ("The student must belong to your organization."), :446-447 (stored, notifyInvoiceIssued). 4.2 :452 (recordInvoicePayment), :464-465 ("Payment cannot exceed the invoice balance."), :466-471 (posted to the ledger as income, status set, student notified); routes/api.php:343-344. 4.3 :188 (storeAdvance), :203 (approveAdvance), :206-207 ("You cannot approve your own cash advance."), :217 (releaseAdvance, expense posted at :225), :234 (repayAdvance, income posted at :247), :212 and :228 (borrower notified of the approval and the release), :252 (approver notified of a repayment), routes/api.php:337-340 (role ADMIN).
Step 5: 5.1 TransactionController.php:501 (personalReceipts); FinancialAccountabilityController.php:258 (invoices: a student's own, with payments, for the statement); app/Http/Controllers/StudentFeeUsageController.php:10 (fee usage, route api.php:117 role STUDENT); routes/api.php:321-322 (receipts for ADMIN, SBO_OFFICER, DEPARTMENT_HEAD, STUDENT). 5.2 TransactionController.php:514 (personalReceiptPdf, rendered PDF at :522).
Oval mapping (oval -> step):
Record Transaction -> step 1.3
Attach Receipt -> step 1.2
Review Ledger -> step 2.1
Correct or Archive Transaction -> step 2.2
Record Collection -> step 3.1
Verify Collection -> step 3.2
Issue Invoice -> step 4.1
Record Invoice Payment -> step 4.2
Manage Cash Advance -> step 4.3
View Receipts and Statement -> step 5.1
Download Receipt PDF -> step 5.2
View Fee Usage -> step 5.1
-->

## Figure 26: System Use Case Model - Manage Budgets

| Field | Description |
|---|---|
| Use Case Name | Manage Budgets |
| Purpose | To enable the Treasurer and Organization Admin to propose and monitor budgets, and Department Heads to approve or return them. |
| Triggering Actor | Treasurer, Organization Admin, Department Head |
| Brief Description | The Treasurer and Organization Admin create a budget after previewing the recommended allocation, and the Department Head approves it or returns it. For an approved budget they request advice, forecast income and expenses and view forecast accuracy. |
| Precondition | The user is logged into the system with finance access. |
| Post-condition | Budgets are decided, and the advice and forecasts are stored. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin enters the budget title, allocated amount, warning threshold and, optionally, the event, and reviews the recommended allocation before saving the budget. | 1.1. Displays the recommended allocation, the safe spending limit and the reserve, calculated from the current forecast, the free money in the ledger and the budgets already waiting for approval, and shows how far the amount is above the recommendation, if it is.<br>1.2. Validates the budget and stores it as a draft when the Treasurer creates it, or sends it for approval when the Organization Admin creates it. |
| 2. The Organization Admin submits a draft or returned budget for approval.<br>(For Department Head) The Department Head approves the budget or returns it with remarks. | 2.1. Refuses a budget that is not a draft or returned.<br>2.2. Sets the budget as pending and requests the approval of the Department Head.<br>2.3. Requires remarks for a return, sets the budget as approved or returned and notifies the requester. |
| 3. The Treasurer or Organization Admin requests advice for an approved budget. | 3.1. Calculates the safe spending limit, recommended allocation and overspending risk from the balance and the forecast.<br>3.2. Words the advice with an AI language model, or keeps the rule-based text. |
| 4. The Treasurer or Organization Admin requests a forecast of income and expenses. | 4.1. Projects next month's income, expenses and balance from the last 12 months.<br>4.2. Stores the forecast with its safe spending limit and risk. |
| 5. (Optional) The user opens the forecast accuracy page. | 5.1. Displays each saved forecast beside what actually happened. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps for budget preview, submission, approval, advice and forecast of old L2-2 (D:/Claude/scratch/hiusa-t027/L2-2.detailed.md, old steps 12 to 16). Detail dropped as developer level: amount limits, the forecast API fallbacks, stored model details, audit rows. Step 1.1 is the text of docs/revisions/T-028-system-revisions.md section 3.4, verbatim.
Precondition: server/routes/api.php:310-316 (budget routes: roles ADMIN, SBO_OFFICER with finance.writer for writes, DEPARTMENT_HEAD for reading), :350-352 (forecast routes).
Step 1: 1.1 server/app/Http/Controllers/BudgetController.php:68-80 (allocation preview, nothing saved). 1.2 :84-90 (validation of title, allocated amount, warning threshold, event, semester), :96 (draft for an SBO Officer), :100-109 (allocation advice stored, status draft or submitted), :111-119 (an approval request is created at once when the budget is not a draft), :533-536 (pending_department_head).
Step 2: 2.1 server/app/Http/Controllers/BudgetController.php:227-228 (only a draft or returned budget, message "Only a draft or a returned budget can be submitted."). 2.2 :232-247 (allocation advice refreshed, approval request created for the role in config/approvals.php or restarted at the Department Head), server/routes/api.php:314 (role ADMIN), server/config/approvals.php:6 (budget routed to DEPARTMENT_HEAD). 2.3 server/app/Http/Controllers/ApprovalRequestController.php:211-214 (remarks required when rejected), :267-285 (decision stored, approval or rejection applied, requester notified), :485-520 (approveBudget sets submission_status approved when budget_final is null, server/config/approvals.php:17), :700-702 (rejection returns the budget).
Step 3: 3.1 server/app/Http/Controllers/BudgetController.php:313-315 (advice only once approved), :317-319 (current forecast or balance alone), :335-340 (advice from the advice service, rule based fallback), :375-381 (limit, allocation and risk stored); rules server/app/Services/BudgetAdviceRules.php:25-64 (available amount, safe limit at 0.8 of it, recommended allocation, risk). 3.2 BudgetController.php:355-373 (wording generated inside the advice request; dropped when a figure changes, rule text stands).
Step 4: 4.1 server/app/Http/Controllers/FinancialForecastController.php:81-95 (12 months by default, next month as the target, current month left out), :97 and :105 (the current unfinished month is left out of the trend); server/app/Services/Finance/ForecastModel.php:93-107 (ordinary least squares trend for income and expense). 4.2 FinancialForecastController.php:133-141 (advice and summary), :163-199 (forecast stored with the safe spending limit and risk).
Step 5: 5.1 server/app/Http/Controllers/FinancialForecastController.php:46-63 (accuracy: saved forecasts against the actual months and a backtest per readable organization), server/routes/api.php:351 (roles ADMIN, SBO_OFFICER, DEPARTMENT_HEAD).
Oval mapping (oval -> step):
Create Budget -> step 1.2
Preview Budget Allocation -> step 1.1
Submit Budget -> step 2.1
Request Department Head Approval -> step 2.2
Approve or Return Budget -> step 2.3
Get Budget Advice -> step 3.1
Calculate Safe Spending Limit -> step 3.1
Explain Advice with AI -> step 3.2
Forecast Income and Expenses -> step 4.1
Compute Forecast -> step 4.1
View Forecast Accuracy -> step 5.1
-->

## Figure 27: System Use Case Model - Manage Financial Reports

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

## Figure 28: System Use Case Model - Manage Events

| Field | Description |
|---|---|
| Use Case Name | Manage Events |
| Purpose | To enable organizations to propose and plan events and book venues, with review by the Department Head and SAO. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin proposes an event, uploads the SAO event files and generates an event plan, and the Department Head and SAO review the event. The Organization Admin and SBO Officer book a venue, and the SAO manages the venues. |
| Precondition | The user is logged into the system. |
| Post-condition | Events, files, plans, bookings and decisions are stored. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin proposes an event by entering its information and assigns the event personnel. | 1.1. Displays the event records and the proposal form.<br>1.2. Validates the event details, venue, budget and semester dates, and displays an error message if invalid.<br>1.3. If valid, stores the event, submits it to the Department Head and records the personnel. |
| 2. The Organization Admin uploads the SAO event files. | 2.1. Displays the SAO requirement checklist and stores the files. |
| 3. (For Department Head) The Department Head reviews the event and its files and approves or returns it.<br>(For SAO) The SAO clears or returns the event. | 3.1. Retrieves the event and its files.<br>3.2. Requires remarks for a return, refuses a clearance the Department Head has not approved, stores the decision and notifies the organization. |
| 4. The Organization Admin requests plan generation, then confirms the plan into tasks or discards it. | 4.1. Generates the timeline, phases and task checklist with an AI language model and saves a pending draft.<br>4.2. On confirmation, validates the deadlines and creates the tasks. |
| 5. The Organization Admin or SBO Officer books a venue for a time on one day.<br>(For SAO) The SAO maintains the venue list and approves or returns bookings. | 5.1. Displays the active venues with their booked slots.<br>5.2. Validates the time window and overlaps, stores the booking as pending and notifies the SAO.<br>5.3. Stores the venue changes and refuses to delete a venue with bookings.<br>5.4. Refuses an approval that overlaps an approved booking and notifies the organization. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-3.detailed.md (which holds the paper and code provenance) and descriptions.md Figure 23. Accuracy flag from design.md section 7.6(a): the Department Head and SAO review runs through the approval request chain, not the event status route.
Step 1: 1.1 app/Http/Controllers/EventController.php:58-127 (index, event records). 1.2 :264 (store), :270 (validation), :296-306 (venue and semester date checks, "Event dates must fall within the academic semester."). 1.3 :329 (status planning), :335 (submitToHead); app/Http/Controllers/EventPersonnelController.php:75 (store, personnel assignment), :211-222 (member notified).
Step 2: 2.1 app/Http/Controllers/EventRequirementController.php:161-181 (checklist), :183 (submit), :208-212 (sending with no files refused until the Department Head approved: "The Department Head must approve this event before it can be sent to the Student Affairs Office."), :226-257 (files stored), :259-265 (event goes back to the Department Head when files were added after its approval).
Step 3: 3.1 app/Http/Controllers/EventRequirementController.php:161-181 (event and files retrieved). 3.2 app/Http/Controllers/ApprovalRequestController.php:177-300 (review, remarks required when returned at :213, decision stored at :267-274, requester notified at :1008-1034), :639 (approveEvent), :653-655 (Department Head approval required first), :661-664 (status approved), :666-683 (members notified); app/Services/EventFileReview.php:64 (file marks recorded).
Step 4: 4.1 app/Http/Controllers/EventController.php:807 (generatePlan, cancelled event and start time checks), :927-950 (pending draft saved); app/Providers/AppServiceProvider.php:44-52 (Claude, or Groq as the fallback). 4.2 EventController.php:968 (confirmWorkflow, deadlines and assigned officers validated, tasks created, draft accepted at :1138), :1255-1272 (discard creates no tasks).
Step 5: 5.1 app/Http/Controllers/VenueController.php:14 (availability, booked slots), :50-65 (active venues for the role). 5.2 app/Http/Controllers/VenueBookingController.php:67 (store), :84-86 (one day between 5:00 AM and 10:00 PM), :105 and :131 (overlap with a pending or approved booking refused), :113-122 (stored as pending), :148-156 (SAO notified). 5.3 VenueController.php:67 (store, update and deactivate), :122-152 (delete refused for a venue with booking history). 5.4 VenueBookingController.php:164 (review), :187-188 (overlap with a booking approved meanwhile refused), :192-197 (decision stored), :225-240 (organization notified).
Oval mapping (oval -> step):
Propose Event -> step 1.3
Validate Event Details -> step 1.2
Assign Event Personnel -> step 1.3
Upload SAO Event Files -> step 2.1
Review Event and Files -> step 3.2
Generate Event Plan -> step 4.1
Confirm Event Plan -> step 4.2
Book Venue -> step 5.2
Check Venue Availability -> step 5.1
Review Venue Booking -> step 5.4
Manage Venues -> step 5.3
-->

## Figure 29: System Use Case Model - Record Attendance

| Field | Description |
|---|---|
| Use Case Name | Record Attendance |
| Purpose | To enable users to view the activity calendar and register for events, and officers to record attendance. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head |
| Brief Description | Users open the activity calendar and register for an approved event. The SBO Officer and Organization Admin record attendance by hand or by fingerprint. Users view the attendance summary within the scope of their role. |
| Precondition | The user is logged into the system and the event is approved or ongoing. |
| Post-condition | Registrations and attendance are stored and the summary is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user opens the Activity Calendar and selects an event. | 1.1. Displays the events that the role may see. |
| 2. (For Student, SBO Officer, Organization Admin) The user registers for an approved event that has not started.<br>(Optional) The user cancels the registration. | 2.1. Checks that the event is approved, has not started and has capacity left.<br>2.2. Stores the registration and notifies the organizers when the capacity is reached.<br>2.3. Refuses a cancellation if the user attended or the event started, otherwise cancels it. |
| 3. The SBO Officer or Organization Admin records a member as present, late, excused or absent. | 3.1. Displays the enrollment and dues standing of the member, which never blocks the check-in.<br>3.2. Validates the event and the member, refuses a duplicate and stores the record. |
| 4. (Optional) The SBO Officer or Organization Admin scans a student's fingerprint and confirms the identified student. | 4.1. Matches the scan against the enrolled fingerprints and displays the identified student.<br>4.2. Accepts the confirmation within its time limit, and refuses it if the attendance changed.<br>4.3. Stores the check-in as present, or the check-out time. |
| 5. The Student, SBO Officer, Organization Admin or Department Head opens the attendance summary. | 5.1. Displays every record of the event for the officers, and only the user's own records for the others. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the registration, attendance and fingerprint steps of old L2-3 (D:/Claude/scratch/hiusa-t027/L2-3.detailed.md, old steps 16 to 22). Detail dropped as developer level: matcher thresholds and the confirmation token, audit rows, filters and paging.
Precondition: server/app/Http/Controllers/EventController.php:1460-1462 and server/app/Http/Controllers/FingerprintController.php:130-132 (only approved or ongoing events accept attendance); FingerprintController.php:154 and :208 (fingerprint identification and confirmation need an enrolled member, and a connected reader at the client).
Step 1: 1.1 server/app/Http/Controllers/EventController.php:58-93 (events of the readable organizations; a student also reads the events of the clubs they belong to; all statuses for ADMIN, approved, ongoing and completed for the others, plus submitted events for DEPARTMENT_HEAD at :87-90).
Step 2: 2.1 server/app/Http/Controllers/EventRegistrationController.php:19-38 (event visible and registrable), :253-256 (isRegistrable: approved and in the future), :46-51 (already attended or registered refused), :53-66 (capacity from planning_details expected_participants, refused when reached). 2.2 :68-79 (registration stored or reactivated), :93-95 (organizers notified at capacity), :258-263. 2.3 :101-144 (cancel: refused after attendance at :122-124 and after the start at :126-128; otherwise status cancelled).
Step 3: 3.1 server/app/Http/Controllers/EventController.php:1304-1322 and server/app/Services/EventEligibility.php:9-14 (it only informs the officer: nothing blocks a check-in), :26-60 (enrollment in the school records and dues state). 3.2 EventController.php:1440-1444 (ADMIN and SBO_OFFICER only), :1452-1458 (member, method, status present, late, excused or absent), :1460-1462 (approved or ongoing), :1470-1476 (member belongs to the organization), :1478-1484 (duplicate refused), :1486-1496 (record stored).
Step 4: 4.1 server/app/Http/Controllers/FingerprintController.php:124-174 (scan matched within the organization, identified student returned with a confirmation to accept). 4.2 :176-206 (confirmation within the time limit, valid for the same operator and event), :244-256 (attendance changed before confirmation refused). 4.3 :216-243 (check-in stored as present, or the check-out time set).
Step 5: 5.1 server/app/Http/Controllers/EventController.php:1358-1438 (getAttendance: all records of the event with the totals present, late, excused and absent for ADMIN and SBO_OFFICER, only the user's own records otherwise at :1379-1382), :1324-1356 (personalAttendance: the Student's attended and missed totals), server/routes/api.php:269 and :291.
Oval mapping (oval -> step):
View Activity Calendar -> step 1.1
Register for Event -> step 2.2
Check Event Capacity -> step 2.1
Cancel Event Registration -> step 2.3
Record Attendance -> step 3.2
Check Attendance Eligibility -> step 3.1
Check In by Fingerprint -> step 4.1 and step 4.3
Confirm Student Match -> step 4.2
View Attendance Summary -> step 5.1
-->

## Figure 30: System Use Case Model - Manage Elections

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

## Figure 31: System Use Case Model - Cast Vote

| Field | Description |
|---|---|
| Use Case Name | Cast Vote |
| Purpose | To enable eligible members to file a candidacy, cast one secret ballot and view the election results. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Eligible members file or withdraw a candidacy and cast one anonymous vote. Every role views the released results. |
| Precondition | The user is logged into the system and the election is approved. |
| Post-condition | The candidacy or vote is recorded, a receipt is issued and the results are displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user files a candidacy, or a partylist with its members, and attaches the documents. | 1.1. Checks that filing is open and that each candidate may run.<br>1.2. If not eligible, displays an error message.<br>1.3. If eligible, stores the application as pending review and notifies the Organization Admins. |
| 2. (Optional) The user withdraws the application before voting opens. | 2.1. Checks that voting has not opened.<br>2.2. Marks the application as withdrawn. |
| 3. The user selects the preferred candidates for each position, or skips a position. | 3.1. Displays the candidates and refuses a user not on the voter list.<br>3.2. Checks that each position stays within its vote limit. |
| 4. The user reviews the summary and submits the vote. | 4.1. Displays the vote summary and requests confirmation.<br>4.2. If a vote was already cast, displays an error message.<br>4.3. If not, records the votes with no link to the voter and issues the receipt reference. |
| 5. The user opens Election Results. | 5.1. If the results are not released, displays a message that they are not available yet.<br>5.2. If released, displays the winners and any runoff or tie outcome. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 24 and D:/Claude/scratch/hiusa-t027/L2-4.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/ElectionApplicationController.php:88 (store), :92-93 (election running, "Candidacy filing is not open for this election." unless the filing phase), :104-106 (position, assertMayRun, assertEligible); app/Services/ElectionApplicationService.php:96-110 (assertMayRun: "... not a voting member of this organization, so you cannot run in its election."), :121-138 (assertEligible: executive rule and year levels), :372-384 (submit sets pending_review and notifies the Organization Admins); routes/elections/filing.php:9-22.
Step 2: app/Http/Controllers/ElectionApplicationController.php:204 (withdraw), :209 (statuses draft, pending_review, for_revision and approved may be withdrawn), :214-215 (assertCanWithdrawIn); app/Services/ElectionApplicationService.php:88-94 (assertCanWithdrawIn: "A candidacy cannot be withdrawn once voting has opened."), :387-403 (marked withdrawn, candidate row deleted).
Step 3: app/Http/Controllers/ElectionController.php:273-322 (show: candidates by position, voter roll refusal at :319); app/Http/Controllers/ElectionBallotController.php:33 (vote), :52-54 (voter list), :29-31 and :123-166 (any position may be skipped, choices checked against the vote limit, one for a single seat at :151-156).
Step 4: app/Http/Controllers/ElectionBallotController.php:63-67 ("You have already voted in this election."), :72-98 (ballot and votes stored, votes with voter_id null and day precision only), :77 and :109 (receipt reference returned), :106-113; C:/BSIT/React/Hiusa-FULL/client/src/pages/modules/elections/CastVotePage.jsx:249-269 (vote summary and confirmation).
Step 5: app/Http/Controllers/ElectionResultsController.php:32 (results), :42-43 (no results before the ballot is finalized and voting opens), :48-50 (Election results have not been released yet. for any role but the Organization Admin, and a reviewer who reads a tie awaiting a decision), :115-138 (votes, winners, runoff and resolution in the payload).
Oval mapping (oval -> user step . system sub-step):
Oval: File Candidacy or Partylist -> step 1.3
Oval: Check Filing Eligibility -> step 1.1
Oval: Withdraw Candidacy -> step 2.2
Oval: Cast Vote -> step 4.3
Oval: Check One Vote per Position -> step 3.2
Oval: Issue Vote Receipt -> step 4.3
Oval: View Election Results -> step 5.2
-->

## Figure 32: System Use Case Model - Manage Merchandise Orders

| Field | Description |
|---|---|
| Use Case Name | Manage Merchandise Orders |
| Purpose | To enable users to order merchandise and officers to verify, release and manage the orders. |
| Triggering Actor | Student, SBO Officer, Organization Admin |
| Brief Description | Users place, pay for, cancel and track orders. Officers verify payments and release orders. The Organization Admin manages the items. |
| Precondition | The user is logged into the system with access to merchandise. |
| Post-condition | Items, orders and claims are stored and the progress of each order is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Organization Admin) The Organization Admin adds or updates an item and uploads the GCash QR code. | 1.1. Validates and saves the item and its stock.<br>1.2. Saves the image as the GCash payment details. |
| 2. The user selects an item and a payment method and confirms the order. | 2.1. Checks that the item is offered and within the stock limit.<br>2.2. Records the order as pending, reserves the stock and creates a claim token. |
| 3. (Optional) The user submits the GCash proof, cancels the order or tracks it. | 3.1. Records the proof while the order awaits review.<br>3.2. If unpaid, cancels the order and returns the stock.<br>3.3. Displays the progress, and the claim token once paid. |
| 4. The SBO Officer or Organization Admin verifies the payment and enters the claim token. | 4.1. Checks that the amount equals the order total.<br>4.2. Passes an SBO Officer's verification to the Organization Admin, then marks the order paid.<br>4.3. If rejected, requires remarks and cancels the order.<br>4.4. If the token is unknown or used, displays an error message.<br>4.5. Otherwise marks the order as claimed and notifies the buyer. |
| 5. The SBO Officer or Organization Admin reviews the analytics and exports the orders. | 5.1. Displays the analytics and exports the orders as a CSV file. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-5 (D:/Claude/scratch/hiusa-t027/L2-5.detailed.md, old steps 1 to 21). Detail dropped as developer level: file types and sizes, variants and promotions, the Approvals module hand-off, audit rows, invoice settlement.
Precondition: server/routes/api.php:371-393 (merchandise and order routes by role), server/app/Http/Controllers/OrderController.php:439-441 (GCash unavailable until the QR code is uploaded).
Step 1: server/app/Http/Controllers/MerchandiseController.php:67-105 (item validated, saved, audit recorded), :107-133 (update with stock), server/routes/api.php:372-375 and :376 (role ADMIN, audit history).
Step 1 oval Set GCash Payment Details: server/app/Http/Controllers/GcashSettingsController.php:40-81 (image validated, saved as the organization's GCash QR code, audit gcash_qr_updated), server/routes/api.php:379 (role ADMIN).
Step 2: server/app/Http/Controllers/OrderController.php:417-431 (merchandise, quantity, payment method, 13-digit reference, proof), :443-446 (GCash needs reference and proof), :455-472 (item offered, 2 unpaid orders per item, stock), :499-519 (order pending, claim token), :521-523 (stock held, fulfillment team notified at :1007-1030).
Step 2 oval Check Stock: server/app/Http/Controllers/OrderController.php:455-486.
Step 3: server/app/Http/Controllers/OrderController.php:536-596 (submit proof only while pending and awaiting review, :579-581), :613-667 (cancel: pending only, refused after payment activity at :642-644, stock released at :653).
Step 3: server/app/Http/Controllers/OrderController.php:63-80 (order shown to the buyer or the fulfillment team), :104-110 (claim token hidden until the order is paid).
Step 4: server/app/Http/Controllers/OrderController.php:679-704 (status paid or cancelled, remarks required for cancelled, verified amount required of an SBO Officer, GCash reference and proof), :697-699 (amount must equal the order total), :733-769 (SBO Officer: officer review approved and an approval request for the Organization Admin), :770-777 and server/app/Services/OrderFulfillmentService.php:170-241 (approval marks the order paid, issues the receipt, notifies "Your merchandise payment was approved"), :243-274 (rejection cancels the order, releases the stock, notifies the buyer).
Step 4: server/app/Http/Controllers/OrderController.php:880-929 (claim by token: unknown :892-894, used :896-898, not paid :900-902, then claimed with the verifier and a notification "Order released"). Oval Verify Token: server/app/Http/Controllers/OrderController.php:944-975 (loads the buyer, items and receipt; same three refusals).
Step 5: server/app/Http/Controllers/OrderController.php:112-150 (analytics of buyers by group), :153-189 (CSV export of the filtered orders), server/routes/api.php:390-391 (roles ADMIN, SBO_OFFICER).
Oval mapping (oval -> user step . system sub-step):
Oval: Manage Items and Stock -> step 1.1
Oval: Set GCash Payment Details -> step 1.2
Oval: Place Order -> step 2.2
Oval: Check Stock -> step 2.1
Oval: Submit GCash Proof -> step 3.1
Oval: Cancel Order -> step 3.2
Oval: Track Order -> step 3.3
Oval: Verify Payment and Update Order -> step 4.2
Oval: Verify Token -> step 4.4
Oval: Claim Order by Token -> step 4.5
Oval: View Order Analytics and Export -> step 5.1
-->

## Figure 33: System Use Case Model - Manage Tasks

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

## Figure 34: System Use Case Model - Manage Announcements

| Field | Description |
|---|---|
| Use Case Name | Manage Announcements |
| Purpose | To enable authorized users to write, approve and publish announcements to their audience. |
| Triggering Actor | SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The SBO Officer, Organization Admin and Department Head write announcements, with an AI draft as an option, and publish or submit them for approval. The SAO publishes official announcements. |
| Precondition | The user is logged into the system with access to announcements. |
| Post-condition | Announcements are saved, published or scheduled, and the audience is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The SBO Officer, Organization Admin or Department Head writes an announcement with its title, text, audience and category, and may request an AI draft. | 1.1. Displays the announcement form.<br>1.2. If the details are invalid, displays a message.<br>1.3. If the daily draft allowance is used, refuses the draft request.<br>1.4. Otherwise displays a draft for review. |
| 2. The user edits or deletes an announcement. | 2.1. Validates and saves the changes.<br>2.2. On deletion, removes the announcement with its approval request. |
| 3. (For Organization Admin and Department Head) The user publishes the announcement.<br>(For SBO Officer) The user submits it for approval. | 3.1. Publishes the announcement and notifies the audience.<br>3.2. For the SBO Officer, marks the announcement as pending and records an approval request. |
| 4. The Organization Admin approves and publishes a pending announcement. | 4.1. If the user submitted the announcement, displays an error message.<br>4.2. Otherwise publishes it and notifies the officer and the audience. |
| 5. The SAO writes an official announcement, selects the recipients and publishes it now or on a scheduled date. | 5.1. Validates the details and builds the recipient list.<br>5.2. If published now, notifies each recipient.<br>5.3. If scheduled, holds it until the scheduled time, then notifies them. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 27 and D:/Claude/scratch/hiusa-t027/L2-7.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/AnnouncementController.php:391 (store), :397-410 (title, body, audience, category rules), :399 and :414-423 (the Department Head names one organization of the college or all), :393-395 (the SAO publishes only through global announcements).
Step 1: app/Http/Controllers/AnnouncementController.php:50 (generateDraft), :45 and :80-82, :104-109 (daily allowance, "You have used all announcement drafts available today"), :137-140 (template draft), :160-167 (draft returned for review); :876-886 (quota counted per user).
Step 2: app/Http/Controllers/AnnouncementController.php:500 (update), :514-524 (validation), :555-580 (an edited officer announcement returns to pending), :598-624 (destroy: approval request and record deleted, then the stored image).
Step 3: app/Http/Controllers/AnnouncementController.php:426-427 (Organization Admin and Department Head publish directly), :458 and :467-475 (an officer's announcement is pending and an approval request is created, required_role from config/approvals.php), :477-481 and :770-804 (notifications to the active members of the audience, author excluded), :643-645 (an officer cannot publish).
Step 4: app/Http/Controllers/AnnouncementController.php:667 ("You cannot approve your own announcement request." 403), :649-668 (pending request found), :672-690 (request approved, announcement published, requester notified through :929-943), :703 (audience notified).
Step 5: app/Http/Controllers/GlobalAnnouncementController.php:43 (store), :48-67 (publish now), :153-184 (validatedPayload: refusal when a selected scope has no organization or department), :186-203 (recipient list), :141 (publishScheduled), :205-213 (notification per recipient).
Oval mapping (oval -> user step . system sub-step):
Oval: Write Announcement -> step 1.1
Oval: Generate AI Draft -> step 1.4
Oval: Check Daily Quota -> step 1.3
Oval: Edit or Delete Announcement -> step 2.1
Oval: Publish Announcement -> step 3.1
Oval: Submit Announcement for Approval -> step 3.2
Oval: Approve and Publish Announcement -> step 4.2
Oval: Publish Official Announcement -> step 5.2
Oval: Schedule Official Announcement -> step 5.3
-->

## Figure 35: System Use Case Model - View Announcements and Notifications

| Field | Description |
|---|---|
| Use Case Name | View Announcements and Notifications |
| Purpose | To enable users to read the announcements meant for them and to read and manage their notifications. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users open the announcement feed to read the published announcements for their role and may react to them. All users open their notifications, mark them as read, mute types and open the page a notification refers to. |
| Precondition | The user is logged into the system. |
| Post-condition | The announcements and notifications are displayed for the role, and the views, reactions, read status and preferences are saved. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Student, SBO Officer, Organization Admin, Department Head) The user opens the announcement feed and may react to an announcement. | 1.1. Loads the published announcements for the role of the user, newest first, without those scheduled or expired.<br>1.2. Records one view of each announcement the user reads.<br>1.3. Stores or removes the reaction and returns the updated count. |
| 2. The user opens the notifications. | 2.1. Displays the notifications, newest first, with the unread count and without the muted types. |
| 3. (Optional) The user marks one or all notifications as read, or chooses the types to mute. | 3.1. Updates the read status of the selected notifications.<br>3.2. Saves the preferences, so that the muted types are no longer displayed. |
| 4. (Optional) The user selects a notification to open the page it refers to. | 4.1. Opens the page the notification refers to for the role of the user, or opens nothing if the role has no page for it. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-7 (D:/Claude/scratch/hiusa-t027/L2-7.detailed.md, old steps 13 to 19). Detail dropped as developer level: filter names, paging, scheduling and expiry rules beyond the mention, audit rows.
Precondition and actors: server/routes/api.php:162 and :169-171 (the announcement feed routes allow ADMIN, SBO_OFFICER, STUDENT and DEPARTMENT_HEAD; the SAO has no feed route and publishes through the global announcement routes at :252-256), :434-436 (notification routes allow all five roles including SUPER_ADMIN, the SAO). This is why step 1 is limited to four roles although the figure draws the grouped actor All Users.
Step 1: server/app/Http/Controllers/AnnouncementController.php:170-186 (search, category, sort), :188-202 (announcements of the organizations the user reads, plus SAO announcements sent to the user), :251-256 (published and approved only, scheduled and expired ones left out), :258-263 (target role all or the user's role), :265-270 (newest first by default), :282-303 (page returned with the reaction count at :194-195).
Step 1 oval Record Announcement View: server/app/Http/Controllers/AnnouncementController.php:327-349 (one view per user and announcement, views_count incremented, a repeat answers "View already recorded.").
Step 1: server/app/Http/Controllers/AnnouncementController.php:351-361 (reaction stored once per user, count returned), :363-372 (reaction removed).
Step 2: server/app/Http/Controllers/NotificationController.php:13-33 (muted types excluded, unread count, newest first by sent_at).
Step 3: server/app/Http/Controllers/NotificationController.php:49-65 (one notification marked read), :67-78 (all unread notifications marked read).
Step 3: server/app/Http/Controllers/NotificationController.php:35-47 (preferences: the muted types saved from the mutable types), server/app/Models/Notification.php:19 (mutable types announcement, event, election, merchandise).
Step 4: client/src/utils/notificationLinks.js:42-45 (reference type normalized), :172-181 (getEntityDestination returns null when the role has no page for the entity or the type is unknown). The Open Linked Page behaviour lives in the web client, the only non-server source in this file.
Oval mapping (oval -> user step . system sub-step):
Oval: View Announcement Feed -> step 1.1
Oval: Record Announcement View -> step 1.2
Oval: React to Announcement -> step 1.3
Oval: View Notifications -> step 2.1
Oval: Mark Notifications as Read -> step 3.1
Oval: Set Notification Preferences -> step 3.2
Oval: Open Linked Page -> step 4.1
-->

## Figure 36: System Use Case Model - Manage Approval Requests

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

## Figure 37: System Use Case Model - Manage Semester Compliance

| Field | Description |
|---|---|
| Use Case Name | Manage Semester Compliance |
| Purpose | To enable the SAO, Department Heads and organizations to manage the semester calendar, compliance documents and officer handover. |
| Triggering Actor | Organization Admin, Department Head, SAO |
| Brief Description | The SAO manages semesters and reviews documents. The Organization Admin uploads documents and prepares the officer handover. The Department Head and SAO view the status. |
| Precondition | The user is logged into the system with access to semester compliance. |
| Post-condition | The calendar, documents, decisions and handover items are stored and the status is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For SAO) Creates an academic year with its semesters, activates one and adds a requirement type. | 1.1. Checks that the dates do not overlap and saves them.<br>1.2. On activation, refuses a semester that has not started or has an election open.<br>1.3. Saves the requirement type and notifies the organization administrators. |
| 2. (For Organization Admin) Uploads the requirement document, optionally with an AI-drafted narrative. | 2.1. Drafts the narrative for editing, or from a template.<br>2.2. Checks the file and the open semester, stores it as submitted and notifies the SAO. |
| 3. The user opens Manage Semester Compliance.<br>(For Department Head and SAO) Sends a reminder.<br>(For SAO) Approves or returns a document. | 3.1. Displays each requirement type with its deadline and status.<br>3.2. Refuses a reminder for an approved requirement, otherwise publishes it as an announcement.<br>3.3. Requires remarks for a return and notifies the administrators. |
| 4. (For Organization Admin) Prepares a handover item, optionally with an AI-drafted note. | 4.1. Drafts the note from the figures of the term, or from a template.<br>4.2. Saves the item as prepared and notifies the incoming officers. |
| 5. (For incoming Organization Admin) Acknowledges a prepared item. | 5.1. Accepts an incoming officer whose term has started, once for each item, and notifies the preparer. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 28 and D:/Claude/scratch/hiusa-t027/L2-8.detailed.md (which holds the code provenance for each step).
Step 1: 1.1 app/Http/Controllers/AcademicYearController.php:32 (store), :278 (assertNoOverlap); app/Http/Controllers/AcademicSemesterController.php:41-68 (store), :70 (updateDates), :296-306 (validateDates: inside the year, no overlap); routes/api.php:221-233. 1.2 AcademicSemesterController.php:106-147 (activate: :119-121 not before the start, :122-125 upcoming or open election of the current semester, :131-133 snapshot and completion of the active semester, :137-139 year made current). 1.3 app/Http/Controllers/ComplianceController.php:83 (storeRequirementType), :97-100 (active semester), :104 (deadline inside the semester), :129-141 (administrators of every student organization notified), :259-280 (template upload and link); routes/api.php:442-449 (SAO only).
Step 2: 2.1 app/Http/Controllers/SemesterNarrativeController.php:20 (draft for the Admin's own organization), :27 (refused for an upcoming semester); app/Services/Ai/SemesterNarrativeDrafter.php:30-49 (Claude or Groq, template fallback). 2.2 app/Http/Controllers/ComplianceController.php:506 (storeSubmission), :508-513 (file rules), :514 (closed semester refused), :538-547 and :567-569 (earlier unapproved file replaced), :610-621 (SAO notified); routes/api.php:450 and :454 (role ADMIN).
Step 3: 3.1 app/Http/Controllers/ComplianceController.php:373 (status), :382-393 (own organization for the Admin, scoped organizations for the Department Head and SAO), :409-410 and :436-443 (requirement status). 3.2 app/Http/Controllers/ComplianceReminderController.php:19 (store), :22-23 (roles and college scope), :32 ("This requirement has already been approved."), :53-67 (announcement), :75-82 (notifications); routes/api.php:451-452. 3.3 ComplianceController.php:729 (reviewSubmission), :733 (remarks required for returned), :766-771 (decision saved), :804-817 (administrators notified); routes/api.php:457 (SUPER_ADMIN, the SAO).
Step 4: 4.1 app/Http/Controllers/OfficerTransitionController.php:108 (draftNote); app/Services/Ai/HandoverNoteDrafter.php:38-55 (template fallback). 4.2 OfficerTransitionController.php:152 (prepare), :158 ("This item was acknowledged and is now read only."), :167 and :174 (status prepared), :193-195 (incoming officers notified); routes/elections/transition.php:11 and :16.
Step 5: 5.1 app/Http/Controllers/OfficerTransitionController.php:200 (acknowledge), :205 (only an incoming officer whose term has started), :206 ("Only a prepared item can be acknowledged, and only once."), :209-216 (acknowledged, preparer notified).
Oval mapping (oval -> user step . system sub-step):
Oval: Manage Academic Years and Semesters -> step 1.2
Oval: Check Semester Dates -> step 1.1
Oval: Add Requirement Type -> step 1.3
Oval: Send Compliance Reminder -> step 3.2
Oval: Upload Compliance Document -> step 2.2
Oval: Draft Semester Narrative with AI -> step 2.1
Oval: Review Compliance Document -> step 3.3
Oval: View Compliance Status -> step 3.1
Oval: Prepare Officer Handover -> step 4.2
Oval: Acknowledge Handover -> step 5.1
Oval: Draft Handover Note with AI -> step 4.1
-->

## Figure 38: System Use Case Model - Manage Clearance

| Field | Description |
|---|---|
| Use Case Name | Manage Clearance |
| Purpose | To enable the SAO to open and close clearance periods, signatories to sign clearances, and Students to follow theirs. |
| Triggering Actor | Student, Organization Admin, Department Head, SAO |
| Brief Description | The SAO opens and closes clearance periods. The Organization Admin, Department Head and SAO clear, hold or reopen signature lines. The Student views their own clearance. |
| Precondition | The user is logged into the system with the role required for the action. |
| Post-condition | The signature lines are stored with their status, the students are notified and the clearance is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For SAO) Opens a clearance period with the academic year, required signatories and deadline. | 1.1. Validates the details and stores the period.<br>1.2. Adds a pending signature line for each required signatory of every active student, and later for students who join.<br>1.3. Notifies the students that the clearance is open. |
| 2. The Organization Admin, Department Head or SAO opens the signature lines that wait for their role, then clears the line of a student, holds it or reopens it with a reason. | 2.1. Displays the signature lines of the role.<br>2.2. If a hold or reopening has no reason, or the line already has that status, displays an error message.<br>2.3. Otherwise stores the status and notifies the student. |
| 3. The Student opens the clearance page to see the status of each required signature. | 3.1. Displays each clearance period with the status of every signature. |
| 4. (For SAO) Closes the clearance period. | 4.1. Sets the deadline of the period to the current moment, and refuses a period that is already closed. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the clearance steps of old L2-8 (D:/Claude/scratch/hiusa-t027/L2-8.detailed.md, old steps 17 and 18). Detail dropped as developer level: archived year rules beyond the mention, role removal history rule, audit rows, the update route for a period.
Precondition and roles: server/routes/api.php:487-500 (period routes SUPER_ADMIN only for open, update, close and sync; student clearance route STUDENT only; signature routes SUPER_ADMIN, ADMIN, SBO_OFFICER, DEPARTMENT_HEAD).
Step 1: server/app/Http/Controllers/ClearanceController.php:39-65 (academic year, title, description, required roles from organization, department_head and sao, deadline; period stored), :67-69 and :525-540 (insertMissingRows adds a pending line per student and required role), :84 (students notified that the clearance opened).
Step 1 oval Sync Student Signature Lines: server/app/Http/Controllers/ClearanceController.php:206-243 (gives every active student who joined after the period opened the same lines; students already in the period are skipped; a closed period refuses it at :241-243; students notified at :223), :513-520 (active student memberships).
Step 2: server/app/Http/Controllers/ClearanceController.php:380-413 (signaturesIndex: SUPER_ADMIN sees the sao lines, DEPARTMENT_HEAD the department_head lines of the scoped organizations, others the organization lines of their own organization; filters period, status and student search at :383-385 and :398-406; archived years left out at :401).
Step 2: server/app/Http/Controllers/ClearanceController.php:415-428 (who may sign at :417-419 and :582-596; archived year refused; status pending, cleared or held with a reason required for held and for reopening), :430-447 (conflicts for an unchanged, already cleared or not cleared line; status, signer and time stored), :476-494 (student notified: "Your clearance was updated" or "Your clearance is complete").
Step 3: server/app/Http/Controllers/ClearanceController.php:350-378 (mine: periods of the student with every signature's status and remarks and is_complete), server/routes/api.php:498.
Step 4: server/app/Http/Controllers/ClearanceController.php:166-203 (a period has no status column; closing moves its deadline to now; an already closed period answers "This clearance period is already closed."; an archived year refuses at :170-172).
Oval mapping (oval -> user step . system sub-step):
Oval: Open Clearance Period -> step 1.1
Oval: Sync Student Signature Lines -> step 1.2
Oval: Sign Clearance -> step 2.3
Oval: View Own Clearance -> step 3.1
Oval: Review Clearance Signatures -> step 2.1
Oval: Close Clearance Period -> step 4.1
-->

## Figure 39: System Use Case Model - File Grievance

| Field | Description |
|---|---|
| Use Case Name | File Grievance |
| Purpose | To allow a Student to file a confidential grievance, and the Organization Admin and SAO to update its status. |
| Triggering Actor | Student, Organization Admin, SAO |
| Brief Description | The Student files a grievance, optionally without a name, and the system classifies it. The Organization Admin and SAO update its status, and the SAO corrects its classification. The Student tracks or withdraws it. |
| Precondition | The user is logged into the system with an active account. |
| Post-condition | The grievance is stored with its classification and status, and the Student is notified of each update. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the title and description, chooses the organization or the SAO, and may file without a name. | 1.1. Validates the details and that the Student belongs to the organization.<br>1.2. Assigns a category and an urgency, using an AI classification or keyword rules.<br>1.3. If filed without a name, hides the name from the Organization Admin.<br>1.4. Stores the grievance as submitted and notifies the SAO and the organization. |
| 2. The Student, Organization Admin or SAO opens the list of grievances and selects one. | 2.1. Displays the grievances in scope with their status, urgency and category. |
| 3. (For Organization Admin or SAO) The user moves the grievance to under review, resolved or dismissed, and enters remarks. | 3.1. Requires remarks for resolved or dismissed, and allows only valid moves.<br>3.2. Stores the status and notifies the Student. |
| 4. (For SAO) Corrects the category or the urgency of the grievance. | 4.1. Stores the corrected values and keeps the first classification. |
| 5. The Student withdraws a grievance that was not reviewed. | 5.1. Deletes the grievance, or displays an error message if it is no longer submitted. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/GrievanceController.php:138-162 (title, description, addressed_to organization or sao, "Choose an organization you belong to."). 1.2 GrievanceController.php:163-168 (aiService grievanceClassification, php-fallback localClassification), :417-447 (keyword rules for urgency and category). 1.3 GrievanceController.php:144 (is_anonymous), :391-394 (redact hides submitted_by and submitter from an ADMIN), :223 (notification text for an anonymous filer). 1.4 GrievanceController.php:170-182 (stored with status submitted), :203-229 (notifies the SAO and the organization administrators). Route role STUDENT: server/routes/api.php:482.
Step 2: 2.1 server/app/Http/Controllers/GrievanceController.php:67-107 (index: Student own, Admin own organization, SAO all; status, urgency, category filters), :109-119 (show).
Step 3: 3.1 server/app/Http/Controllers/GrievanceController.php:234-262 (allowed status moves, remarks required_if resolved or dismissed), :380-389 (canTransition: SAO, or the Admin of the addressed organization). 3.2 GrievanceController.php:266-299 (status stored, audit row, notification "Your grievance was updated"). Route roles SUPER_ADMIN and ADMIN: server/routes/api.php:483.
Step 4: 4.1 server/app/Http/Controllers/GrievanceController.php:306-336 (updateClassification keeps machine_urgency and machine_category, audit grievance_classification_corrected), route role SUPER_ADMIN: server/routes/api.php:484.
Step 5: 5.1 server/app/Http/Controllers/GrievanceController.php:341-362 (a Student may delete only a submitted grievance, notifications deleted, "Only grievances that have not been reviewed can be deleted.").
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 28 (step 9 of that table).
Oval mapping (oval -> user step . system sub-step):
Oval: File Grievance -> step 1.4
Oval: Classify Grievance -> step 1.2
Oval: File Anonymously -> step 1.3
Oval: Track Grievance -> step 2.1
Oval: Update Grievance Status -> step 3.2
Oval: Reclassify Grievance -> step 4.1
Oval: Withdraw Grievance -> step 5.1
-->

## Figure 40: System Use Case Model - Use AI Assistant

| Field | Description |
|---|---|
| Use Case Name | Use AI Assistant |
| Purpose | To enable users to ask the AI assistant questions and confirm the actions it proposes. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users accept the Data Privacy Notice and ask the AI assistant a question. The assistant answers and may propose an action that the user confirms or cancels. |
| Precondition | The user is logged into the system. |
| Post-condition | The assistant has answered, each proposed action is carried out or cancelled, and the outcome of a draft is recorded. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user opens the AI assistant and accepts the Data Privacy Notice if it is shown. | 1.1. If the current notice is not accepted, withholds the assistant and displays the notice.<br>1.2. On acceptance, stores the acceptance and opens the chat. |
| 2. The user asks a question, may attach a photo or PDF of up to 5 MB, and may request an action. | 2.1. Validates the question and the file.<br>2.2. Generates the answer with Claude, or with Groq when Claude is unavailable, and stores it.<br>2.3. For a requested action, displays a proposal awaiting confirmation, with an expiry time. |
| 3. The user confirms or cancels the proposed action. | 3.1. On confirmation, validates the fields, carries out the action and displays the result.<br>3.2. On cancellation, changes nothing.<br>3.3. If the proposal was already answered or has expired, displays a message. |
| 4. The user opens the list of earlier conversations and selects one. | 4.1. Displays the user's own conversations, newest first, and the chosen messages. |
| 5. The user sends a drafted note as it is, edits it first, or discards it. | 5.1. Checks that the user requested the draft.<br>5.2. Records the outcome as accepted, edited or discarded, once for each draft. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 29 and D:/Claude/scratch/hiusa-t027/L2-9.detailed.md (which holds the code provenance for each step).
Step 1: app/Http/Middleware/EnsurePrivacyConsent.php:25-26 (403 "Please accept the privacy notice first." until the current notice version is accepted); app/Http/Controllers/PrivacyConsentController.php:16 (store), :18-20 (acceptance required), :26-32 (time and version stored), :35-41 (audit entry privacy_consent_given); routes/api.php:112 and :121-124.
Step 2: app/Http/Controllers/AskAiController.php:57 (chat), :63-75 (question rules, JPG, PNG, WebP or PDF, 5 MB with the messages "Attach a JPG, PNG or WebP photo, or a PDF." and "That file is over 5 MB. Choose a smaller one."); app/Services/Ai/AskAiAttachments.php:31 (file stored with the message); app/Services/Ai/AskAiChatService.php:141 (conversation created), :633-634 (answer generated through the text generator); app/Providers/AppServiceProvider.php:44-52 (Claude with Groq as the fallback), app/Services/GroqResponsesService.php:102 (converse).
Step 2: app/Services/Ai/AskAiActions.php:648 (propose), :715-747 (card stored with the fields, status awaiting_confirmation and expires_at); app/Services/Ai/AskAiChatService.php:172-175 (a proposal is tried before an ordinary answer).
Step 3: app/Http/Controllers/AskAiActionController.php:24 (confirm), :31-40 (fields validated), :43-64 (action executed, result displayed), :67 (cancel), :76 ("Cancelled. Nothing was changed."), :114-116 ("This request is no longer waiting for confirmation."), :118-123 ("This request expired. Ask me again if you still want it.").
Step 4: app/Http/Controllers/AskAiController.php:155 (conversations: the user's own, newest first), :191 (showConversation, the messages of one conversation).
Step 5: app/Http/Controllers/AiOutputOutcomeController.php:15 (the four eligible kinds), :17 (store), :21-23 (404 "This draft could not be found." for another kind or another user's draft), :24-26 and :37-39 (409 "This draft has already been recorded."), :44-50 (discarded when no final text, accepted when equal to the stored text, otherwise edited); routes/api.php:119.
Oval mapping (oval -> user step . system sub-step):
Oval: Ask AI Assistant -> step 2.1
Oval: Accept Data Privacy Notice -> step 1.2
Oval: Generate Text with Claude or Groq -> step 2.2
Oval: Attach File to Question -> step 2.1
Oval: Propose Action -> step 2.3
Oval: Confirm Proposed Action -> step 3.1
Oval: Cancel Proposed Action -> step 3.2
Oval: View Conversation History -> step 4.1
Oval: Record Output Outcome -> step 5.2
-->
