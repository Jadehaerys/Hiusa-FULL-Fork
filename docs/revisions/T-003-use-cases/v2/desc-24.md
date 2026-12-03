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
