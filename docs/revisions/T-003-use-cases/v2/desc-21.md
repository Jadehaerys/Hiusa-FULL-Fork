| Field | Description |
|---|---|
| Use Case Name | Login Account |
| Purpose | To allow users to sign in, sign up, recover their account, reach their dashboard and sign out. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users sign in with their email or school ID and password. A new Student signs up with a school record, an invited Department Head opens an invitation link, and a user who forgot the password recovers it with a mailed link. Each dashboard opens with the figures and waiting work of the role, such as review queues, approvals, money, tasks, fees and orders. |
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
Brief Description, last sentence: the short form of the dashboard sentence of docs/revisions/T-028-system-revisions.md 2.3, identical there (role dashboards per step 5 sources).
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
