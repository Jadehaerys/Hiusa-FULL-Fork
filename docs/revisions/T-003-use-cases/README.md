# T-003: Level 1 and Level 2 use case diagrams

Panel 1 comment: "modify the use case. Use level 1 and level 2 use case." The panel also found the paper had too many pages, and the research group found the first redraw (27 diagrams) "more complicated" than their earlier figures.

This set replaces about 49 old figures (old Figures 20 to 68 of the PAIRFECT list) with 10: one Level 1 diagram (Figure 20) and nine Level 2 diagrams (Figures 21 to 29), exactly one per module. That answers the panel's page-count concern. Each Level 2 diagram is sized for about half a portrait page so the written use case description can sit under it; the Level 1 diagram takes one page.

The look follows the group's own earlier figures: a single system boundary with a bold title, plain stick figures (one per role, initiating roles on the left and approving or administering roles on the right where the layout allows), light blue ovals (#DCEBFF) with black borders, thin black lines, dashed arrows labelled include and extend, Times New Roman text. There are no generalization (inheritance) arrows anywhere.

The actors and use cases were derived from the running system, not from the old figures. Sources read: `client/src/App.jsx` (route guards), `server/config/client_routes.php` (pages per role), `server/routes/api.php`, `server/routes/api_event_registrations.php` and `server/routes/elections/*.php` (API role lists), `server/app/Models/SboPosition.php` (position switches), `server/config/approvals.php` (approval routing) and `server/app/Providers/AppServiceProvider.php` (AI provider order). The earlier 27-diagram version, with its per-use-case tables (preconditions and outcomes), is in git history if the group wants those tables for the written descriptions.

## Rendered images

Each source has a PNG and an SVG beside it, rendered with PlantUML and the real Graphviz `dot` layout engine (the `plantuml/plantuml` Docker image, which bundles Graphviz). No source uses `!pragma layout smetana`. All 10 files compile with no error.

| Source | Images | Shown as |
|---|---|---|
| `L1-context.puml` | `L1-context.png`, `.svg` | Figure 20 |
| `L2-1-members-organizations.puml` | `L2-1-members-organizations.png`, `.svg` | Figure 21 |
| `L2-2-finance.puml` | `L2-2-finance.png`, `.svg` | Figure 22 |
| `L2-3-events-attendance.puml` | `L2-3-events-attendance.png`, `.svg` | Figure 23 |
| `L2-4-elections-voting.puml` | `L2-4-elections-voting.png`, `.svg` | Figure 24 |
| `L2-5-merchandise-orders.puml` | `L2-5-merchandise-orders.png`, `.svg` | Figure 25 |
| `L2-6-tasks.puml` | `L2-6-tasks.png`, `.svg` | Figure 26 |
| `L2-7-announcements-notifications.puml` | `L2-7-announcements-notifications.png`, `.svg` | Figure 27 |
| `L2-8-approvals-records.puml` | `L2-8-approvals-records.png`, `.svg` | Figure 28 |
| `L2-9-ai-assistance.puml` | `L2-9-ai-assistance.png`, `.svg` | Figure 29 |

`_style.iuml` is the shared look, included by every source (it is not a diagram). It sets the font to Times New Roman, 13 point for ovals, 14 point bold for the boundary title and 12 point for actor names, at 200 dpi.

The Docker image ships only DejaVu Serif, so to get Times New Roman the Windows font files must be mounted into the container. Copy `times.ttf`, `timesbd.ttf` and `timesi.ttf` from `C:\Windows\Fonts` into a folder (not committed) and run, from the repository root with Docker running (PNG and SVG need separate runs, because the last `-t` flag wins):

```
docker run --rm -v "$PWD/docs/revisions/T-003-use-cases:/data" -v "<font folder>:/usr/share/fonts/tnr" -w /data --entrypoint sh plantuml/plantuml -c "fc-cache -f; java -jar /opt/plantuml.jar -tpng '/data/L*.puml'"
docker run --rm -v "$PWD/docs/revisions/T-003-use-cases:/data" -v "<font folder>:/usr/share/fonts/tnr" -w /data --entrypoint sh plantuml/plantuml -c "fc-cache -f; java -jar /opt/plantuml.jar -tsvg '/data/L*.puml'"
```

Without the font mount the diagrams still render, in DejaVu Serif, which is wider, so a few labels sit closer to the lines.

