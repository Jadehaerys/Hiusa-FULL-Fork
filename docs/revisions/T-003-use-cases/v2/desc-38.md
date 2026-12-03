| Field | Description |
|---|---|
| Use Case Name | Manage Clearance |
| Purpose | To enable the SAO to open and close clearance periods, signatories to sign the clearance of students, and Students to follow their own clearance. |
| Triggering Actor | Student, Organization Admin, Department Head, SAO |
| Brief Description | The SAO opens a clearance period with its required signatories, and the system adds a signature line for each active student. The Organization Admin, Department Head and SAO review the lines that wait for their role and clear, hold or reopen them. The Student views the status of their own clearance, and the SAO closes the period when the clearance ends. |
| Precondition | The user is logged into the system with the role required for the action. |
| Post-condition | The clearance period and the signature lines are stored with their status, the students are notified of each change, and the status of the clearance is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For SAO) The SAO opens a clearance period by entering the academic year, the title, the required signatories and the deadline. (Open Clearance Period) | 1.1. Validates the details and stores the period.<br>1.2. Adds a pending signature line for each required signatory of every active student, and adds the lines of students who join later when the period is synced. (Sync Student Signature Lines)<br>1.3. Notifies the students that the clearance is open. |
| 2. The Organization Admin, Department Head or SAO opens the signature lines that wait for their role, and filters them by period or status or searches for a student. (Review Clearance Signatures) | 2.1. Displays the lines of the role: the organization lines of the organization for the Organization Admin, the department head lines of the college for the Department Head and the SAO lines for the SAO, without those of an archived year. |
| 3. The Organization Admin, Department Head or SAO clears the line of a student, holds it with a reason, or reopens a cleared line with a reason. (Sign Clearance) | 3.1. Requires a reason to hold or reopen a line, and refuses a line that already has that status or belongs to an archived year.<br>3.2. Stores the status with the signatory and the time, and notifies the student that the clearance was updated or is complete. |
| 4. The Student opens the clearance page to see the status of each required signature. (View Own Clearance) | 4.1. Displays each clearance period of the student with the status and remarks of every signature, and whether the clearance is complete. |
| 5. (For SAO) The SAO closes the clearance period. (Close Clearance Period) | 5.1. Sets the deadline of the period to the current moment, which closes it, and refuses a period that is already closed or belongs to an archived year. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the clearance steps of old L2-8 (D:/Claude/scratch/hiusa-t027/L2-8.detailed.md, old steps 17 and 18). Detail dropped as developer level: archived year rules beyond the mention, role removal history rule, audit rows, the update route for a period.
Precondition and roles: server/routes/api.php:487-500 (period routes SUPER_ADMIN only for open, update, close and sync; student clearance route STUDENT only; signature routes SUPER_ADMIN, ADMIN, SBO_OFFICER, DEPARTMENT_HEAD).
Step 1: server/app/Http/Controllers/ClearanceController.php:39-65 (academic year, title, description, required roles from organization, department_head and sao, deadline; period stored), :67-69 and :525-540 (insertMissingRows adds a pending line per student and required role), :84 (students notified that the clearance opened).
Step 1 oval Sync Student Signature Lines: server/app/Http/Controllers/ClearanceController.php:206-243 (gives every active student who joined after the period opened the same lines; students already in the period are skipped; a closed period refuses it at :241-243; students notified at :223), :513-520 (active student memberships).
Step 2: server/app/Http/Controllers/ClearanceController.php:380-413 (signaturesIndex: SUPER_ADMIN sees the sao lines, DEPARTMENT_HEAD the department_head lines of the scoped organizations, others the organization lines of their own organization; filters period, status and student search at :383-385 and :398-406; archived years left out at :401).
Step 3: server/app/Http/Controllers/ClearanceController.php:415-428 (who may sign at :417-419 and :582-596; archived year refused; status pending, cleared or held with a reason required for held and for reopening), :430-447 (conflicts for an unchanged, already cleared or not cleared line; status, signer and time stored), :476-494 (student notified: "Your clearance was updated" or "Your clearance is complete").
Step 4: server/app/Http/Controllers/ClearanceController.php:350-378 (mine: periods of the student with every signature's status and remarks and is_complete), server/routes/api.php:498.
Step 5: server/app/Http/Controllers/ClearanceController.php:166-203 (a period has no status column; closing moves its deadline to now; an already closed period answers "This clearance period is already closed."; an archived year refuses at :170-172).
-->
