# T-003: Level 1 and Level 2 use case diagrams

Panel 1 comment: "modify the use case. Use level 1 and level 2 use case."

This folder replaces the single Figure 20 and the 48 per-use-case figures (Figures 21 to 68 in the PAIRFECT list of figures) with one Level 1 diagram and nine Level 2 modules. Each module is drawn as one Level 2 diagram, or as two to four numbered parts when a single picture was too crowded to follow (26 Level 2 files in all, listed below). The actors and use cases were derived from the running system, not from the old figures. Sources read: `client/src/App.jsx` (route guards), `server/config/client_routes.php` (pages per role), `server/routes/api.php`, `server/routes/api_event_registrations.php` and `server/routes/elections/*.php` (API role lists), `server/app/Models/SboPosition.php` (position switches), `server/config/approvals.php` (approval routing) and `server/app/Providers/AppServiceProvider.php` (AI provider order).

## Rendered images

Each source has a PNG and an SVG beside it, rendered with PlantUML and the real Graphviz `dot` layout engine (the `plantuml/plantuml` Docker image, which bundles Graphviz 14.0.1; `-testdot` reports "Installation seems OK"). No source uses `!pragma layout smetana` any more. All 27 files compile with no error.

| Source | Images | Shown as |
|---|---|---|
| `L1-context.puml` | `L1-context.png`, `.svg` | Figure 20 |
| `L2-1a-accounts.puml` | `L2-1a-accounts.png`, `.svg` | Figure 21, part 1 of 3 |
| `L2-1b-membership-registration.puml` | `L2-1b-membership-registration.png`, `.svg` | Figure 21, part 2 of 3 |
| `L2-1c-oversight.puml` | `L2-1c-oversight.png`, `.svg` | Figure 21, part 3 of 3 |
| `L2-2a-ledger-receipts.puml` | `L2-2a-ledger-receipts.png`, `.svg` | Figure 22, part 1 of 4 |
| `L2-2b-budget-forecasting.puml` | `L2-2b-budget-forecasting.png`, `.svg` | Figure 22, part 2 of 4 |
| `L2-2c-reports.puml` | `L2-2c-reports.png`, `.svg` | Figure 22, part 3 of 4 |
| `L2-2d-collections.puml` | `L2-2d-collections.png`, `.svg` | Figure 22, part 4 of 4 |
| `L2-3a-calendar-registration.puml` | `L2-3a-calendar-registration.png`, `.svg` | Figure 23, part 1 of 4 |
| `L2-3b-attendance.puml` | `L2-3b-attendance.png`, `.svg` | Figure 23, part 2 of 4 |
| `L2-3c-planning-ai-plan.puml` | `L2-3c-planning-ai-plan.png`, `.svg` | Figure 23, part 3 of 4 |
| `L2-3d-venues.puml` | `L2-3d-venues.png`, `.svg` | Figure 23, part 4 of 4 |
| `L2-4a-setup-approval.puml` | `L2-4a-setup-approval.png`, `.svg` | Figure 24, part 1 of 3 |
| `L2-4b-candidacy-voting.puml` | `L2-4b-candidacy-voting.png`, `.svg` | Figure 24, part 2 of 3 |
| `L2-4c-results.puml` | `L2-4c-results.png`, `.svg` | Figure 24, part 3 of 3 |
| `L2-5a-ordering-inventory.puml` | `L2-5a-ordering-inventory.png`, `.svg` | Figure 25, part 1 of 2 |
| `L2-5b-fulfilment.puml` | `L2-5b-fulfilment.png`, `.svg` | Figure 25, part 2 of 2 |
| `L2-6-tasks.puml` | `L2-6-tasks.png`, `.svg` | Figure 26 |
| `L2-7a-announcements.puml` | `L2-7a-announcements.png`, `.svg` | Figure 27, part 1 of 2 |
| `L2-7b-notifications.puml` | `L2-7b-notifications.png`, `.svg` | Figure 27, part 2 of 2 |
| `L2-8a-approvals.puml` | `L2-8a-approvals.png`, `.svg` | Figure 28, part 1 of 4 |
| `L2-8b-compliance.puml` | `L2-8b-compliance.png`, `.svg` | Figure 28, part 2 of 4 |
| `L2-8c-records-transition.puml` | `L2-8c-records-transition.png`, `.svg` | Figure 28, part 3 of 4 |
| `L2-8d-grievances-clearance-audit.puml` | `L2-8d-grievances-clearance-audit.png`, `.svg` | Figure 28, part 4 of 4 |
| `L2-9a-ask-ai.puml` | `L2-9a-ask-ai.png`, `.svg` | Figure 29, part 1 of 3 |
| `L2-9b-drafts.puml` | `L2-9b-drafts.png`, `.svg` | Figure 29, part 2 of 3 |
| `L2-9c-explanations.puml` | `L2-9c-explanations.png`, `.svg` | Figure 29, part 3 of 3 |