Layout notes: Graphviz decides where each oval sits, so the order of the nine ovals in Figure 20 and of the ovals in each column is the layout engine's choice and carries no meaning. Hidden links in the sources only force the left to right columns (ovals touched by the left roles, then include and extend ovals and the ovals used by the right roles, then the right actors). Figures 25 to 29 have all roles on the left because the right side crossed too many lines; Figures 21 to 24 use both sides.

## Actors

| Actor in the diagrams | What it is in the system |
|---|---|
| SAO | Role `SUPER_ADMIN`, the Student Affairs Office, the agency over every college and organization |
| SAO Staff | A `SUPER_ADMIN` account created by an SAO invitation, position "SAO staff"; inherits everything the SAO does. Not drawn separately |
| Department Head (Dean) | Role `DEPARTMENT_HEAD`, scoped to one college |
| Office Staff | An `ADMIN` profile on the college home organization, invited by the Department Head, position "Office staff"; uses the Department Head review pages; inherits what the Department Head does in the college office. Not drawn separately |
| Organization Admin (President) | Role `ADMIN`, heads one organization (the president and vice presidents) |
| Adviser | An `ADMIN` seat that only the Department Head can name (`AccountProfileController::assertMayGrant`); no adviser-only use case was found beyond being named, so it inherits Organization Admin. Not drawn separately |
| SBO Officer | Role `SBO_OFFICER`, works only in the modules the Admin enables |
| Treasurer (finance position) | An SBO Officer whose position has "Can handle finance" on. Defaults in `SboPosition::financeDefaultFor` are Treasurer, Auditor, Business Manager and Secretary. Route guard: `finance.writer` |
| Student | Role `STUDENT` |
| Signed-in User | Used only in Figure 29, for the Ask AI use cases that every role has |
| Claude API | External. Text generation; used first when an Anthropic key is configured. Named inside the oval "Generate Text with Claude or Groq" in Figure 29, not drawn as an actor |
| Groq API | External. Fallback text generator, and the only one when no Claude key is set (`FallbackTextGenerator`). Same treatment |
| DigitalPersona fingerprint reader | External hardware, used by fingerprint enrollment (Figure 21) and check-in (Figure 23), matched by the fingerprint-matcher service. Named inside the ovals, not drawn as an actor |
| Mail service | External. Used only for password reset links and invitation links (`PasswordResetMail`, `DeanInvitationMail`). Named by the ovals "Send Reset Link" and "Send Invitation Link" in Figure 21, not drawn as an actor |

Position switches that change what an SBO Officer can do: venue booking is allowed by default for President, vice presidents, Secretary and Business Manager (`SboPosition::bookingDefaultFor`, route guard `requireVenueBooking`). Not shown as actors: the scheduler (event reminders, scheduled announcements, election status changes) and the internal AI service (OLS forecast, budget rules, weighted ranking), which are parts of the system, not outside it.

## Figures

| File | Proposed figure | Replaces old figures |
|---|---|---|
| `L1-context.puml` | Figure 20 | Figure 20 |
| `L2-1-members-organizations.puml` | Figure 21 | Figures 21, 22, 24 to 30 (authenticate, profile, user accounts, colleges, Department Head appointment, positions, organization registration, student organizations, school records) |
| `L2-2-finance.puml` | Figure 22 | Figures 48 to 53, 55, 56 |
| `L2-3-events-attendance.puml` | Figure 23 | Figures 42 to 47 |
| `L2-4-elections-voting.puml` | Figure 24 | Figures 34 to 40 |
| `L2-5-merchandise-orders.puml` | Figure 25 | Figures 57 to 59 |
| `L2-6-tasks.puml` | Figure 26 | Figures 60 and 61 |
| `L2-7-announcements-notifications.puml` | Figure 27 | Figures 32 and 33 |
| `L2-8-approvals-records.puml` | Figure 28 | Figures 62 to 68, plus Figure 31 (academic years) and Figure 41 (officer transition) |
| `L2-9-ai-assistance.puml` | Figure 29 | Figure 54 (Ask AI) and the AI use cases scattered across the other figures |

The numbering is a proposal. The old Figure 23 (role-based dashboard) has no module of its own: the dashboard is the landing page of each role and is reached by sign in, so it is covered by the oval "Sign In and Manage Profile" in Figure 21. In every Level 2 figure a merged oval is named so that the capability it covers can be found; the lists below say which old fine-grained use cases each oval absorbs.

### Figure 20: Level 1

