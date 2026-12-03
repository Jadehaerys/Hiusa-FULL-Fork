# T-003 v2: use case redesign (design only, no figures drawn yet)

This file is the design the drawing and description slices follow. The machine-readable twin is `design.json` in this folder. Nothing here is drawn or written into the manuscript yet.

## 1. What was wrong and what this design does

The old Figure 20 showed nine broad modules and Figures 21 to 29 were mini overview diagrams of those modules. The reference paper (Proficiency, guide sections 6 and 7) does it differently: the main diagram lists concrete user goals that start with a verb, and every goal gets its own System Use Case Model in which the goal is decomposed into 3 to 13 ovals (actor-linked main ovals plus included and extending sub use cases), followed by one description with a Steps table.

This design copies that structure. Figure 20 becomes 20 user-goal use cases. Figures 21 to 40 become one model per use case (the old Figures 21 to 29 are replaced). Every one of the 86 ovals of the old nine diagrams has a home in the new models (section 5). Every new oval is backed by code (one source each, in the SOURCES block at the end and in `design.json`).

### Scale against the reference

| Measure | Reference (Proficiency) | This design |
|---|---|---|
| Actors | 5 (3 left, 2 right) | 5 (3 left, 2 right): Student, SBO Officer, Organization Admin, Department Head, SAO |
| Use cases on the main diagram | 12 | 20 |
| Per use case models | 16 (the dashboard is split into 5) | 20 (one per use case, no splitting) |
| Ovals per model | 3 to 13, median 7 | 6 to 13, median 9.5 |
| Ovals in all models | 118 | 189 |
| Includes | 60 | 45 |
| Extends | 18 | 37 |

Why 20 and not 12: HIUSA has nine former modules (86 ovals in the old set) against the reference's single evaluation workflow, though both have five actors. Ten of the 20 use cases are small (6 to 9 ovals). No model exceeds the reference's maximum of 13. Merging further would push a model past 13 ovals (section 7 lists the cheapest merges and what each costs). The model count (20) is 4 above the reference's 16 figures, which is the number the page budget really depends on.

## 2. Level 1 (Figure 20): use cases and actors

One tall rounded boundary with the HIUSA logo at the top and no title text (guide 6.2), one vertical stack of ovals, plain solid lines, no include or extend, no stereotypes. Caption: `Figure 20: Use Case Diagram of HIUSA`. Actors left, top to bottom: Student, SBO Officer, Organization Admin. Actors right: Department Head, SAO.

| # | Use case (id) | Figure | Actors on the main diagram | Replaces (old modules) |
|---|---|---|---|---|
| 1 | Login Account (uc01) | 21 | Student, SBO Officer, Organization Admin, Department Head, SAO | Members and Organizations; AI Assistance (consent) |
| 2 | Manage Profile (uc02) | 22 | Student, SBO Officer, Organization Admin, Department Head, SAO | Members and Organizations |
| 3 | Register Organization (uc03) | 23 | Student, Department Head, SAO | Members and Organizations |
| 4 | Manage Accounts (uc04) | 24 | SBO Officer, Organization Admin, Department Head, SAO | Members and Organizations |
| 5 | Manage Transactions (uc05) | 25 | Student, SBO Officer, Organization Admin | Finance |
| 6 | Manage Budgets (uc06) | 26 | SBO Officer, Organization Admin, Department Head | Finance; AI Assistance |
| 7 | Manage Financial Reports (uc07) | 27 | SBO Officer, Organization Admin, Department Head, SAO | Finance; AI Assistance |
| 8 | Manage Events (uc08) | 28 | SBO Officer, Organization Admin, Department Head, SAO | Events and Attendance; AI Assistance |
| 9 | Record Attendance (uc09) | 29 | Student, SBO Officer, Organization Admin, Department Head | Events and Attendance |
| 10 | Manage Elections (uc10) | 30 | SBO Officer, Organization Admin, Department Head, SAO | Elections and Voting |
| 11 | Cast Vote (uc11) | 31 | Student, SBO Officer, Organization Admin, Department Head, SAO | Elections and Voting |
| 12 | Manage Merchandise Orders (uc12) | 32 | Student, SBO Officer, Organization Admin | Merchandise and Orders |
| 13 | Manage Tasks (uc13) | 33 | SBO Officer, Organization Admin | Tasks; AI Assistance |
| 14 | Manage Announcements (uc14) | 34 | SBO Officer, Organization Admin, Department Head, SAO | Announcements and Notifications; AI Assistance |
| 15 | View Announcements and Notifications (uc15) | 35 | Student, SBO Officer, Organization Admin, Department Head, SAO | Announcements and Notifications |
| 16 | Manage Approval Requests (uc16) | 36 | Organization Admin, Department Head, SAO | Approvals and Records; AI Assistance |
| 17 | Manage Semester Compliance (uc17) | 37 | Organization Admin, Department Head, SAO | Approvals and Records; AI Assistance |
| 18 | Manage Clearance (uc18) | 38 | Student, Organization Admin, Department Head, SAO | Approvals and Records |
| 19 | File Grievance (uc19) | 39 | Student, Organization Admin, SAO | Approvals and Records |
| 20 | Use AI Assistant (uc20) | 40 | Student, SBO Officer, Organization Admin, Department Head, SAO | AI Assistance |

Line rule: an actor is linked to a use case when it is an actor of at least one main (actor-linked) oval inside that use case's model. The grouped actor All Users expands to Student, SBO Officer, Organization Admin, Department Head and SAO. The Treasurer is not an actor. It is a position of the SBO Officer (the code has five roles, and the finance switch `officerCanHandleFinance()` is on for the Treasurer position), so the finance use cases show the SBO Officer.

## 3. Level 2 (Figures 21 to 40): one System Use Case Model per use case

Every model: rounded boundary with the use case name as its title, no logo, light-blue ovals, stick-figure actors, one drawing scale for every model (150 px per inch, oval text prints at 6.7 pt, so each picture is 4.0 to 6.0 in wide and 2.3 to 4.6 in tall, sizes in `figure-sizes.json`), caption `Figure N: System Use Case Model - <title>` (title bold underlined; plain spaced hyphen, no en dash). Main ovals have an actor line. Sub use cases have none: they are included (system part of a user action) or extending (optional behaviour). Include arrows point from the base oval to the included oval and carry `<<includes>>`. Extend arrows point from the extending oval to the base oval and carry `<<extends>>`.

### Figure 21: System Use Case Model - Login Account

Actors left: All Users (Students, SBO Officers, Organization Admins, Department Heads, and SAO). Actors right: none. Ovals: 11 (includes 5, extends 3).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc01.1 | Enter Login Credentials | Main | includes Validate Credentials; extended by Sign Up with School Record, Accept Invitation Link, Recover Account | All Users |
| uc01.2 | Validate Credentials | Included | included by Enter Login Credentials | none |
| uc01.3 | Sign Up with School Record | Extending | includes Look Up School Record; extends Enter Login Credentials | none |
| uc01.4 | Look Up School Record | Included | included by Sign Up with School Record | none |
| uc01.5 | Accept Invitation Link | Extending | extends Enter Login Credentials | none |
| uc01.6 | Recover Account | Extending | includes Send Reset Link, Reset Password; extends Enter Login Credentials | none |
| uc01.7 | Send Reset Link | Included | included by Recover Account | none |
| uc01.8 | Reset Password | Included | included by Recover Account | none |
| uc01.9 | Access Role-Based Dashboard | Main | includes Load Dashboard Data | All Users |
| uc01.10 | Load Dashboard Data | Included | included by Access Role-Based Dashboard | none |
| uc01.11 | Sign Out | Main | none | All Users |

### Figure 22: System Use Case Model - Manage Profile

Actors left: All Users (Students, SBO Officers, Organization Admins, Department Heads, and SAO). Actors right: none. Ovals: 6 (includes 3, extends 0).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc02.1 | Edit Profile Details | Main | includes Validate Profile Changes | All Users |
| uc02.2 | Validate Profile Changes | Included | included by Edit Profile Details | none |
| uc02.3 | Change Password | Main | includes Validate Current Password | All Users |
| uc02.4 | Validate Current Password | Included | included by Change Password | none |
| uc02.5 | View My Profiles | Included | included by Switch Organization Profile | none |
| uc02.6 | Switch Organization Profile | Main | includes View My Profiles | All Users |

### Figure 23: System Use Case Model - Register Organization