To re-render (PNG and SVG need separate runs, because the last `-t` flag wins). From the repository root, with Docker running:

```
docker run --rm -v "$PWD/docs/revisions/T-003-use-cases:/data" -w /data plantuml/plantuml -tpng "/data/L*.puml"
docker run --rm -v "$PWD/docs/revisions/T-003-use-cases:/data" -w /data plantuml/plantuml -tsvg "/data/L*.puml"
```

Without Docker, install Graphviz and run `java -jar plantuml.jar -graphvizdot <path to dot> -tpng -nometadata docs/revisions/T-003-use-cases/L*.puml` (then `-tsvg`).

What was checked on the rendered output:

- Every actor and use case declared in each `.puml` has its text in the matching SVG (all 27 files, no missing label). Across the parts of a module, every actor, use case and relationship of the old single diagram appears at least once; nothing was dropped.
- The number of arrowheads drawn in each SVG equals the number of associations plus generalizations in its source, for all 27 files (51 for L1; 16, 23, 17 for L2-1a to 1c; 16, 21, 13, 15 for L2-2a to 2d; 11, 10, 23, 9 for L2-3a to 3d; 17, 16, 13 for L2-4a to 4c; 17, 11 for L2-5a and 5b; 16 for L2-6; 19, 11 for L2-7a and 7b; 14, 11, 15, 17 for L2-8a to 8d; 20, 24, 15 for L2-9a to 9c). Generalization arrows that give a parent actor its role children are repeated in each part where the parent appears, so the part totals add up to more than the old whole-module totals.
- Every `include` and `extend` in the sources was listed with its direction: an include points from the base use case to the included one, an extend points from the extending use case to the base. All follow that rule.
- Each use case named in the tables below appears in its diagram, except where the table merges names (for example "Issue invoice / record payment" is two ovals).
- A script parsed every SVG and counted path, line and polygon coordinates below zero or beyond the picture width and height. All 27 files count 0. (Before the change, with the Smetana layout: L2-2 had 56 coordinates below zero, L2-8 had 8, L2-5 had 6, L2-6 had 4, L2-1 had 1 and L2-4 had 1.)
- Each image was opened and read by eye.

History: the first renders used the built-in Smetana layout, which crashed on the short dotted arrow `.>` (a same-rank edge) and on `-up-` hints, so `include` and `extend` use `..>` and the generalization arrows carry no direction hints. Both changes stay in place under Graphviz and do not alter meaning.

Layout notes: `_style.iuml` is the shared look, included by each file (it is not a diagram); it sets `skinparam linetype polyline` so every line is a run of straight segments that is easier to follow than a curve. The four to five package modules from the first version put 45 to 65 lines in one picture and the lines could not be traced, so L2-1, L2-2, L2-3, L2-4, L2-5, L2-7, L2-8 and L2-9 are split by package into numbered parts (a to d), each with its own set of actors; the same actor or external system appears in every part where it is used. The part files are generated from the old whole-module sources, so use case names, aliases and relationships are unchanged. `L1-context` is one picture with 51 lines; it sets a wider `ranksep` and `nodesep` and its lines are straight, but it is still dense, so use the table under Figure 20 for who uses which module.

## Actors

