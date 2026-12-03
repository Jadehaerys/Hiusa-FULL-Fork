| Field | Description |
|---|---|
| Use Case Name | File Grievance |
| Purpose | To allow a Student to file a confidential grievance, and the Organization Admin and the SAO to follow it and update its status. |
| Triggering Actor | Student, Organization Admin, SAO |
| Brief Description | The Student files a grievance addressed to an organization the Student belongs to or to the SAO, optionally without a name, and the system classifies its category and urgency. The Organization Admin and the SAO follow the grievance and update its status, and the SAO may correct its classification. The Student tracks the grievance and may withdraw it before it is reviewed. |
| Precondition | The user is logged into the system with an active account. |
| Post-condition | The grievance is stored with its classification and its status is updated, and the Student is notified of each update. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student enters the title and the description of the grievance and chooses the organization or the SAO to address it to. (File Grievance) | 1.1. Validates the title, the description and that the organization is one the Student belongs to.<br>1.2. Assigns a category and an urgency level, using an AI classification or keyword rules if the service does not answer (Classify Grievance).<br>1.3. Stores the grievance as submitted and notifies the SAO and the addressed organization. |
| 2. (Optional) The Student chooses to file the grievance without a name. (File Anonymously) | 2.1. Marks the grievance as anonymous and hides the name of the Student from the Organization Admin. |
| 3. The Student, Organization Admin or SAO opens the list of grievances and selects one. (Track Grievance) | 3.1. Displays the grievances of the Student, of the organization or all of them for the SAO, with their status, urgency and category. |
| 4. (For Organization Admin or SAO) The user moves the grievance to under review, resolved or dismissed, and enters remarks. (Update Grievance Status) | 4.1. Requires remarks for resolved or dismissed, and allows only the moves that follow the current status.<br>4.2. Stores the status, records it in the audit log and notifies the Student. |
| 5. (For SAO) The SAO corrects the category or the urgency of the grievance. (Reclassify Grievance) | 5.1. Stores the corrected values, keeps the first classification and records the correction in the audit log. |
| 6. The Student withdraws a grievance that was not reviewed. (Withdraw Grievance) | 6.1. Deletes the grievance and its notifications, or refuses if it is no longer submitted. |

<!-- SOURCES
Step 1: 1.1 server/app/Http/Controllers/GrievanceController.php:138-162 (title, description, addressed_to organization or sao, "Choose an organization you belong to."). 1.2 GrievanceController.php:163-168 (aiService grievanceClassification, php-fallback localClassification), :417-447 (keyword rules for urgency and category). 1.3 GrievanceController.php:170-182 (stored with status submitted), :203-229 (notifies the SAO and the organization administrators). Route role STUDENT: server/routes/api.php:482.
Step 2: 2.1 server/app/Http/Controllers/GrievanceController.php:144 (is_anonymous), :391-394 (redact hides submitted_by and submitter from an ADMIN), :223 (notification text for an anonymous filer).
Step 3: 3.1 server/app/Http/Controllers/GrievanceController.php:67-107 (index: Student own, Admin own organization, SAO all; status, urgency, category filters), :109-119 (show).
Step 4: 4.1 server/app/Http/Controllers/GrievanceController.php:234-262 (allowed status moves, remarks required_if resolved or dismissed), :380-389 (canTransition: SAO, or the Admin of the addressed organization). 4.2 GrievanceController.php:266-299 (status stored, audit row, notification "Your grievance was updated"). Route roles SUPER_ADMIN and ADMIN: server/routes/api.php:483.
Step 5: 5.1 server/app/Http/Controllers/GrievanceController.php:306-336 (updateClassification keeps machine_urgency and machine_category, audit grievance_classification_corrected), route role SUPER_ADMIN: server/routes/api.php:484.
Step 6: 6.1 server/app/Http/Controllers/GrievanceController.php:341-362 (a Student may delete only a submitted grievance, notifications deleted, "Only grievances that have not been reviewed can be deleted.").
Wording reused from docs/revisions/T-003-use-cases/descriptions.md Figure 28 (step 9 of that table).
-->