Actors left: Student. Actors right: Department Head, SAO. Ovals: 10 (includes 4, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc03.1 | Apply to Register Organization | Main | includes Validate Application Documents; extended by Resubmit Returned Application | Student |
| uc03.2 | Validate Application Documents | Included | included by Apply to Register Organization | none |
| uc03.3 | Resubmit Returned Application | Extending | extends Apply to Register Organization | none |
| uc03.4 | Track Application Status | Main | none | Student |
| uc03.5 | Review Application Documents | Main | extended by Comment on Application | Department Head, SAO |
| uc03.6 | Comment on Application | Extending | extends Review Application Documents | none |
| uc03.7 | Endorse or Return Application | Main | includes Notify Applicant | Department Head |
| uc03.8 | Approve, Return or Reject Application | Main | includes Notify Applicant, Create Organization and Admin Profile | SAO |
| uc03.9 | Create Organization and Admin Profile | Included | included by Approve, Return or Reject Application | none |
| uc03.10 | Notify Applicant | Included | included by Endorse or Return Application, Approve, Return or Reject Application | none |

### Figure 24: System Use Case Model - Manage Accounts

Actors left: Organization Admin, SBO Officer. Actors right: Department Head, SAO. Ovals: 13 (includes 4, extends 0).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc04.1 | Register Member Account | Main | includes Validate Account Details | Organization Admin |
| uc04.2 | Validate Account Details | Included | included by Register Member Account | none |
| uc04.3 | Import Member Accounts | Main | none | Organization Admin |
| uc04.4 | Update or Deactivate Member Account | Main | none | Organization Admin |
| uc04.5 | Assign Positions and Permissions | Main | none | Organization Admin |
| uc04.6 | Enroll Fingerprint | Main | includes Store Fingerprint Template | Organization Admin, SBO Officer |
| uc04.7 | Store Fingerprint Template | Included | included by Enroll Fingerprint | none |
| uc04.8 | Manage Student Registry | Main | none | Department Head |
| uc04.9 | Manage College People | Main | includes Send Invitation Link | Department Head |
| uc04.10 | Grant Right to Apply | Main | none | Department Head |
| uc04.11 | Manage Colleges | Main | includes Send Invitation Link | SAO |
| uc04.12 | Archive or Restore Organization | Main | none | SAO |
| uc04.13 | Send Invitation Link | Included | included by Manage Colleges, Manage College People | none |

### Figure 25: System Use Case Model - Manage Transactions

Actors left: SBO Officer, Organization Admin, Student. Actors right: none. Ovals: 12 (includes 1, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc05.1 | Record Transaction | Main | includes Attach Receipt | SBO Officer, Organization Admin |
| uc05.2 | Attach Receipt | Included | included by Record Transaction | none |
| uc05.3 | Review Ledger | Main | none | SBO Officer, Organization Admin |
| uc05.4 | Correct or Archive Transaction | Main | none | SBO Officer, Organization Admin |
| uc05.5 | Record Collection | Main | none | SBO Officer, Organization Admin |
| uc05.6 | Verify Collection | Main | none | Organization Admin |
| uc05.7 | Issue Invoice | Main | none | SBO Officer, Organization Admin |
| uc05.8 | Record Invoice Payment | Main | none | SBO Officer, Organization Admin |
| uc05.9 | Manage Cash Advance | Main | none | Organization Admin |
| uc05.10 | View Receipts and Statement | Main | extended by Download Receipt PDF, View Fee Usage | SBO Officer, Organization Admin, Student |
| uc05.11 | Download Receipt PDF | Extending | extends View Receipts and Statement | none |
| uc05.12 | View Fee Usage | Extending | extends View Receipts and Statement | none |

### Figure 26: System Use Case Model - Manage Budgets

Actors left: SBO Officer, Organization Admin. Actors right: Department Head. Ovals: 11 (includes 4, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc06.1 | Create Budget | Main | includes Preview Budget Allocation | SBO Officer, Organization Admin |
| uc06.2 | Preview Budget Allocation | Included | included by Create Budget | none |
| uc06.3 | Submit Budget | Main | includes Request Department Head Approval | Organization Admin |
| uc06.4 | Request Department Head Approval | Included | included by Submit Budget | none |
| uc06.5 | Approve or Return Budget | Main | none | Department Head |
| uc06.6 | Get Budget Advice | Main | includes Calculate Safe Spending Limit; extended by Explain Advice with AI | SBO Officer, Organization Admin |
| uc06.7 | Calculate Safe Spending Limit | Included | included by Get Budget Advice | none |
| uc06.8 | Explain Advice with AI | Extending | extends Get Budget Advice | none |
| uc06.9 | Forecast Income and Expenses | Main | includes Compute Forecast; extended by View Forecast Accuracy | SBO Officer, Organization Admin |
| uc06.10 | Compute Forecast | Included | included by Forecast Income and Expenses | none |
| uc06.11 | View Forecast Accuracy | Extending | extends Forecast Income and Expenses | none |

### Figure 27: System Use Case Model - Manage Financial Reports

Actors left: SBO Officer, Organization Admin. Actors right: Department Head, SAO. Ovals: 9 (includes 2, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc07.1 | Generate Financial Report | Main | includes Run Report Checks | SBO Officer, Organization Admin |
| uc07.2 | Run Report Checks | Included | included by Generate Financial Report | none |
| uc07.3 | Review Report Checks | Main | extended by Explain Checks with AI, Download Report PDF | SBO Officer, Organization Admin |
| uc07.4 | Explain Checks with AI | Extending | extends Review Report Checks | none |
| uc07.5 | Submit Report | Main | includes Verify Ledger Unchanged | Organization Admin |
| uc07.6 | Verify Ledger Unchanged | Included | included by Submit Report | none |
| uc07.7 | Approve or Return Report | Main | none | Department Head, SAO |
| uc07.8 | Download Report PDF | Extending | extends Review Report Checks | none |
| uc07.9 | Set Report Deadline | Main | none | SAO |

### Figure 28: System Use Case Model - Manage Events

Actors left: Organization Admin, SBO Officer. Actors right: Department Head, SAO. Ovals: 11 (includes 2, extends 1).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc08.1 | Propose Event | Main | includes Validate Event Details; extended by Upload SAO Event Files | Organization Admin |
| uc08.2 | Validate Event Details | Included | included by Propose Event | none |
| uc08.3 | Assign Event Personnel | Main | none | Organization Admin |
| uc08.4 | Upload SAO Event Files | Main | extends Propose Event | Organization Admin |
| uc08.5 | Review Event and Files | Main | none | Department Head, SAO |
| uc08.6 | Generate Event Plan | Main | none | Organization Admin |
| uc08.7 | Confirm Event Plan | Main | none | Organization Admin |
| uc08.8 | Book Venue | Main | includes Check Venue Availability | Organization Admin, SBO Officer |
| uc08.9 | Check Venue Availability | Included | included by Book Venue | none |
| uc08.10 | Review Venue Booking | Main | none | SAO |
| uc08.11 | Manage Venues | Main | none | SAO |

### Figure 29: System Use Case Model - Record Attendance

Actors left: Student, SBO Officer, Organization Admin, Department Head. Actors right: none. Ovals: 9 (includes 3, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc09.1 | View Activity Calendar | Main | none | Student, SBO Officer, Organization Admin, Department Head |
| uc09.2 | Register for Event | Main | includes Check Event Capacity; extended by Cancel Event Registration | Student, SBO Officer, Organization Admin |
| uc09.3 | Check Event Capacity | Included | included by Register for Event | none |
| uc09.4 | Cancel Event Registration | Extending | extends Register for Event | none |
| uc09.5 | Record Attendance | Main | includes Check Attendance Eligibility; extended by Check In by Fingerprint | SBO Officer, Organization Admin |
| uc09.6 | Check Attendance Eligibility | Included | included by Record Attendance | none |
| uc09.7 | Check In by Fingerprint | Extending | includes Confirm Student Match; extends Record Attendance | none |
| uc09.8 | Confirm Student Match | Included | included by Check In by Fingerprint | none |
| uc09.9 | View Attendance Summary | Main | none | Student, SBO Officer, Organization Admin, Department Head |

### Figure 30: System Use Case Model - Manage Elections

Actors left: Organization Admin, Department Head, SBO Officer, SAO. Actors right: none. Ovals: 11 (includes 1, extends 1).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc10.1 | Create Election | Main | includes Validate Election Details | Organization Admin |
| uc10.2 | Validate Election Details | Included | included by Create Election | none |
| uc10.3 | Submit Election for Approval | Main | none | Organization Admin |
| uc10.4 | Approve or Return Election | Main | none | Department Head |
| uc10.5 | Manage Ballot | Main | none | Organization Admin |
| uc10.6 | Suspend or Cancel Election | Main | none | Organization Admin |
| uc10.7 | Screen Candidates and Partylists | Main | none | Organization Admin |
| uc10.8 | Monitor Voters and Turnout | Main | none | Organization Admin, SBO Officer |
| uc10.9 | Run Runoff | Main | extended by Resolve Tie | Organization Admin |
| uc10.10 | Resolve Tie | Main | extends Run Runoff | Department Head, SAO |
| uc10.11 | Generate Election Report | Main | none | Organization Admin, SBO Officer, Department Head |

### Figure 31: System Use Case Model - Cast Vote

Actors left: Student, SBO Officer, Organization Admin, Department Head, SAO. Actors right: none. Ovals: 7 (includes 3, extends 1).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc11.1 | File Candidacy or Partylist | Main | includes Check Filing Eligibility; extended by Withdraw Candidacy | Student, SBO Officer, Organization Admin |
| uc11.2 | Check Filing Eligibility | Included | included by File Candidacy or Partylist | none |
| uc11.3 | Withdraw Candidacy | Extending | extends File Candidacy or Partylist | none |
| uc11.4 | Cast Vote | Main | includes Check One Vote per Position, Issue Vote Receipt | Student, SBO Officer, Organization Admin |
| uc11.5 | Check One Vote per Position | Included | included by Cast Vote | none |
| uc11.6 | Issue Vote Receipt | Included | included by Cast Vote | none |
| uc11.7 | View Election Results | Main | none | Student, SBO Officer, Organization Admin, Department Head, SAO |

### Figure 32: System Use Case Model - Manage Merchandise Orders

Actors left: Student, SBO Officer, Organization Admin. Actors right: none. Ovals: 11 (includes 2, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc12.1 | Place Order | Main | includes Check Stock; extended by Submit GCash Proof, Cancel Order | Student, SBO Officer, Organization Admin |
| uc12.2 | Check Stock | Included | included by Place Order | none |
| uc12.3 | Submit GCash Proof | Extending | extends Place Order | none |
| uc12.4 | Cancel Order | Extending | extends Place Order | none |
| uc12.5 | Track Order | Main | none | Student, SBO Officer, Organization Admin |
| uc12.6 | Verify Payment and Update Order | Main | none | SBO Officer, Organization Admin |
| uc12.7 | Claim Order by Token | Main | includes Verify Token | SBO Officer, Organization Admin |
| uc12.8 | Verify Token | Included | included by Claim Order by Token | none |
| uc12.9 | View Order Analytics and Export | Main | none | SBO Officer, Organization Admin |
| uc12.10 | Manage Items and Stock | Main | none | Organization Admin |
| uc12.11 | Set GCash Payment Details | Main | none | Organization Admin |

### Figure 33: System Use Case Model - Manage Tasks

Actors left: Organization Admin, SBO Officer. Actors right: none. Ovals: 11 (includes 3, extends 3).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc13.1 | Create and Assign Task | Main | includes Validate Task Details, Notify Assignee; extended by Get Delegation Recommendation, Create Tasks from Event Plan | Organization Admin |
| uc13.2 | Validate Task Details | Included | included by Create and Assign Task | none |
| uc13.3 | Notify Assignee | Included | included by Create and Assign Task | none |
| uc13.4 | Get Delegation Recommendation | Extending | includes Rank Officers by Weighted Score; extends Create and Assign Task; extended by Explain Ranking | none |
| uc13.5 | Rank Officers by Weighted Score | Included | included by Get Delegation Recommendation | none |
| uc13.6 | Explain Ranking | Extending | extends Get Delegation Recommendation | none |
| uc13.7 | Create Tasks from Event Plan | Extending | extends Create and Assign Task | none |
| uc13.8 | Edit Task | Main | none | Organization Admin |
| uc13.9 | Delete Task | Main | none | Organization Admin |
| uc13.10 | Track Task Progress | Main | none | Organization Admin |
| uc13.11 | Update Task Status | Main | none | Organization Admin, SBO Officer |

### Figure 34: System Use Case Model - Manage Announcements

Actors left: SBO Officer, Organization Admin, Department Head. Actors right: SAO. Ovals: 9 (includes 1, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc14.1 | Write Announcement | Main | extended by Generate AI Draft | SBO Officer, Organization Admin, Department Head |
| uc14.2 | Edit or Delete Announcement | Main | none | SBO Officer, Organization Admin, Department Head |
| uc14.3 | Generate AI Draft | Extending | includes Check Daily Quota; extends Write Announcement | none |
| uc14.4 | Check Daily Quota | Included | included by Generate AI Draft | none |
| uc14.5 | Submit Announcement for Approval | Main | none | SBO Officer |
| uc14.6 | Approve and Publish Announcement | Main | none | Organization Admin |
| uc14.7 | Publish Announcement | Main | none | Organization Admin, Department Head |
| uc14.8 | Publish Official Announcement | Main | extended by Schedule Official Announcement | SAO |
| uc14.9 | Schedule Official Announcement | Extending | extends Publish Official Announcement | none |

### Figure 35: System Use Case Model - View Announcements and Notifications

Actors left: All Users (Students, SBO Officers, Organization Admins, Department Heads, and SAO). Actors right: none. Ovals: 7 (includes 1, extends 4).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc15.1 | View Announcement Feed | Main | includes Record Announcement View; extended by React to Announcement | All Users |
| uc15.2 | Record Announcement View | Included | included by View Announcement Feed | none |
| uc15.3 | React to Announcement | Extending | extends View Announcement Feed | none |
| uc15.4 | View Notifications | Main | extended by Mark Notifications as Read, Set Notification Preferences, Open Linked Page | All Users |
| uc15.5 | Mark Notifications as Read | Extending | extends View Notifications | none |
| uc15.6 | Set Notification Preferences | Extending | extends View Notifications | none |
| uc15.7 | Open Linked Page | Extending | extends View Notifications | none |

### Figure 36: System Use Case Model - Manage Approval Requests

Actors left: Organization Admin, Department Head, SAO. Actors right: none. Ovals: 8 (includes 1, extends 3).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc16.1 | Submit Approval Request | Main | none | Organization Admin |
| uc16.2 | Track Approval Request | Main | none | Organization Admin |
| uc16.3 | Review Approval Request | Main | includes Require Remarks for Return; extended by Draft Review Note with AI, Mark Reviewed Files | Organization Admin, Department Head, SAO |
| uc16.4 | Require Remarks for Return | Included | included by Review Approval Request | none |
| uc16.5 | Draft Review Note with AI | Extending | extends Review Approval Request | none |
| uc16.6 | Mark Reviewed Files | Extending | extends Review Approval Request | none |
| uc16.7 | View Audit Trail | Main | extended by Export Audit Log | Organization Admin, SAO |
| uc16.8 | Export Audit Log | Extending | extends View Audit Trail | none |

### Figure 37: System Use Case Model - Manage Semester Compliance

Actors left: SAO, Department Head, Organization Admin. Actors right: none. Ovals: 11 (includes 1, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc17.1 | Manage Academic Years and Semesters | Main | includes Check Semester Dates | SAO |
| uc17.2 | Check Semester Dates | Included | included by Manage Academic Years and Semesters | none |
| uc17.3 | Add Requirement Type | Main | none | SAO |
| uc17.4 | Send Compliance Reminder | Main | none | Department Head, SAO |
| uc17.5 | Upload Compliance Document | Main | extended by Draft Semester Narrative with AI | Organization Admin |
| uc17.6 | Draft Semester Narrative with AI | Extending | extends Upload Compliance Document | none |
| uc17.7 | Review Compliance Document | Main | none | SAO |
| uc17.8 | View Compliance Status | Main | none | Organization Admin, Department Head, SAO |
| uc17.9 | Prepare Officer Handover | Main | extended by Draft Handover Note with AI | Organization Admin |
| uc17.10 | Acknowledge Handover | Main | none | Organization Admin |
| uc17.11 | Draft Handover Note with AI | Extending | extends Prepare Officer Handover | none |

### Figure 38: System Use Case Model - Manage Clearance

Actors left: Student, Organization Admin, Department Head, SAO. Actors right: none. Ovals: 6 (includes 1, extends 0).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc18.1 | Open Clearance Period | Main | includes Sync Student Signature Lines | SAO |
| uc18.2 | Sync Student Signature Lines | Included | included by Open Clearance Period | none |
| uc18.3 | Sign Clearance | Main | none | SAO, Organization Admin, Department Head |
| uc18.4 | View Own Clearance | Main | none | Student |
| uc18.5 | Review Clearance Signatures | Main | none | SAO, Organization Admin, Department Head |
| uc18.6 | Close Clearance Period | Main | none | SAO |

### Figure 39: System Use Case Model - File Grievance

Actors left: Student, Organization Admin, SAO. Actors right: none. Ovals: 7 (includes 1, extends 2).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc19.1 | File Grievance | Main | includes Classify Grievance; extended by File Anonymously | Student |
| uc19.2 | Classify Grievance | Included | included by File Grievance | none |
| uc19.3 | File Anonymously | Extending | extends File Grievance | none |
| uc19.4 | Track Grievance | Main | none | Student, Organization Admin, SAO |
| uc19.5 | Update Grievance Status | Main | extended by Reclassify Grievance | Organization Admin, SAO |
| uc19.6 | Reclassify Grievance | Extending | extends Update Grievance Status | none |
| uc19.7 | Withdraw Grievance | Main | none | Student |

### Figure 40: System Use Case Model - Use AI Assistant

Actors left: All Users (Students, SBO Officers, Organization Admins, Department Heads, and SAO). Actors right: none. Ovals: 9 (includes 2, extends 3).

| Id | Oval | Role in the picture | Relations | Actor lines |
|---|---|---|---|---|
| uc20.1 | Ask AI Assistant | Main | includes Accept Data Privacy Notice, Generate Text with Claude or Groq; extended by Attach File to Question, Propose Action | All Users |
| uc20.2 | Accept Data Privacy Notice | Included | included by Ask AI Assistant | none |
| uc20.3 | Generate Text with Claude or Groq | Included | included by Ask AI Assistant | none |
| uc20.4 | Attach File to Question | Extending | extends Ask AI Assistant | none |
| uc20.5 | Propose Action | Extending | extends Ask AI Assistant | none |
| uc20.6 | Confirm Proposed Action | Main | extended by Cancel Proposed Action | All Users |
| uc20.7 | Cancel Proposed Action | Extending | extends Confirm Proposed Action | none |
| uc20.8 | View Conversation History | Main | none | All Users |
| uc20.9 | Record Output Outcome | Main | none | All Users |

## 4. Reference rules this design follows

Rule numbers are the checklist numbers in the guide (`PROFICIENCY-REFERENCE.md`, section 12) and section numbers are its sections.

| Choice | Rule it follows |
|---|---|
| Main diagram lists concrete verb-first user goals, one column of ovals, plain lines, no include or extend, logo inside and no title | Rule 46, section 6.2 |
| Every main use case is opened in its own level 2 model | Rule 47, section 6.3 |
| Boundary titled with the use case name, no logo, light-blue ovals, stick figures outside | Rule 48 |
| 3 to 13 ovals per model (this design: 6 to 13); actor-linked ovals are the main use cases, the rest have no actor line | Rule 49 and the 13 oval ceiling in section 6.3 |
| Include for a user action plus its validation or data load (Enter Login Credentials includes Validate Credentials, Access Role-Based Dashboard includes Load Dashboard Data, Cast Vote includes Check One Vote per Position) | Rule 50, section 6.3 include pattern |
| Extend for optional behaviour (Recover Account extends Enter Login Credentials like Reset Password in the reference, Explain Checks with AI extends Review Report Checks like Export Suggestions extends View AI Suggestions, Resolve Tie extends Run Runoff) | Rule 50, section 6.3 extend pattern |
| Actors on the left, stacked; a second side only where a second party acts. Rule applied by the drawing: a reviewing or approving actor stands on the right only when it has its own main ovals and shares none with an actor on the left; any actor that shares a main oval with a left actor stands on the left so no association line has to cross the figure. Drawn on the right: Figures 23 (Department Head, SAO), 24 (Department Head, SAO), 26 (Department Head), 27 (Department Head, SAO), 28 (Department Head, SAO), 34 (SAO). All other 14 models, including 29 to 33, 35 to 40 and 21, 22, 25, are one-sided with every actor on the left; Figure 38 (Manage Clearance) has Student, Organization Admin, Department Head and SAO all on the left, and Figure 39 (File Grievance) has Student, Organization Admin and SAO all on the left, because their lines meet at shared ovals | Rule 51, Figure 21 and 36 pattern |
| Shared flows use one grouped actor All Users with the roles in brackets (Login Account, Manage Profile, View Announcements and Notifications, Use AI Assistant) | Rule 51, Figures 23, 24, 36 |
| No actor line to a sub use case, no generalization arrows, no notes, no packages, no numbering in the pictures, no legend | Section 6.3 not used list, rule 62 |
| Ids such as uc01.3 exist only in `design.json` for the drawing and description scripts; they are never printed in a picture or a caption | Rule 62 |
| Splitting a use case only where the main actor group differs (Manage Elections for administrators, Cast Vote for voters), the reference's Manage Evaluations versus Process Evaluations split | Section 6.2 and 6.3 |
| Folding the dashboard into Login Account (Access Role-Based Dashboard includes Load Dashboard Data) instead of one dashboard model per role | Rule 47 allows the split but does not require it; the reference's Login Account already contains Access Role-Based Dashboards. See decision 2 |
| Caption pattern `Figure N: System Use Case Model <hyphen> <name>`; every model drawn at one scale (150 px per inch) so oval text is the same 6.7 pt in all 20, each picture 4.0 to 6.0 in wide, never wider than the text block, and at most 4.6 in tall (the reference runs 2.4 to 4.5 in) | Rules 52, 53, and the panel note "be consistent in the pixel size" |
| Every oval must be traceable to a Steps row later: 2 to 7 user steps and 3 to 12 system sub-steps per model, no orphan ovals | Rule 60 |

## 5. Old to new mapping (nothing dropped)

The old set had 86 ovals (counted from the nine L2 files: Figure 21 has 10, Figure 22 has 10, Figure 23 has 10, Figure 24 has 10, Figure 25 has 10, Figure 26 has 8, Figure 27 has 9, Figure 28 has 10, Figure 29 has 9). Each one is listed with its new home. Kept means one new oval with the same name. Renamed means one new oval with another name. Split means the old oval was too coarse and its parts became several new ovals (the old description steps already described those parts). Merged means two or more old ovals share one new oval.

| Old figure | Old oval | Verdict | New home |
|---|---|---|---|
| 21 | Sign Up with School Record | Split | Login Account: Sign Up with School Record, Look Up School Record |
| 21 | Apply to Register an Organization | Split | Register Organization: Apply to Register Organization, Validate Application Documents, Resubmit Returned Application |
| 21 | Manage Members and Positions | Split | Manage Accounts: Register Member Account, Validate Account Details, Import Member Accounts, Update or Deactivate Member Account, Assign Positions and Permissions |
| 21 | Enroll Fingerprint | Split | Manage Accounts: Enroll Fingerprint, Store Fingerprint Template |
| 21 | Sign In and Manage Profile | Split | Login Account: Enter Login Credentials, Validate Credentials, Access Role-Based Dashboard, Load Dashboard Data, Sign Out; Manage Profile: Edit Profile Details, Validate Profile Changes, Change Password, Validate Current Password, View My Profiles, Switch Organization Profile |
| 21 | Recover Account | Split | Login Account: Recover Account, Reset Password |
| 21 | Send Reset Link | Kept | Login Account: Send Reset Link |
| 21 | Review Organization Application | Split | Register Organization: Review Application Documents, Comment on Application, Endorse or Return Application, Approve, Return or Reject Application, Create Organization and Admin Profile, Notify Applicant |
| 21 | Manage Colleges, Registry and People | Split | Manage Accounts: Manage Student Registry, Manage College People, Grant Right to Apply, Manage Colleges, Archive or Restore Organization |
| 21 | Send Invitation Link | Split | Manage Accounts: Send Invitation Link; Login Account: Accept Invitation Link |
| 22 | Record Transactions and Ledger | Split | Manage Transactions: Record Transaction, Review Ledger, Correct or Archive Transaction |
| 22 | Manage Budgets and Get Advice | Split | Manage Budgets: Create Budget, Preview Budget Allocation, Submit Budget, Request Department Head Approval, Get Budget Advice, Calculate Safe Spending Limit |
| 22 | Forecast Income and Expenses | Split | Manage Budgets: Forecast Income and Expenses, Compute Forecast, View Forecast Accuracy |
| 22 | Generate Reports and Checks | Split | Manage Financial Reports: Generate Financial Report, Run Report Checks, Review Report Checks, Download Report PDF, Submit Report, Verify Ledger Unchanged |
| 22 | Manage Collections and Student Accounts | Split | Manage Transactions: Record Collection, Verify Collection, Issue Invoice, Record Invoice Payment, Manage Cash Advance |
| 22 | View Receipts and Statement | Split | Manage Transactions: View Receipts and Statement, Download Receipt PDF, View Fee Usage |
| 22 | Attach Receipt | Kept | Manage Transactions: Attach Receipt |
| 22 | Explain with AI | Split | Manage Budgets: Explain Advice with AI; Manage Financial Reports: Explain Checks with AI |
| 22 | Review Budgets and Reports | Split | Manage Budgets: Approve or Return Budget; Manage Financial Reports: Approve or Return Report |
| 22 | Set Report Deadline | Kept | Manage Financial Reports: Set Report Deadline |
| 23 | Propose and Manage Events | Split | Manage Events: Propose Event, Validate Event Details, Assign Event Personnel |
| 23 | Generate and Confirm Event Plan | Split | Manage Events: Generate Event Plan, Confirm Event Plan |
| 23 | View Calendar, RSVP and Attendance Summary | Split | Record Attendance: View Activity Calendar, Register for Event, Check Event Capacity, Cancel Event Registration, View Attendance Summary |
| 23 | Record Attendance | Split | Record Attendance: Record Attendance, Check Attendance Eligibility |
| 23 | Book Venue | Kept | Manage Events: Book Venue |
| 23 | Upload SAO Event Files | Kept | Manage Events: Upload SAO Event Files |
| 23 | Check In by Fingerprint and Confirm Student | Split | Record Attendance: Check In by Fingerprint, Confirm Student Match |
| 23 | Check Venue Availability | Kept | Manage Events: Check Venue Availability |
| 23 | Review Events and Files | Renamed | Manage Events: Review Event and Files |
| 23 | Manage Venues and Bookings | Split | Manage Events: Review Venue Booking, Manage Venues |
| 24 | Manage Election and Ballot | Split | Manage Elections: Create Election, Validate Election Details, Submit Election for Approval, Manage Ballot, Suspend or Cancel Election |
| 24 | Screen Candidates and Partylists | Kept | Manage Elections: Screen Candidates and Partylists |
| 24 | Monitor Voters and Turnout | Kept | Manage Elections: Monitor Voters and Turnout |
| 24 | File Candidacy or Partylist | Split | Cast Vote: File Candidacy or Partylist, Check Filing Eligibility, Withdraw Candidacy |
| 24 | Cast Vote | Kept | Cast Vote: Cast Vote |
| 24 | View Election Results | Split | Cast Vote: View Election Results; Manage Elections: Generate Election Report |
| 24 | Check One Vote per Position | Kept | Cast Vote: Check One Vote per Position |
| 24 | Issue Vote Receipt | Kept | Cast Vote: Issue Vote Receipt |
| 24 | Run Runoff or Resolve Tie | Split | Manage Elections: Run Runoff, Resolve Tie |
| 24 | Approve or Return Election | Kept | Manage Elections: Approve or Return Election |
| 25 | Place and Track Order | Split | Manage Merchandise Orders: Place Order, Track Order |
| 25 | Verify Payment and Update Order | Kept | Manage Merchandise Orders: Verify Payment and Update Order |
| 25 | Claim Order by Token | Kept | Manage Merchandise Orders: Claim Order by Token |
| 25 | View Order Analytics and Export | Kept | Manage Merchandise Orders: View Order Analytics and Export |
| 25 | Manage Items and Stock | Kept | Manage Merchandise Orders: Manage Items and Stock |
| 25 | Set GCash Payment Details | Kept | Manage Merchandise Orders: Set GCash Payment Details |
| 25 | Check Stock | Kept | Manage Merchandise Orders: Check Stock |
| 25 | Submit GCash Proof | Kept | Manage Merchandise Orders: Submit GCash Proof |
| 25 | Cancel Order | Kept | Manage Merchandise Orders: Cancel Order |
| 25 | Verify Token | Kept | Manage Merchandise Orders: Verify Token |
| 26 | View and Update Task Status | Renamed | Manage Tasks: Update Task Status |
| 26 | Create and Assign Tasks | Split | Manage Tasks: Create and Assign Task, Validate Task Details |
| 26 | Edit and Track Tasks | Split | Manage Tasks: Edit Task, Delete Task, Track Task Progress |
| 26 | Get Delegation Recommendation | Kept | Manage Tasks: Get Delegation Recommendation |
| 26 | Notify Assignee | Kept | Manage Tasks: Notify Assignee |
| 26 | Create Tasks from Event Plan | Kept | Manage Tasks: Create Tasks from Event Plan |
| 26 | Rank Officers by Weighted Score | Merged | Manage Tasks: Rank Officers by Weighted Score |
| 26 | Explain Ranking | Merged | Manage Tasks: Explain Ranking |
| 27 | Write and Edit Announcement | Split | Manage Announcements: Write Announcement, Edit or Delete Announcement |
| 27 | Submit Announcement for Approval | Kept | Manage Announcements: Submit Announcement for Approval |
| 27 | View Feed and React | Split | View Announcements and Notifications: View Announcement Feed, Record Announcement View, React to Announcement |
| 27 | View Notifications and Preferences | Split | View Announcements and Notifications: View Notifications, Mark Notifications as Read, Set Notification Preferences |
| 27 | Generate AI Draft | Merged | Manage Announcements: Generate AI Draft |
| 27 | Check Daily Quota | Kept | Manage Announcements: Check Daily Quota |
| 27 | Open Linked Page | Kept | View Announcements and Notifications: Open Linked Page |
| 27 | Approve and Publish Announcement | Split | Manage Announcements: Approve and Publish Announcement, Publish Announcement |
| 27 | Publish Official Announcement | Split | Manage Announcements: Publish Official Announcement, Schedule Official Announcement |
| 28 | Submit and Review Approval Requests | Split | Manage Approval Requests: Submit Approval Request, Track Approval Request, Review Approval Request, Require Remarks for Return, Mark Reviewed Files |
| 28 | Manage Semester Compliance | Split | Manage Semester Compliance: Add Requirement Type, Upload Compliance Document, Review Compliance Document, View Compliance Status |
| 28 | Prepare and Acknowledge Handover | Split | Manage Semester Compliance: Prepare Officer Handover, Acknowledge Handover |
| 28 | File and Update Grievances | Split | File Grievance: File Grievance, Classify Grievance, File Anonymously, Track Grievance, Update Grievance Status, Reclassify Grievance, Withdraw Grievance |
| 28 | Sign and View Clearance | Split | Manage Clearance: Sign Clearance, View Own Clearance, Review Clearance Signatures |
| 28 | View Audit Trail | Split | Manage Approval Requests: View Audit Trail, Export Audit Log |
| 28 | Draft with AI | Split | Manage Approval Requests: Draft Review Note with AI; Manage Semester Compliance: Draft Semester Narrative with AI, Draft Handover Note with AI |
| 28 | Send Compliance Reminder | Kept | Manage Semester Compliance: Send Compliance Reminder |
| 28 | Open Clearance Period | Split | Manage Clearance: Open Clearance Period, Sync Student Signature Lines, Close Clearance Period |
| 28 | Manage Academic Years and Semesters | Split | Manage Semester Compliance: Manage Academic Years and Semesters, Check Semester Dates |
| 29 | Ask AI Assistant | Split | Use AI Assistant: Ask AI Assistant, Attach File to Question, View Conversation History |
| 29 | Propose and Confirm Actions | Split | Use AI Assistant: Propose Action, Confirm Proposed Action, Cancel Proposed Action |
| 29 | Record Output Outcome | Kept | Use AI Assistant: Record Output Outcome |
| 29 | Draft Announcements and Notes | Split | Manage Announcements: Generate AI Draft; Manage Approval Requests: Draft Review Note with AI; Manage Semester Compliance: Draft Semester Narrative with AI, Draft Handover Note with AI |
| 29 | Generate Event Plans | Merged | Manage Events: Generate Event Plan |
| 29 | Explain Finance and Ranking Results | Split | Manage Budgets: Explain Advice with AI; Manage Financial Reports: Explain Checks with AI; Manage Tasks: Explain Ranking |
| 29 | Accept Privacy Consent | Renamed | Use AI Assistant: Accept Data Privacy Notice |
| 29 | Generate Text with Claude or Groq | Kept | Use AI Assistant: Generate Text with Claude or Groq |
| 29 | Compute Forecast, Budget Rules and Ranking | Split | Manage Budgets: Compute Forecast, Calculate Safe Spending Limit; Manage Tasks: Rank Officers by Weighted Score |

Verdict totals: Kept 30, Renamed 3, Split 49, Merged 4, Dropped 0 (total 86). A Split oval can also share a part with another old oval; for example Explain Checks with AI is the new home of both Explain with AI and Explain Finance and Ranking Results.

Where the nine old AI Assistance ovals went: the chat assistant itself stays as the use case Use AI Assistant (Ask AI Assistant, Accept Data Privacy Notice, Generate Text with Claude or Groq, Propose Action, Confirm Proposed Action, Record Output Outcome). Every AI draft or explanation now sits where its result is used, as an extending oval: Generate AI Draft (Manage Announcements), Draft Review Note with AI (Manage Approval Requests), Draft Semester Narrative with AI and Draft Handover Note with AI (Manage Semester Compliance), Explain Advice with AI (Manage Budgets), Explain Checks with AI (Manage Financial Reports), Explain Ranking (Manage Tasks), Generate Event Plan (Manage Events). The old oval Compute Forecast, Budget Rules and Ranking is split into Compute Forecast, Calculate Safe Spending Limit and Rank Officers by Weighted Score.

New ovals with no old counterpart (all backed by code): Track Application Status in Register Organization.

Validation and data-load ovals (Validate Credentials, Load Dashboard Data, Check Stock and similar) and a few small user actions (Sign Out, Change Password, View My Profiles) were not ovals before. They are parts of the split of the old compound ovals and appear in the New home column above.

## 6. Roles and groupings that the drawing script must know

- The grouped actor is written `All Users` in `design.json`; `actor_notes` on those models holds the bracket text to print under the figure: Students, SBO Officers, Organization Admins, Department Heads, and SAO.
- Relation direction in `design.json`: for `include`, `from` is the base oval and `to` the included oval. For `extend`, `from` is the extending oval and `to` the base oval (the arrow points at the base, as in the reference).
- Every oval in a model is reachable from an actor-linked oval through the relations (checked by the build script), so no oval floats alone.
- Sources in `design.json` are `path:line` and were resolved by a script against the current code, which asserts that each function or marker exists.

## 7. Decisions

1. Count. 20 use cases is 8 more than the reference's 12. Ten models have 6 to 9 ovals, none has more than 13. If the panel wants fewer, the cheapest merges are: Manage Clearance with File Grievance (13 ovals, but two unrelated goals); Manage Profile into Login Account (17 ovals, over the ceiling, so 4 ovals would have to become steps); Cast Vote into Manage Elections (18 ovals, 5 would have to become steps). None of these is recommended; the 20 chosen keep every model at 13 ovals or fewer and every old oval visible.
2. Dashboard. The reference has a Role-Based Dashboard use case split into 5 models. HIUSA's old set had no dashboard oval (the landing page was a sentence inside Sign In and Manage Profile), so this design folds it into Login Account as Access Role-Based Dashboard including Load Dashboard Data. Jade's default ruling on design decision 2 (recorded 2026-12-03 by the orchestrator, open for him to overturn): the role dashboard stays folded into Login Account; no separate View Role-Based Dashboard use case or per-role dashboard models, because Jade's 2026-12-01 ruling is that Part 5 must be shorter (the panel said too many pages) and per-role dashboard models would add pages.
3. Officer handover is homed under Manage Semester Compliance because it is the term end duty an organization owes the school (the handover has a compliance category and a renewal tracker). The alternative is a standalone use case Prepare Officer Handover (3 ovals), which would make 21 use cases.
4. Sign up and invitation acceptance are drawn as extending ovals of Enter Login Credentials (the reference draws Reset Password the same way), so no Student line is needed to Sign Up with School Record and the model keeps one grouped actor.
5. SBO Officer. It is drawn only where it has its own main ovals. The Treasurer is a position of the SBO Officer, not a separate actor, so the finance models show the SBO Officer. Where an SBO Officer simply shares the Organization Admin's lines (for example submitting approval requests), the figure shows the Organization Admin only, as the current diagrams do.
6. Accuracy flags found while resolving sources, for the description writer: (a) a Department Head or SAO review of an event runs through the approval request chain, not through the event status route (that route is Organization Admin only); (b) budget advice figures come first from an external advice service and only fall back to the PHP rules, and the wording is then generated by a language model that is checked against the figures, so the old Figure 29 sentence that budget rules are computed by fixed rules without a language model should be checked against that service before it is repeated; (c) the Open Linked Page behaviour lives in the web client, so its source is a client file; every other source is on the server.
7. The Steps tables are not part of this slice. Each model's description should map every oval to at least one step, group several ovals into one user step where they are one action (the reference's Manage Evaluations has 13 ovals and 5 user steps), and keep to 2 to 7 user steps and 3 to 12 system sub-steps.

<!-- SOURCES
Behaviour comes from the current code. Each line is: oval id, oval name, path:line resolved against the repository on 3 December 2026.

uc01 Login Account (Figure 21)
uc01.1 Enter Login Credentials: server/app/Http/Controllers/UserController.php:884
uc01.2 Validate Credentials: server/app/Http/Controllers/UserController.php:918
uc01.3 Sign Up with School Record: server/app/Http/Controllers/UserController.php:860
uc01.4 Look Up School Record: server/app/Http/Controllers/UserController.php:842
uc01.5 Accept Invitation Link: server/app/Http/Controllers/DepartmentHeadInvitationController.php:330
uc01.6 Recover Account: server/app/Http/Controllers/UserController.php:989
uc01.7 Send Reset Link: server/app/Services/PasswordResetService.php:21
uc01.8 Reset Password: server/app/Http/Controllers/UserController.php:1053
uc01.9 Access Role-Based Dashboard: server/app/Http/Controllers/AdminDashboardController.php:24
uc01.10 Load Dashboard Data: server/app/Services/Dashboard/DashboardBriefingService.php:83
uc01.11 Sign Out: server/app/Http/Controllers/UserController.php:1087

uc02 Manage Profile (Figure 22)
uc02.1 Edit Profile Details: server/app/Http/Controllers/UserController.php:1096
uc02.2 Validate Profile Changes: server/app/Http/Controllers/UserController.php:1100
uc02.3 Change Password: server/app/Http/Controllers/UserController.php:1134
uc02.4 Validate Current Password: server/app/Http/Controllers/UserController.php:1139
uc02.5 View My Profiles: server/app/Http/Controllers/AccountProfileController.php:25
uc02.6 Switch Organization Profile: server/app/Http/Controllers/AccountProfileController.php:38

uc03 Register Organization (Figure 23)
uc03.1 Apply to Register Organization: server/app/Http/Controllers/OrganizationApplicationController.php:79
uc03.2 Validate Application Documents: server/app/Http/Controllers/OrganizationApplicationController.php:90
uc03.3 Resubmit Returned Application: server/app/Http/Controllers/OrganizationApplicationController.php:152
uc03.4 Track Application Status: server/app/Http/Controllers/OrganizationApplicationController.php:62
uc03.5 Review Application Documents: server/app/Http/Controllers/OrganizationApplicationReviewController.php:72
uc03.6 Comment on Application: server/app/Http/Controllers/OrganizationApplicationReviewController.php:230
uc03.7 Endorse or Return Application: server/app/Http/Controllers/OrganizationApplicationReviewController.php:209
uc03.8 Approve, Return or Reject Application: server/app/Http/Controllers/OrganizationApplicationReviewController.php:210
uc03.9 Create Organization and Admin Profile: server/app/Http/Controllers/OrganizationApplicationReviewController.php:284
uc03.10 Notify Applicant: server/app/Http/Controllers/OrganizationApplicationReviewController.php:307

uc04 Manage Accounts (Figure 24)
uc04.1 Register Member Account: server/app/Http/Controllers/UserController.php:180
uc04.2 Validate Account Details: server/app/Http/Controllers/UserController.php:185
uc04.3 Import Member Accounts: server/app/Http/Controllers/UserController.php:244
uc04.4 Update or Deactivate Member Account: server/app/Http/Controllers/UserController.php:492
uc04.5 Assign Positions and Permissions: server/app/Http/Controllers/AccountProfileController.php:300
uc04.6 Enroll Fingerprint: server/app/Http/Controllers/FingerprintController.php:33
uc04.7 Store Fingerprint Template: server/app/Http/Controllers/FingerprintController.php:69
uc04.8 Manage Student Registry: server/app/Http/Controllers/StudentRegistryController.php:67
uc04.9 Manage College People: server/app/Http/Controllers/CollegePeopleController.php:28
uc04.10 Grant Right to Apply: server/app/Http/Controllers/ApplicantGrantController.php:42
uc04.11 Manage Colleges: server/app/Http/Controllers/CollegeController.php:38
uc04.12 Archive or Restore Organization: server/app/Http/Controllers/OrganizationLifecycleController.php:119
uc04.13 Send Invitation Link: server/app/Http/Controllers/DepartmentHeadInvitationController.php:76

uc05 Manage Transactions (Figure 25)
uc05.1 Record Transaction: server/app/Http/Controllers/TransactionController.php:270
uc05.2 Attach Receipt: server/app/Http/Controllers/TransactionController.php:274
uc05.3 Review Ledger: server/app/Http/Controllers/TransactionController.php:56
uc05.4 Correct or Archive Transaction: server/app/Http/Controllers/TransactionController.php:353
uc05.5 Record Collection: server/app/Http/Controllers/FinancialAccountabilityController.php:117
uc05.6 Verify Collection: server/app/Http/Controllers/FinancialAccountabilityController.php:139
uc05.7 Issue Invoice: server/app/Http/Controllers/FinancialAccountabilityController.php:408
uc05.8 Record Invoice Payment: server/app/Http/Controllers/FinancialAccountabilityController.php:452
uc05.9 Manage Cash Advance: server/app/Http/Controllers/FinancialAccountabilityController.php:188
uc05.10 View Receipts and Statement: server/app/Http/Controllers/TransactionController.php:501
uc05.11 Download Receipt PDF: server/app/Http/Controllers/TransactionController.php:514
uc05.12 View Fee Usage: server/app/Http/Controllers/StudentFeeUsageController.php:10

uc06 Manage Budgets (Figure 26)
uc06.1 Create Budget: server/app/Http/Controllers/BudgetController.php:82
uc06.2 Preview Budget Allocation: server/app/Http/Controllers/BudgetController.php:68
uc06.3 Submit Budget: server/app/Http/Controllers/BudgetController.php:217
uc06.4 Request Department Head Approval: server/app/Http/Controllers/BudgetController.php:236
uc06.5 Approve or Return Budget: server/app/Http/Controllers/ApprovalRequestController.php:177
uc06.6 Get Budget Advice: server/app/Http/Controllers/BudgetController.php:303
uc06.7 Calculate Safe Spending Limit: server/app/Services/BudgetAdviceRules.php:25
uc06.8 Explain Advice with AI: server/app/Http/Controllers/BudgetController.php:355
uc06.9 Forecast Income and Expenses: server/app/Http/Controllers/FinancialForecastController.php:81
uc06.10 Compute Forecast: server/app/Services/Finance/ForecastModel.php:93
uc06.11 View Forecast Accuracy: server/app/Http/Controllers/FinancialForecastController.php:47

uc07 Manage Financial Reports (Figure 27)
uc07.1 Generate Financial Report: server/app/Http/Controllers/FinancialReportController.php:106
uc07.2 Run Report Checks: server/app/Services/Finance/FinancialReportChecks.php:62
uc07.3 Review Report Checks: server/app/Http/Controllers/FinancialReportController.php:411
uc07.4 Explain Checks with AI: server/app/Http/Controllers/FinancialReportController.php:421
uc07.5 Submit Report: server/app/Http/Controllers/FinancialReportController.php:515
uc07.6 Verify Ledger Unchanged: server/app/Http/Controllers/FinancialReportController.php:552
uc07.7 Approve or Return Report: server/app/Http/Controllers/ApprovalRequestController.php:177
uc07.8 Download Report PDF: server/app/Http/Controllers/FinancialReportController.php:367
uc07.9 Set Report Deadline: server/app/Http/Controllers/FinancialReportDeadlineController.php:23

uc08 Manage Events (Figure 28)
uc08.1 Propose Event: server/app/Http/Controllers/EventController.php:264
uc08.2 Validate Event Details: server/app/Http/Controllers/EventController.php:270
uc08.3 Assign Event Personnel: server/app/Http/Controllers/EventPersonnelController.php:75
uc08.4 Upload SAO Event Files: server/app/Http/Controllers/EventRequirementController.php:183
uc08.5 Review Event and Files: server/app/Services/EventFileReview.php:64
uc08.6 Generate Event Plan: server/app/Http/Controllers/EventController.php:807
uc08.7 Confirm Event Plan: server/app/Http/Controllers/EventController.php:968
uc08.8 Book Venue: server/app/Http/Controllers/VenueBookingController.php:67
uc08.9 Check Venue Availability: server/app/Http/Controllers/VenueController.php:14
uc08.10 Review Venue Booking: server/app/Http/Controllers/VenueBookingController.php:164
uc08.11 Manage Venues: server/app/Http/Controllers/VenueController.php:67

uc09 Record Attendance (Figure 29)
uc09.1 View Activity Calendar: server/app/Http/Controllers/EventController.php:58
uc09.2 Register for Event: server/app/Http/Controllers/EventRegistrationController.php:19
uc09.3 Check Event Capacity: server/app/Http/Controllers/EventRegistrationController.php:53
uc09.4 Cancel Event Registration: server/app/Http/Controllers/EventRegistrationController.php:101
uc09.5 Record Attendance: server/app/Http/Controllers/EventController.php:1440
uc09.6 Check Attendance Eligibility: server/app/Http/Controllers/EventController.php:1304
uc09.7 Check In by Fingerprint: server/app/Http/Controllers/FingerprintController.php:124
uc09.8 Confirm Student Match: server/app/Http/Controllers/FingerprintController.php:176
uc09.9 View Attendance Summary: server/app/Http/Controllers/EventController.php:1358

uc10 Manage Elections (Figure 30)
uc10.1 Create Election: server/app/Http/Controllers/ElectionController.php:550
uc10.2 Validate Election Details: server/app/Http/Controllers/ElectionController.php:559
uc10.3 Submit Election for Approval: server/app/Http/Controllers/ElectionController.php:1003
uc10.4 Approve or Return Election: server/app/Http/Controllers/ApprovalRequestController.php:177
uc10.5 Manage Ballot: server/app/Http/Controllers/ElectionController.php:1402
uc10.6 Suspend or Cancel Election: server/app/Http/Controllers/ElectionGovernanceController.php:30
uc10.7 Screen Candidates and Partylists: server/app/Http/Controllers/ElectionApplicationController.php:406
uc10.8 Monitor Voters and Turnout: server/app/Http/Controllers/ElectionBallotController.php:177
uc10.9 Run Runoff: server/app/Http/Controllers/ElectionResultsController.php:150
uc10.10 Resolve Tie: server/app/Http/Controllers/ElectionResultsController.php:217
uc10.11 Generate Election Report: server/app/Http/Controllers/ElectionReportController.php:61

uc11 Cast Vote (Figure 31)
uc11.1 File Candidacy or Partylist: server/app/Http/Controllers/ElectionApplicationController.php:88
uc11.2 Check Filing Eligibility: server/app/Services/ElectionApplicationService.php:96
uc11.3 Withdraw Candidacy: server/app/Http/Controllers/ElectionApplicationController.php:204
uc11.4 Cast Vote: server/app/Http/Controllers/ElectionBallotController.php:33
uc11.5 Check One Vote per Position: server/app/Http/Controllers/ElectionBallotController.php:64
uc11.6 Issue Vote Receipt: server/app/Http/Controllers/ElectionBallotController.php:77
uc11.7 View Election Results: server/app/Http/Controllers/ElectionResultsController.php:32

uc12 Manage Merchandise Orders (Figure 32)
uc12.1 Place Order: server/app/Http/Controllers/OrderController.php:411
uc12.2 Check Stock: server/app/Http/Controllers/OrderController.php:468
uc12.3 Submit GCash Proof: server/app/Http/Controllers/OrderController.php:536
uc12.4 Cancel Order: server/app/Http/Controllers/OrderController.php:613
uc12.5 Track Order: server/app/Http/Controllers/OrderController.php:63
uc12.6 Verify Payment and Update Order: server/app/Http/Controllers/OrderController.php:679
uc12.7 Claim Order by Token: server/app/Http/Controllers/OrderController.php:880
uc12.8 Verify Token: server/app/Http/Controllers/OrderController.php:944
uc12.9 View Order Analytics and Export: server/app/Http/Controllers/OrderController.php:112
uc12.10 Manage Items and Stock: server/app/Http/Controllers/MerchandiseController.php:67
uc12.11 Set GCash Payment Details: server/app/Http/Controllers/GcashSettingsController.php:40

uc13 Manage Tasks (Figure 33)
uc13.1 Create and Assign Task: server/app/Http/Controllers/TaskController.php:135
uc13.2 Validate Task Details: server/app/Http/Controllers/TaskController.php:142
uc13.3 Notify Assignee: server/app/Http/Controllers/TaskController.php:985
uc13.4 Get Delegation Recommendation: server/app/Http/Controllers/TaskController.php:235
uc13.5 Rank Officers by Weighted Score: server/app/Services/TaskDelegationService.php:71
uc13.6 Explain Ranking: server/app/Services/TaskDelegationService.php:387
uc13.7 Create Tasks from Event Plan: server/app/Http/Controllers/EventController.php:968
uc13.8 Edit Task: server/app/Http/Controllers/TaskController.php:261
uc13.9 Delete Task: server/app/Http/Controllers/TaskController.php:350
uc13.10 Track Task Progress: server/app/Http/Controllers/TaskController.php:46
uc13.11 Update Task Status: server/app/Http/Controllers/TaskController.php:381

uc14 Manage Announcements (Figure 34)
uc14.1 Write Announcement: server/app/Http/Controllers/AnnouncementController.php:391
uc14.2 Edit or Delete Announcement: server/app/Http/Controllers/AnnouncementController.php:500
uc14.3 Generate AI Draft: server/app/Http/Controllers/AnnouncementController.php:50
uc14.4 Check Daily Quota: server/app/Http/Controllers/AnnouncementController.php:45
uc14.5 Submit Announcement for Approval: server/app/Http/Controllers/AnnouncementController.php:468
uc14.6 Approve and Publish Announcement: server/app/Http/Controllers/AnnouncementController.php:667
uc14.7 Publish Announcement: server/app/Http/Controllers/AnnouncementController.php:427
uc14.8 Publish Official Announcement: server/app/Http/Controllers/GlobalAnnouncementController.php:43
uc14.9 Schedule Official Announcement: server/app/Http/Controllers/GlobalAnnouncementController.php:141

uc15 View Announcements and Notifications (Figure 35)
uc15.1 View Announcement Feed: server/app/Http/Controllers/AnnouncementController.php:170
uc15.2 Record Announcement View: server/app/Http/Controllers/AnnouncementController.php:327
uc15.3 React to Announcement: server/app/Http/Controllers/AnnouncementController.php:351
uc15.4 View Notifications: server/app/Http/Controllers/NotificationController.php:13
uc15.5 Mark Notifications as Read: server/app/Http/Controllers/NotificationController.php:67
uc15.6 Set Notification Preferences: server/app/Http/Controllers/NotificationController.php:40
uc15.7 Open Linked Page: client/src/utils/notificationLinks.js:42

uc16 Manage Approval Requests (Figure 36)
uc16.1 Submit Approval Request: server/config/approvals.php:4
uc16.2 Track Approval Request: server/app/Http/Controllers/ApprovalRequestController.php:51
uc16.3 Review Approval Request: server/app/Http/Controllers/ApprovalRequestController.php:177
uc16.4 Require Remarks for Return: server/app/Http/Controllers/ApprovalRequestController.php:213
uc16.5 Draft Review Note with AI: server/app/Http/Controllers/ReviewNoteDraftController.php:25
uc16.6 Mark Reviewed Files: server/app/Http/Controllers/ApprovalRequestController.php:307
uc16.7 View Audit Trail: server/app/Http/Controllers/FinancialAccountabilityController.php:497
uc16.8 Export Audit Log: server/app/Http/Controllers/FinancialAccountabilityController.php:507

uc17 Manage Semester Compliance (Figure 37)
uc17.1 Manage Academic Years and Semesters: server/app/Http/Controllers/AcademicYearController.php:32
uc17.2 Check Semester Dates: server/app/Http/Controllers/AcademicSemesterController.php:70
uc17.3 Add Requirement Type: server/app/Http/Controllers/ComplianceController.php:83
uc17.4 Send Compliance Reminder: server/app/Http/Controllers/ComplianceReminderController.php:19
uc17.5 Upload Compliance Document: server/app/Http/Controllers/ComplianceController.php:506
uc17.6 Draft Semester Narrative with AI: server/app/Http/Controllers/SemesterNarrativeController.php:20
uc17.7 Review Compliance Document: server/app/Http/Controllers/ComplianceController.php:729
uc17.8 View Compliance Status: server/app/Http/Controllers/ComplianceController.php:373
uc17.9 Prepare Officer Handover: server/app/Http/Controllers/OfficerTransitionController.php:152
uc17.10 Acknowledge Handover: server/app/Http/Controllers/OfficerTransitionController.php:200
uc17.11 Draft Handover Note with AI: server/app/Http/Controllers/OfficerTransitionController.php:108

uc18 Manage Clearance (Figure 38)
uc18.1 Open Clearance Period: server/app/Http/Controllers/ClearanceController.php:39
uc18.2 Sync Student Signature Lines: server/app/Http/Controllers/ClearanceController.php:208
uc18.3 Sign Clearance: server/app/Http/Controllers/ClearanceController.php:415
uc18.4 View Own Clearance: server/app/Http/Controllers/ClearanceController.php:350
uc18.5 Review Clearance Signatures: server/app/Http/Controllers/ClearanceController.php:380
uc18.6 Close Clearance Period: server/app/Http/Controllers/ClearanceController.php:168

uc19 File Grievance (Figure 39)
uc19.1 File Grievance: server/app/Http/Controllers/GrievanceController.php:138
uc19.2 Classify Grievance: server/app/Http/Controllers/GrievanceController.php:417
uc19.3 File Anonymously: server/app/Http/Controllers/GrievanceController.php:144
uc19.4 Track Grievance: server/app/Http/Controllers/GrievanceController.php:67
uc19.5 Update Grievance Status: server/app/Http/Controllers/GrievanceController.php:242
uc19.6 Reclassify Grievance: server/app/Http/Controllers/GrievanceController.php:306
uc19.7 Withdraw Grievance: server/app/Http/Controllers/GrievanceController.php:341

uc20 Use AI Assistant (Figure 40)
uc20.1 Ask AI Assistant: server/app/Http/Controllers/AskAiController.php:57
uc20.2 Accept Data Privacy Notice: server/app/Http/Controllers/PrivacyConsentController.php:16
uc20.3 Generate Text with Claude or Groq: server/app/Services/GroqResponsesService.php:102
uc20.4 Attach File to Question: server/app/Services/Ai/AskAiAttachments.php:31
uc20.5 Propose Action: server/app/Services/Ai/AskAiActions.php:648
uc20.6 Confirm Proposed Action: server/app/Http/Controllers/AskAiActionController.php:24
uc20.7 Cancel Proposed Action: server/app/Http/Controllers/AskAiActionController.php:67
uc20.8 View Conversation History: server/app/Http/Controllers/AskAiController.php:155
uc20.9 Record Output Outcome: server/app/Http/Controllers/AiOutputOutcomeController.php:17

Other inputs: docs/revisions/PROFICIENCY-REFERENCE.md sections 6, 7 and 12 and the reference's use case pages (Figures 20, 21, 23, 27, 30, 33, 34, 35, 36 rendered and read); docs/revisions/T-003-use-cases/descriptions.md and the nine L2-*.puml files for the old ovals; D:/Claude/scratch/hiusa-t027/sources-all.md for the old step to oval provenance; config/approvals.php for who approves which request type.
-->