| Actor in the diagrams | What it is in the system |
|---|---|
| SAO | Role `SUPER_ADMIN`, the Student Affairs Office, the agency over every college and organization |
| SAO Staff | A `SUPER_ADMIN` account created by an SAO invitation, position "SAO staff"; inherits everything the SAO does |
| Department Head (Dean) | Role `DEPARTMENT_HEAD`, scoped to one college |
| Office Staff | An `ADMIN` profile on the college home organization, invited by the Department Head, position "Office staff"; uses the Department Head review pages (`OfficeReviewRoute` in `App.jsx`); inherits what the Department Head does in the college office |
| Organization Admin (President) | Role `ADMIN`, heads one organization (the president and vice presidents) |
| Adviser | An `ADMIN` seat that only the Department Head can name (`AccountProfileController::assertMayGrant`); no adviser-only use case was found beyond being named, so it inherits Organization Admin |
| SBO Officer | Role `SBO_OFFICER`, works only in the modules the Admin enables |
| Treasurer (finance position) | An SBO Officer whose position has "Can handle finance" on. Defaults in `SboPosition::financeDefaultFor` are Treasurer, Auditor, Business Manager and Secretary. Route guard: `finance.writer` |
| Student | Role `STUDENT` |
| Signed-in user (any role) | Abstract actor used only to avoid repeating sign in, notifications and Ask AI for every role |
| Claude API | External. Text generation; used first when an Anthropic key is configured |
| Groq API | External. Fallback text generator, and the only one when no Claude key is set (`FallbackTextGenerator`) |
| DigitalPersona fingerprint reader | External hardware, used by fingerprint enrollment and check-in, matched by the fingerprint-matcher service |
| Mail service | External. Used only for password reset links and invitation links (`PasswordResetMail`, `DeanInvitationMail`) |

Position switches that change what an SBO Officer can do: venue booking is allowed by default for President, vice presidents, Secretary and Business Manager (`SboPosition::bookingDefaultFor`, route guard `requireVenueBooking`). Not shown as actors: the scheduler (event reminders, scheduled announcements, election status changes) and the internal AI service (OLS forecast, budget rules, weighted ranking), which are parts of the system, not outside it.

## Figures

| File | Proposed figure | Replaces old figures |
|---|---|---|
| `L1-context.puml` | Figure 20 | Figure 20 |
| `L2-1a-accounts.puml`, `L2-1b-membership-registration.puml`, `L2-1c-oversight.puml` | Figure 21 | Figures 21, 22, 24 to 30 (authenticate, profile, user accounts, colleges, Department Head appointment, positions, organization registration, student organizations, school records) |
| `L2-2a-ledger-receipts.puml`, `L2-2b-budget-forecasting.puml`, `L2-2c-reports.puml`, `L2-2d-collections.puml` | Figure 22 | Figures 48 to 53, 55, 56 |
| `L2-3a-calendar-registration.puml`, `L2-3b-attendance.puml`, `L2-3c-planning-ai-plan.puml`, `L2-3d-venues.puml` | Figure 23 | Figures 42 to 47 |
| `L2-4a-setup-approval.puml`, `L2-4b-candidacy-voting.puml`, `L2-4c-results.puml` | Figure 24 | Figures 34 to 40 |
| `L2-5a-ordering-inventory.puml`, `L2-5b-fulfilment.puml` | Figure 25 | Figures 57 to 59 |
| `L2-6-tasks.puml` | Figure 26 | Figures 60 and 61 |
| `L2-7a-announcements.puml`, `L2-7b-notifications.puml` | Figure 27 | Figures 32 and 33 |
| `L2-8a-approvals.puml`, `L2-8b-compliance.puml`, `L2-8c-records-transition.puml`, `L2-8d-grievances-clearance-audit.puml` | Figure 28 | Figures 62 to 68, plus Figure 31 (academic years) and Figure 41 (officer transition) |
| `L2-9a-ask-ai.puml`, `L2-9b-drafts.puml`, `L2-9c-explanations.puml` | Figure 29 | Figure 54 (Ask AI) and the AI use cases scattered across the other figures |

The numbering is a proposal. The old Figure 23 (role-based dashboard) has no module of its own: the dashboard is the landing page of each role and is reached by sign in, so it is covered by the sign in use case. The group decides whether to keep the detailed per-use-case narratives (the use case tables in Chapter III) and only swap the diagrams, or to shorten them to the tables below.

### Figure 20: Level 1, context

Nine ovals, one per module, sit inside the Hiusa boundary. Nine human actors sit above the boundary, with the generic Signed-in user at its right edge, and four external systems sit below it. Generalization arrows show inheritance: SAO Staff is an SAO, Office Staff is a Department Head, the Adviser is an Organization Admin, the Treasurer is an SBO Officer, and all five roles are a Signed-in user, which carries the three things everyone has (sign in and profile, notifications, Ask AI). The associations are not labelled on the diagram because the labels made the lines unreadable; the table below lists what each role uses in each module. The Claude and Groq APIs connect to AI Assistance, the fingerprint reader to Events and Attendance, and the mail service to Members and Organizations.

