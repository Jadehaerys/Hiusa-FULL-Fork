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