One HIUSA boundary holds the nine module ovals. Four actors sit on the left (Student, SBO Officer, Treasurer, Organization Admin) and two on the right (Department Head, SAO). Each actor is linked to every module it uses. Adviser (an Organization Admin), Office Staff (a Department Head) and SAO Staff (an SAO) share their parent's lines and are not drawn separately. The Treasurer is an SBO Officer with a finance position, so it also has every line the SBO Officer has; only its distinct line, to Finance, is drawn. The four external systems are not drawn: the Claude and Groq APIs serve AI Assistance, the fingerprint reader serves Events and Attendance (and enrollment in Members and Organizations), and the mail service serves Members and Organizations (reset and invitation links).

| Role | Members and Organizations | Finance | Events and Attendance | Elections and Voting | Merchandise and Orders | Tasks | Announcements and Notifications | Approvals and Records | AI Assistance |
|---|---|---|---|---|---|---|---|---|---|
| SAO | yes | yes | yes | yes | | | yes | yes | yes |
| Department Head | yes | yes | yes | yes | | | yes | yes | yes |
| Organization Admin | yes | yes | yes | yes | yes | yes | yes | yes | yes |
| SBO Officer | yes | yes | yes | yes | yes | yes | yes | yes | yes |
| Treasurer | | yes | | | | | | | |
| Student | yes | yes | yes | yes | yes | | yes | yes | yes |

What each role does in each module is in the Level 2 figures below.

### Figure 21: Members and Organizations (L2-1)

Actors: Student, SBO Officer, Organization Admin (left); Department Head, SAO (right). Ten ovals.

| Oval | Covers (old use cases) |
|---|---|
| Sign In and Manage Profile (all five actors) | sign in, profile, switch workspace, accept invitation, role-based landing page |
| Recover Account (extends Sign In) | recovery by mailed link |
| Send Reset Link (included by Recover Account) | the mail service sending the reset link |
| Sign Up with School Record | student sign up through the school record lookup |
| Apply to Register an Organization | file an application with its documents, resubmit a returned application |
| Review Organization Application (Department Head, SAO) | open documents, comment, approve or return with remarks; Office Staff does this through the Department Head |
| Manage Members and Positions (Organization Admin) | user accounts, import, disable, class list import, SBO positions and their switches, programs and sections |
| Enroll Fingerprint (SBO Officer, Organization Admin) | fingerprint enrollment through the reader |
| Manage Colleges, Registry and People (Department Head, SAO) | student registry, college people, adviser seat, office staff invitation, right to apply (Department Head); colleges, Department Head and SAO staff invitations, archive and restore organizations, system-wide accounts, organization overview (SAO) |
| Send Invitation Link (included by the previous oval) | single-use invitation link, mailed when an email is given |

### Figure 22: Finance (L2-2)

Actors: Student, Treasurer, Organization Admin (left); Department Head, SAO (right). Ten ovals. The SBO Officer reads the ledger and own receipts through the same ovals the Treasurer uses.

| Oval | Covers (old use cases) |
|---|---|
| Record Transactions and Ledger | record income or expense, edit or archive a transaction, ledger and transaction history, financial dashboard |
| Attach Receipt (included) | receipt file upload |
| Manage Budgets and Get Advice | preview allocation, create or edit a budget, budget advice (safe spending limit), submit for approval |
| Forecast Income and Expenses | generate a forecast (ordinary least squares), view the chart |
| Generate Reports and Checks | generate a financial report, report checks, submit the report |
| Explain with AI (extends the three above) | plain-words explanation of budget advice, forecast, and report checks and summary, through the Claude or Groq API |
| Manage Collections and Student Accounts | collection, remittance and its verification, cash advances, invoices and payments, student debts |
| View Receipts and Statement (Student, Treasurer, Organization Admin) | personal receipts with PDF, statement of account, where fees go |
| Review Budgets and Reports (Department Head, SAO) | Department Head approves or returns budgets; Department Head and SAO review reports |
| Set Report Deadline (SAO) | organization-wide financial report deadline |

### Figure 23: Events and Attendance (L2-3)

Actors: SBO Officer, Organization Admin, Student (left); SAO, Department Head (right). Ten ovals.