| Role | Members and Organizations | Finance | Events and Attendance | Elections and Voting | Merchandise and Orders | Tasks | Announcements and Notifications | Approvals and Records |
|---|---|---|---|---|---|---|---|---|
| SAO | colleges, organizations, users, invitations | review reports, deadline | venues, event files | settle a tie | | | official announcements | compliance, grievances, clearance, audit, terms |
| Department Head | college people, registry, applications | read, approve budgets | approve events | approve elections | | | advisory posts | approvals, compliance, clearance |
| Organization Admin | members, positions | record, budget, forecast | plan, venues, attendance | manage elections | inventory, orders | assign, delegate | create, approve | submit, compliance, handover |
| SBO Officer | fingerprint enrollment | read, own receipts | check-in, venues (by position) | candidates, vote | orders, claims | update own tasks | draft for approval | handover, clearance |
| Treasurer | | record, collect, forecast, report | | | | | | |
| Student | apply to register an organization | receipts, statement, where fees go | calendar, RSVP | vote, file candidacy | order, claim | | | grievance, clearance |

Every signed-in role also signs in and keeps a profile (Members and Organizations), reads notifications (Announcements and Notifications) and may use Ask AI (AI Assistance). The four specialised actors inherit from their parent as drawn.

### Figure 21: Members and Organizations

Four groups. Accounts covers sign in, recovery by mailed link (extends sign in), student sign up through a school record lookup, profile, switching to another workspace, and accepting an invitation. Organization membership is the Admin's work on user accounts, SBO positions, programs and sections, with import, disable and class list import as extensions, and fingerprint enrollment through the reader. College and organization oversight covers the student registry, college people, the adviser seat, office staff invitations and the right to apply (Department Head), and colleges, Department Head and SAO staff invitations, archive and restore, system-wide accounts and the organization overview (SAO). Organization registration follows a student's application from filing to review and decision.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Sign in | Any signed-in role | Active account; organization or workspace chosen | Session opened on the role's home page |
| Recover account | Any role | Account exists | Reset link mailed, new password set, old sessions closed |
| Sign up as student | Student | School record exists in the student registry | Student account created and linked to the record |
| Switch workspace | Any role with more than one profile | Another profile granted | Session moves to the other profile |
| Manage user accounts | Organization Admin | Signed in as Admin of the organization | Account created, edited, disabled or reactivated within the organization |
| Manage SBO positions | Organization Admin | Admin of the organization | Position titles and their switches (finance, venue booking) saved |
| Manage programs and sections | Organization Admin | Admin of the organization | Programs and sections available for member filters |
| Enroll fingerprint | Organization Admin, SBO Officer | Reader attached; student account exists | Encrypted template stored for later check-in |
| Manage student registry | Department Head, SAO | Signed in | School records loaded, previewed, applied, edited or removed |
| Name organization adviser | Department Head | Organization in the college | Adviser holds an Admin seat on that organization |
| Invite office staff / Invite Department Head / Invite SAO staff | Department Head / SAO / SAO | Person chosen; email optional | Single-use invitation link, mailed when an email is given |
| Manage colleges | SAO | Signed in as SAO | College created, edited, archived, restored |
| Archive or restore organization | SAO | Organization exists | Organization hidden from or returned to active use |
| Apply to register an organization | Student | Department Head has granted the right to apply | Application with the required documents submitted for review |
| Review application | Department Head, Office Staff, SAO | Application submitted | Documents opened, comments added, application approved or returned with remarks |
| Resubmit application | Student | Application returned | Corrected application back in the review queue |

### Figure 22: Finance

