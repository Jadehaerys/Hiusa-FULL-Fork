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
