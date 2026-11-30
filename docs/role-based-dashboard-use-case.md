# View Role-Based Dashboard

**Users:** Super Admin, Admin, SBO Officer, Department Head, Student

**View Role-Based Dashboard**
├── <<include>> Identify User Role
├── <<include>> Load Authorized Modules
├── <<include>> Load Role-Based Summary
├── <<include>> Display Dashboard
└── <<extend>> Open Selected Module

## Implementation Coverage

- **Identify User Role:** `DashboardIndexRedirect` and `ProtectedRoute` read the stored authenticated user role.
- **Load Authorized Modules:** `Sidebar` filters the module list by role and only renders links allowed for that role.
- **Load Role-Based Summary:** Super Admin, Admin, SBO Officer, Department Head, and Student each have their own dashboard page with role-specific summary data. SAO sees registered, active, and inactive organization totals and its review inbox. Organization indicators and repeated report/notification summaries are omitted; dedicated pages remain reachable through links.
- **Department Head onboarding:** the college dashboard directs Department Heads to review verified organization applications from their college and endorse or reject them. Applicants start registration on the public home page; Department Heads do not register organizations for them.
- **Department Head profiles:** one college Department Head profile gives college-wide oversight, including organizations approved later. Approval and Head assignment do not create a Department Head profile for each organization. Existing redundant profiles are removed by `php artisan hiusa:consolidate-department-head-profiles`; a separate membership with another organization role remains available if the person was explicitly added to that organization.
- **Admin Operational Summary:** `GET /admin/dashboard` returns the organization-scoped ledger balance for the selected semester, approved-budget allocated, spent and remaining amounts, next month's generated forecast (risk and safe spending limit, or null), orders whose payment awaits verification, open and overdue task counts, and the next five approved or ongoing events. "Your submissions" is read from `GET /approval-requests?scope=submitted`. `GET /officer/dashboard` returns an officer's own open and due-soon tasks, the upcoming events they are named on or hold a task for, and, only for a finance-enabled position, the balance and payments to verify; a block outside the officer's ticked areas is null. The shared dashboard header carries the page title, welcome text, cart, notifications, and profile controls.
- **Display Dashboard:** `DashboardLayout` renders the dashboard shell and the role page through React Router's outlet.
- **Open Selected Module:** module routes are guarded with matching `allowedRoles`. SAO receives only its dedicated organizations, administrators, official announcements, notifications, profile, and financial-approval routes—not ordinary SBO operational modules.