Five groups. Ledger and receipts: recording a transaction (receipt file as an extension), editing or archiving it, the ledger, personal receipts with a PDF download, and the financial dashboard. Budget allocation: preview the allocation, create or edit a budget, ask for budget advice (safe spending limit), explain the advice in words through the Claude or Groq API, submit for approval and approval by the Department Head. Forecasting: generate a forecast, which includes the ordinary least squares computation, view the chart, and an optional plain-words explanation. Reports: generate a report, which includes the report checks, with optional explanation of the checks and a summary, then submit, review by the Department Head and the SAO, and the SAO deadline. Collections and student accounts: collection, remittance and verification, cash advances, invoices and payments, student debts, the student's statement of account and "where fees go".

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Record transaction | Organization Admin, Treasurer | Admin, or officer whose position can handle finance | Ledger entry saved with an audit entry; linked budget balance updated |
| View ledger and transaction history | Organization Admin, SBO Officer, Department Head | Signed in | Read-only list; Department Head cannot edit |
| View personal receipts | Student, SBO Officer, Organization Admin | Receipt issued to the person | Own receipts listed, PDF available |
| Create or edit budget | Organization Admin, Treasurer | Active semester | Budget saved as a draft |
| Get budget advice | Organization Admin, Treasurer | Budget exists | Safe spending limit and overspending or deficit risk shown |
| Submit budget for approval | Organization Admin | Budget saved | Approval request routed to the Department Head (`approvals.php`: budget, single stage) |
| Approve budget | Department Head | Request pending | Budget approved or returned with remarks |
| Generate forecast | Organization Admin, Treasurer | Monthly income and expense history | Forecast with a reliability note stored; chart shown |
| Generate financial report | Organization Admin, Treasurer | Ledger data for the period | Report with automatic checks; optional AI summary |
| Submit report | Organization Admin | Report generated | Report sent to the Department Head, then the SAO decides (financial report route) |
| Set report deadline | SAO | Signed in as SAO | Organization-wide financial report deadline stored |
| Record collection / remittance | Treasurer, Organization Admin | Finance position | Collection and its remittance recorded; Admin verifies |
| Issue invoice / Record invoice payment | Treasurer, Organization Admin | Finance position; student exists | Student account balance updated |
| View statement of account | Student, SBO Officer, Organization Admin | Signed in | Own invoices and payments listed |
| View where fees go | Student | Signed in | Student sees how collected fees were spent |

### Figure 23: Events and Attendance

Five groups. Event planning and approval: proposing an event includes submitting it to the Department Head; the SAO event files extend the proposal when SAO requirements apply, and the Department Head and SAO review the files and decide; the Admin updates status and assigns personnel; the SAO keeps the requirement checklist. AI event plan: generate (Claude or Groq), then confirm into tasks or discard, with plan history visible to officers. Calendar and registration. Attendance: record attendance, extended by manual entry and by fingerprint, where the fingerprint path includes confirming the identified student. Venues: browse and book (booking includes the availability check), withdraw, SAO review and venue management.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Propose event | Organization Admin | Signed in as Admin | Event saved as planning; Department Head approval request created |
| Approve or return event | Department Head | Request pending | Event approved, or returned with remarks |
| Upload SAO event files | Organization Admin | SAO requirements apply to the event | Files attached for review |
| Review event files / Clear event | Department Head, SAO / SAO | Event files submitted; the SAO decides only after the Department Head | Event cleared or files returned |
| Generate event plan | Organization Admin | Event exists | Draft timeline and checklist stored as a new version |
| Confirm plan into tasks | Organization Admin | Draft plan present | Real tasks, dependencies and notifications created |
| View activity calendar | Student, SBO Officer, Organization Admin, Department Head | Signed in | Approved, ongoing and completed events shown |
| Register for event (RSVP) | Student, SBO Officer, Organization Admin, Department Head | Event listed on the calendar | Registration recorded; cancellable |
| Record attendance | Organization Admin, SBO Officer | Event is in its attendance window | Present, late, excused or absent saved; duplicate check-in refused |
| Record by fingerprint | Organization Admin, SBO Officer | Fingerprint enrolled; reader attached | Identified student shown, then saved after the operator confirms |
| View own attendance summary | Student | Attended events exist | Own attendance totals |
| Book venue | Organization Admin, SBO Officer (position allows booking) | Venue free in the slot | Booking request sent to the SAO |
| Review booking / Manage venues | SAO | Booking pending / signed in | Booking decided; venue list maintained |

### Figure 24: Elections and Voting