| Oval | Covers (old use cases) |
|---|---|
| Propose and Manage Events (Organization Admin) | propose an event (submitted to the Department Head), update status, assign personnel, SAO requirement checklist |
| Upload SAO Event Files (extends the previous oval) | SAO event files when SAO requirements apply |
| Generate and Confirm Event Plan (Organization Admin) | generate a plan (Claude or Groq), confirm into tasks or discard, plan history |
| View Calendar, RSVP and Attendance Summary (Student, SBO Officer, Organization Admin, Department Head) | activity calendar, register for an event and cancel, own attendance summary |
| Record Attendance (SBO Officer, Organization Admin) | present, late, excused or absent, manual entry, duplicate check-in refused |
| Check In by Fingerprint and Confirm Student (extends Record Attendance) | fingerprint check-in, confirming the identified student |
| Book Venue (SBO Officer, Organization Admin) | browse and book, withdraw a booking |
| Check Venue Availability (included by Book Venue) | availability check |
| Review Events and Files (Department Head, SAO) | approve or return the event, review event files, clear the event (the SAO decides after the Department Head) |
| Manage Venues and Bookings (SAO) | review booking, venue list maintenance |

### Figure 24: Elections and Voting (L2-4)

Actors: Student, SBO Officer, Organization Admin (left); Department Head, SAO (right). Ten ovals. Department Head and SAO also read results; in the diagram they reach the results through the oval that extends View Election Results (resolve tie), so no extra line crosses the boundary title.

| Oval | Covers (old use cases) |
|---|---|
| Manage Election and Ballot (Organization Admin) | create an election with its positions, partylists and candidates, submit for approval, finalize the ballot, suspend, resume and cancel |
| Screen Candidates and Partylists (Organization Admin) | screening of candidacy applications and partylist slates |
| Monitor Voters and Turnout (SBO Officer, Organization Admin) | roster with has-voted flag and turnout (never who voted for whom) |
| File Candidacy or Partylist (Student, SBO Officer, Organization Admin) | file candidacy, file a partylist slate with members, withdraw |
| Cast Vote | cast vote |
| Check One Vote per Position, Issue Vote Receipt (included) | one-vote-per-position check, vote receipt |
| View Election Results (Student, SBO Officer, Organization Admin) | view results, election reports; the Department Head and SAO see the same results |
| Run Runoff or Resolve Tie (Department Head, SAO; extends View Election Results) | runoff (Organization Admin) and tie resolution (Department Head, SAO) |
| Approve or Return Election (Department Head) | approve or return the election request, with remarks |

### Figure 25: Merchandise and Orders (L2-5)

Actors: Student, SBO Officer, Organization Admin, all on the left. Ten ovals.

| Oval | Covers (old use cases) |
|---|---|
| Place and Track Order (Student, SBO Officer, Organization Admin) | place an order, see orders and the claim token |
| Check Stock (included) | stock check |
| Submit GCash Proof, Cancel Order (extend) | GCash payment proof, cancellation |
| Verify Payment and Update Order (SBO Officer, Organization Admin) | verify payment, update order status |
| Claim Order by Token | claim by token |
| Verify Token (included) | token check |
| View Order Analytics and Export (SBO Officer, Organization Admin) | export orders, order analytics, audit history |
| Manage Items and Stock (Organization Admin) | merchandise items, stock adjustment and its audit history |
| Set GCash Payment Details (Organization Admin) | GCash QR and details |

### Figure 26: Tasks (L2-6)

Actors: SBO Officer, Organization Admin, both on the left. Eight ovals.

| Oval | Covers (old use cases) |
|---|---|
| Create and Assign Tasks (Organization Admin) | create and assign a task |
| Notify Assignee (included) | in-app notification of the assignee |
| Create Tasks from Event Plan (extends) | confirming an AI event plan creates the tasks |
| Edit and Track Tasks (Organization Admin) | edit, delete, track progress |
| Get Delegation Recommendation (Organization Admin; extends Create and Assign Tasks) | delegation recommendation |
| Rank Officers by Weighted Score (included), Explain Ranking (extends) | weighted ranking of officers, plain-words explanation that cannot change the scores |
| View and Update Task Status (SBO Officer, Organization Admin) | task board (officers see their own tasks), status update |

### Figure 27: Announcements and Notifications (L2-7)

Actors: Student, SBO Officer, Organization Admin, Department Head, SAO, all on the left. Nine ovals.

| Oval | Covers (old use cases) |
|---|---|
| Write and Edit Announcement (SBO Officer, Organization Admin, Department Head for advisory posts) | write, edit, delete |
| Generate AI Draft (extends), Check Daily Quota (included by the draft) | AI draft from Claude or Groq, daily quota check |
| Submit Announcement for Approval (SBO Officer) | submit for approval |
| Approve and Publish Announcement (Organization Admin) | approve and publish (not own submission) |
| Publish Official Announcement (SAO) | official announcement to chosen organizations, departments or roles, now or scheduled |
| View Feed and React (Student, SBO Officer, Organization Admin, Department Head) | feed, reactions |
| View Notifications and Preferences (all five roles) | notification list, mark read, preferences, notification sending |
| Open Linked Page (included) | open the page a notification points to |

