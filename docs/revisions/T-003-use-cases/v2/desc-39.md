| Field | Description |
|---|---|
| Use Case Name | File Grievance |
| Purpose | To allow a Student to file a confidential grievance, and the Organization Admin and SAO to update its status. |
| Triggering Actor | Student, Organization Admin, SAO |
| Brief Description | The Student files a grievance, optionally without a name, and the system classifies it. The Organization Admin and SAO update its status, and the SAO corrects its classification. The Student tracks or withdraws it. |
| Precondition | The user is logged into the system with an active account. |
| Post-condition | The grievance is stored with its classification and status, and the Student is notified of each update. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the title and description, chooses the organization or the SAO, and may file without a name. | 1.1. Validates the details and that the Student belongs to the organization.<br>1.2. Assigns a category and an urgency, using an AI classification or keyword rules.<br>1.3. If filed without a name, hides the name from the Organization Admin.<br>1.4. Stores the grievance as submitted and notifies the SAO and the organization. |
| 2. The Student, Organization Admin or SAO opens the list of grievances and selects one. | 2.1. Displays the grievances in scope with their status, urgency and category. |
| 3. (For Organization Admin or SAO) The user moves the grievance to under review, resolved or dismissed, and enters remarks. | 3.1. Requires remarks for resolved or dismissed, and allows only valid moves.<br>3.2. Stores the status and notifies the Student. |
| 4. (For SAO) Corrects the category or the urgency of the grievance. | 4.1. Stores the corrected values and keeps the first classification. |
| 5. The Student withdraws a grievance that was not reviewed. | 5.1. Deletes the grievance, or displays an error message if it is no longer submitted. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/GrievanceController.php:138-162 (title, description, addressed_to organization or sao, "Choose an organization you belong to."). 1.2 GrievanceController.php:163-168 (aiService grievanceClassification, php-fallback localClassification), :417-447 (keyword rules for urgency and category). 1.3 GrievanceController.php:144 (is_anonymous), :391-394 (redact hides submitted_by and submitter from an ADMIN), :223 (notification text for an anonymous filer). 1.4 GrievanceController.php:170-182 (stored with status submitted), :203-229 (notifies the SAO and the organization administrators). Route role STUDENT: server/routes/api.php:482.
Step 2: 2.1 server/app/Http/Controllers/GrievanceController.php:67-107 (index: Student own, Admin own organization, SAO all; status, urgency, category filters), :109-119 (show).
Step 3: 3.1 server/app/Http/Controllers/GrievanceController.php:234-262 (allowed status moves, remarks required_if resolved or dismissed), :380-389 (canTransition: SAO, or the Admin of the addressed organization). 3.2 GrievanceController.php:266-299 (status stored, audit row, notification "Your grievance was updated"). Route roles SUPER_ADMIN and ADMIN: server/routes/api.php:483.
Step 4: 4.1 server/app/Http/Controllers/GrievanceController.php:306-336 (updateClassification keeps machine_urgency and machine_category, audit grievance_classification_corrected), route role SUPER_ADMIN: server/routes/api.php:484.
Step 5: 5.1 server/app/Http/Controllers/GrievanceController.php:341-362 (a Student may delete only a submitted grievance, notifications deleted, "Only grievances that have not been reviewed can be deleted.").
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 28 (step 9 of that table).
Oval mapping (oval -> user step . system sub-step):
Oval: File Grievance -> step 1.4
Oval: Classify Grievance -> step 1.2
Oval: File Anonymously -> step 1.3
Oval: Track Grievance -> step 2.1
Oval: Update Grievance Status -> step 3.2
Oval: Reclassify Grievance -> step 4.1
Oval: Withdraw Grievance -> step 5.1
-->
