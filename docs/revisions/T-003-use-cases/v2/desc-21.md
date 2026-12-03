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
