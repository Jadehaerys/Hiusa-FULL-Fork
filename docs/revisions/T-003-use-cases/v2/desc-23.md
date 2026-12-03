| Field | Description |
|---|---|
| Use Case Name | Register Organization |
| Purpose | To enable Students to apply to register a student organization and Department Heads and the SAO to review it. |
| Triggering Actor | Student, Department Head, SAO |
| Brief Description | The Student applies with the organization details and documents, tracks the application and resubmits it if it is returned. The Department Head endorses the application to the SAO or returns it, and the SAO approves, returns or rejects it. An approval creates the organization. |
| Precondition | The user is logged into the system and the Student has been allowed to apply. |
| Post-condition | The decision is stored and the Student is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the organization's name, acronym, description and position title, attaches each required document and submits. | 1.1. Displays the form with the required documents.<br>1.2. Validates the details and documents, and refuses a name or acronym already in use.<br>1.3. Stores the application as waiting for the Department Head and notifies the Department Heads. |
| 2. The Student opens the application to follow its progress. | 2.1. Displays the status with the remarks of the reviewers. |
| 3. The Department Head or the SAO opens a waiting application, marks each requirement as OK, missing or needs changes and, optionally, writes a note. | 3.1. Displays the application, its documents and its history.<br>3.2. Saves a note without changing the status. |
| 4. (For Department Head) The Department Head endorses the application or returns it with remarks.<br>(For SAO) The SAO approves, returns or rejects it. | 4.1. Requires every requirement OK for an endorsement or approval, and a remark for a return or rejection.<br>4.2. Sets the application as waiting for the SAO, returned, approved or rejected.<br>4.3. If approved, creates the organization and an Organization Admin profile for the Student.<br>4.4. Stores the decision and notifies the Student. |
| 5. (For returned application) The Student corrects the application and resubmits it. | 5.1. Validates the changes, clears the earlier decision and returns the application to the Department Head. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Detail dropped as developer level: file types and sizes, field length limits, locking, audit rows, review file attachments.
Precondition: server/app/Http/Controllers/OrganizationApplicationController.php:82 (an open grant from the Department Head is required), :86-89 (no requirement types for the semester refuses the application).
Step 1: 1.1 server/app/Http/Controllers/OrganizationApplicationController.php:62-76 (form data: can_apply, requirements of the active semester). 1.2 :79-99 (validation of name, acronym, description, position title and one file per requirement; unique name and acronym). 1.3 :114-126 (status pending_dean, round 1), :139 and :277-285 (Department Heads of the college notified, title "Organization application awaiting your review").
Step 2: 2.1 server/app/Http/Controllers/OrganizationApplicationController.php:62-76 (applications of the Student with status), :144-150 (detail); server/app/Services/OrganizationApplicationPresenter.php:24 (status, round, remarks) and :38-60 (requirement marks with notes by round and stage).
Step 3: 3.1 server/app/Http/Controllers/OrganizationApplicationReviewController.php:72-77 (detail with history), :256-272 (history of comments and decisions from the audit log), :164-171 (requirement status values), server/app/Models/OrganizationApplicationRequirementReview.php:9 (ok, missing, needs_changes), :197-206 (marks stored per requirement, round and stage). 3.2 OrganizationApplicationReviewController.php:229-243 (a note that never touches the status, the requirement marks or the applicant's notifications).
Step 4: 4.1 server/app/Http/Controllers/OrganizationApplicationReviewController.php:165-166 (Department Head actions endorse or return, SAO actions approve, return, reject), :184-195 (every requirement OK, remark or marked requirement to return, remark for reject). 4.2 :208-212 (status pending_sao, returned, approved, rejected). 4.3 :210 and :275-305 (approve creates the organization, the ADMIN position and the Organization Admin profile of the applicant, copies the documents). 4.4 :307-327 (notification to the Student: "Your application is with the SAO", "Your application was returned", approval and rejection texts; SAO notified on endorse at :310-313).
Step 5: 5.1 server/app/Http/Controllers/OrganizationApplicationController.php:152-169 (only a returned application; same details; replacement files only where changed), :183-208 (replaced and obsolete documents), :210-218 (status back to pending_dean, round plus one, earlier decision fields cleared), :228 and :277-285 (title "Resubmitted organization application awaiting your review").
Oval mapping (oval -> step):
Apply to Register Organization -> step 1.1
Validate Application Documents -> step 1.2
Track Application Status -> step 2.1
Review Application Documents -> step 3.1
Comment on Application -> step 3.2
Endorse or Return Application -> step 4.2
Approve, Return or Reject Application -> step 4.2
Create Organization and Admin Profile -> step 4.3
Notify Applicant -> step 4.4
Resubmit Returned Application -> step 5.1
-->