Four groups. Election setup and approval: the Admin creates the election (which includes the positions), manages partylists and candidates, submits for approval, the Department Head approves or returns it, and the Admin finalizes the ballot; suspend, resume and cancel extend finalize. Candidacy: file candidacy, file a partylist slate with members, withdraw, and screening by the Admin. Voting: cast vote includes the one-vote-per-position check and the vote receipt; officers and the Admin monitor turnout. Results: view results, with runoff and tie resolution as extensions, and election reports.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Create election | Organization Admin | Signed in as Admin | Election with positions saved as pending approval |
| Approve or return election | Department Head | Election submitted | Election moves to upcoming, or is returned with remarks |
| Finalize ballot | Organization Admin | Approval done | Ballot fixed; election opens at its start time |
| File candidacy | Student, SBO Officer, Organization Admin | Filing window open | Application submitted for screening |
| File partylist slate | Student, SBO Officer, Organization Admin | Filing window open | Slate with members submitted |
| Screen applications | Organization Admin | Applications submitted | Application accepted or rejected |
| Cast vote | Student, SBO Officer, Organization Admin | Election active; member of the organization | One vote per position stored with a receipt; second attempt refused |
| Monitor voters and turnout | SBO Officer, Organization Admin | Election exists | Roster with has-voted flag and turnout percentage; never who voted for whom |
| View election results | All five roles | Election closed; results released for non-Admins | Winners and counts shown |
| Run runoff | Organization Admin | Tie in results | Runoff election for the tied position |
| Resolve tie | Department Head, SAO | Tie left after runoff | Winner recorded |

### Figure 25: Merchandise and Orders

Three groups. Inventory: the Admin manages items (stock adjustment and audit history extend it) and the GCash payment details; everyone can browse. Ordering: placing an order includes the stock check, GCash proof submission and cancellation extend it, and the student sees orders and the claim token. Fulfilment: officers verify the payment, update the order status, claim an order by token (which includes verifying the token), read the audit history, export and see analytics.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Manage merchandise items | Organization Admin | Signed in as Admin | Item created, edited or removed |
| Adjust stock | Organization Admin | Item exists | Stock changed with an audit entry |
| Set GCash payment details | Organization Admin | Signed in as Admin | QR code stored; ordering by GCash needs it |
| Place order | Student, SBO Officer, Organization Admin | Stock available | Order created, stock reduced |
| Submit GCash payment proof | Student, SBO Officer, Organization Admin | Order placed; GCash QR set | Proof attached for verification |
| Cancel order | Same as above | Order not yet claimed | Order cancelled, stock returned |
| Verify payment and update order status | SBO Officer, Organization Admin | Proof submitted | Order marked paid or rejected |
| Claim order by token | SBO Officer, Organization Admin | Order paid; student shows token | Token verified, order marked claimed |
| Export orders / View order analytics | SBO Officer, Organization Admin | Orders exist | File or summary produced |

### Figure 26: Tasks

The Admin creates and assigns tasks, edits or deletes them, and tracks progress. Asking for a delegation recommendation extends task creation and includes the weighted ranking of officers; an optional plain-words explanation of the ranking uses the Claude or Groq API. Confirming an event plan creates tasks (extends task creation). Creating a task includes notifying the assignee in the application. Officers see their own tasks and update their status.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Create and assign task | Organization Admin | Signed in as Admin | Task saved, assignee notified |
| Get delegation recommendation | Organization Admin | Active officers exist | Officers ranked on role, workload, past performance and assignment recency; inactive or overloaded officers excluded with a reason |
| Explain ranking | Organization Admin | Ranking shown | Plain-words explanation that cannot change the scores |
| Update task status | SBO Officer, Organization Admin | Task assigned | Status saved; Admin notified |
| View task board | Organization Admin, SBO Officer (own tasks) | Signed in | Tasks listed with status |
| Create tasks from confirmed event plan | Organization Admin | AI plan confirmed | Real tasks created from the plan |

### Figure 27: Announcements and Notifications

Organization announcements: write (extended by an AI draft, which includes the daily quota check), submit for approval (officers), approve and publish (Admin), edit or delete, the feed and reactions. Official SAO announcements are published or scheduled directly by the SAO. Notifications: list, mark read, open the linked page, set preferences and send.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Write announcement | Organization Admin, SBO Officer, Department Head (advisory) | Signed in | Draft saved |
| Generate AI draft | Same as above | Daily quota left | Editable draft text from Claude or Groq; quota counter updated |
| Submit announcement for approval | SBO Officer | Draft saved | Approval request to the Admin |
| Approve and publish announcement | Organization Admin | Request pending, not own submission | Announcement published and role-targeted |
| View announcements feed | Student, SBO Officer, Organization Admin, Department Head | Signed in | Published announcements listed |
| Publish official announcement | SAO | Signed in as SAO | Announcement sent to chosen organizations, departments or roles, now or scheduled |
| View notifications | Any role | Signed in | Bell list with unread count |
| Open notification deep link | Any role | Notification received | Page the notification points to opens |

