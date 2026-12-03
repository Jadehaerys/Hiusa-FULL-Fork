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