### Figure 28: Approvals and Records (L2-8)

Actors: Student, Organization Admin, Department Head, SAO, all on the left. Ten ovals. The SBO Officer shares the Organization Admin's lines for submitting approval requests, preparing a handover and signing clearance, and is not drawn separately.

| Oval | Covers (old use cases) |
|---|---|
| Submit and Review Approval Requests (Organization Admin, Department Head, SAO) | submit a request, track it, review it (Department Head, SAO, and the Admin for announcements and payments), approve or return, file marking |
| Draft with AI (extends three ovals) | drafted review note, semester narrative and handover note |
| Manage Semester Compliance (Organization Admin, Department Head, SAO) | semester documents, status, SAO review, requirement types and templates |
| Send Compliance Reminder (extends) | reminders from the Department Head or SAO |
| Prepare and Acknowledge Handover (Organization Admin) | records, prepare a handover, acknowledgement, renewal checklist |
| File and Update Grievances (Student, Organization Admin, SAO) | file a grievance, update its status |
| Sign and View Clearance (Student, Organization Admin, Department Head, SAO) | sign clearance, view own clearance |
| Open Clearance Period (extends; SAO) | manage the clearance period and sync students |
| View Audit Trail (Organization Admin, SAO) | searchable log, export |
| Manage Academic Years and Semesters (SAO) | create, activate and close years and semesters |

### Figure 29: AI Assistance (L2-9)

Actors: Signed-in User, Organization Admin, Department Head, SAO, all on the left. Nine ovals. The SBO Officer drafts like the Organization Admin and the Treasurer explains finance results like the Organization Admin; neither is drawn separately.

| Oval | Covers (old use cases) |
|---|---|
| Ask AI Assistant (Signed-in User) | chat, file attachment, conversations, memory, rating |
| Accept Privacy Consent (included) | privacy consent before chat |
| Propose and Confirm Actions (Signed-in User) | proposed actions the person confirms or cancels |
| Record Output Outcome (Signed-in User) | accepted, edited or discarded |
| Draft Announcements and Notes (Organization Admin, Department Head) | announcement draft, semester narrative, handover note, review note |
| Generate Event Plans (Organization Admin) | event plan |
| Explain Finance and Ranking Results (Organization Admin, Department Head, SAO) | budget advice and forecast explanation, report summary and checks, officer ranking explanation |
| Generate Text with Claude or Groq (included by the three above) | text generation, Claude first and Groq as fallback |
| Compute Forecast, Budget Rules and Ranking (included by the explanation) | the three computations that use no language model: OLS forecast, budget advice rules, weighted officer ranking |

## Things to confirm with the group

1. The paper says the Department Head and office staff "approve" budgets; `approvals.php` sets the budget to a single stage by the Department Head, with a second SAO stage switched off (`budget_final => null`). The diagrams follow the code.
2. Event reminders, scheduled announcements and election status changes are run by the scheduler. They are system behaviour with no human actor, so they are left out of the diagrams. The group may add a "Scheduler" actor if the panel wants them shown.
3. The Adviser has no use case of its own in the code. If the paper still describes adviser-specific duties, the group should confirm where they happen.
4. Student Clearance, Grievance and Where Fees Go are present in the code and the paper's list of figures; Clearance and Grievance are inside Figure 28 and Where Fees Go is inside Figure 22, so their old figure numbers will move if the numbering above is accepted.
5. Roles not drawn as separate actors, to keep each figure to two to five actors: SAO Staff, Office Staff and Adviser everywhere (they share their parent's lines); the SBO Officer in Figures 28 and 29 and the Treasurer in Figure 29 (they share the Organization Admin's lines there). In Figure 24 the Department Head and SAO have no direct line to View Election Results. The group can add these lines if the panel wants every role on every figure.
6. Merging keeps every old capability inside an oval name or an include or extend oval, but the old per-use-case tables (preconditions and outcomes) are no longer in this README. They are in git history if the written descriptions under each figure need them.
7. The Level 2 figures were rendered with the Windows Times New Roman font (see "Rendered images"). If the group redraws them in another tool, the oval names above are the names to keep.