### Figure 28: Approvals and Records

Approvals: submit a request, track it, review it (Department Head, SAO, and the Admin for announcements and payments), with approve or return, file marking and a drafted review note as extensions. Compliance: semester documents (the narrative draft is an extension), status, SAO review, reminders, requirement types and templates. Records and officer transition: records, preparing a handover (note draft as an extension), acknowledgement, renewal checklist. Grievances, clearance, audit trail and academic periods follow.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Submit approval request | Organization Admin, SBO Officer (announcements) | Item prepared | Request created for the reviewing role |
| Review approval request | Department Head, SAO, Organization Admin | Request pending; reviewer is not the submitter | Approved, or returned with remarks (required) |
| Submit semester compliance document | Organization Admin | Active semester | Document stored for SAO review |
| Review compliance submission | SAO | Document submitted | Accepted or returned |
| Send compliance reminder | Department Head, SAO | Organization has missing items | Reminder notification sent |
| Prepare handover | Organization Admin, SBO Officer | Outgoing officer | Handover items saved as prepared |
| Acknowledge handover | Organization Admin, SBO Officer | Handover prepared | Incoming officer acknowledges |
| File grievance | Student | Filing options available | Grievance recorded for the SAO and the organization |
| Update grievance status | Organization Admin, SAO | Grievance filed | Status changed |
| Manage clearance period | SAO | Signed in as SAO | Period opened; students synced |
| Sign clearance | Organization Admin, SBO Officer, Department Head, SAO | Clearance period open | Signature recorded |
| View my clearance | Student | Period open | Own signatures and status |
| View audit trail | SAO, Organization Admin | Signed in | Searchable log; export extends it |
| Manage academic years and semesters | SAO | Signed in as SAO | Years and semesters created, activated, closed |

### Figure 29: AI Assistance

Ask AI: chat (includes the privacy consent), file attachment, conversations, memory, rating, and proposed actions that the person confirms or cancels before anything changes. AI drafts and explanations: announcement draft, event plan, officer ranking, budget advice and forecast, report summary and checks, semester narrative, handover note and review note, each of which includes text generation with Claude first and Groq as fallback; any role can record whether an output was accepted, edited or discarded. A separate group shows the three computations that use no language model: the OLS forecast, the budget advice rules and the weighted officer ranking.

| Use case | Actor | Precondition | Outcome |
|---|---|---|---|
| Ask a question | Any role | Privacy consent accepted | Answer limited to what the role may see |
| Propose an action | Treasurer, Organization Admin (others as their role allows) | Action allowed for the role; finance actions need a finance position | A proposal only; no record changes |
| Confirm or cancel proposed action | Any role | Proposal shown | On confirm the action runs through the normal route as the same person |
| Draft announcement | Organization Admin, SBO Officer, Department Head | Daily quota left | Draft text |
| Generate event plan | Organization Admin | Event exists | Plan version stored for review |
| Explain officer ranking / budget advice and forecast | Organization Admin (Treasurer for finance) | Computed result exists | Plain-words explanation of numbers the server already computed |
| Summarise financial report and explain checks | Organization Admin, Treasurer, Department Head, SAO | Report exists | Summary and explanation of check results |
| Draft semester narrative / handover note / review note | See Figure 28 | Source record exists | Draft text the person edits |
| Record outcome | Any role | AI output shown | Accepted, edited or discarded recorded |

## Things to confirm with the group

1. The paper says the Department Head and office staff "approve" budgets; `approvals.php` sets the budget to a single stage by the Department Head, with a second SAO stage switched off (`budget_final => null`). The diagrams follow the code.
2. Event reminders, scheduled announcements and election status changes are run by the scheduler. They are system behaviour with no human actor, so they are left out of the diagrams. The group may add a "Scheduler" actor if the panel wants them shown.
3. The Adviser has no use case of its own in the code. If the paper still describes adviser-specific duties, the group should confirm where they happen.
4. Student Clearance, Grievance and Where Fees Go are present in the code and the paper's list of figures; their use case numbers will move if the figure numbering above is accepted.
5. The diagrams were rendered with Graphviz and read figure by figure (see "Rendered images"). The modules shown as numbered parts (Figures 21 to 25 and 27 to 29) can be put in the paper as one figure per part, or the parts can be merged into one page figure with sub-captions; the group decides. `L1-context` remains dense.
