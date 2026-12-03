| Field | Description |
|---|---|
| Use Case Name | Manage Semester Compliance |
| Purpose | To enable the SAO, Department Heads and organizations to manage the semester calendar, compliance documents and officer handover. |
| Triggering Actor | Organization Admin, Department Head, SAO |
| Brief Description | The SAO manages semesters and reviews documents. The Organization Admin uploads documents and prepares the officer handover. The Department Head and SAO view the status. |
| Precondition | The user is logged into the system with access to semester compliance. |
| Post-condition | The calendar, documents, decisions and handover items are stored and the status is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For SAO) Creates an academic year with its semesters, activates one and adds a requirement type. | 1.1. Checks that the dates do not overlap and saves them.<br>1.2. On activation, refuses a semester that has not started or has an election open.<br>1.3. Saves the requirement type and notifies the organization administrators. |
| 2. (For Organization Admin) Uploads the requirement document, optionally with an AI-drafted narrative. | 2.1. Drafts the narrative for editing, or from a template.<br>2.2. Checks the file and the open semester, stores it as submitted and notifies the SAO. |
| 3. The user opens Manage Semester Compliance.<br>(For Department Head and SAO) Sends a reminder.<br>(For SAO) Approves or returns a document. | 3.1. Displays each requirement type with its deadline and status.<br>3.2. Refuses a reminder for an approved requirement, otherwise publishes it as an announcement.<br>3.3. Requires remarks for a return and notifies the administrators. |
| 4. (For Organization Admin) Prepares a handover item, optionally with an AI-drafted note. | 4.1. Drafts the note from the figures of the term, or from a template.<br>4.2. Saves the item as prepared and notifies the incoming officers. |
| 5. (For incoming Organization Admin) Acknowledges a prepared item. | 5.1. Accepts an incoming officer whose term has started, once for each item, and notifies the preparer. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 28 and D:/Claude/scratch/hiusa-t027/L2-8.detailed.md (which holds the code provenance for each step).
Step 1: 1.1 app/Http/Controllers/AcademicYearController.php:32 (store), :278 (assertNoOverlap); app/Http/Controllers/AcademicSemesterController.php:41-68 (store), :70 (updateDates), :296-306 (validateDates: inside the year, no overlap); routes/api.php:221-233. 1.2 AcademicSemesterController.php:106-147 (activate: :119-121 not before the start, :122-125 upcoming or open election of the current semester, :131-133 snapshot and completion of the active semester, :137-139 year made current). 1.3 app/Http/Controllers/ComplianceController.php:83 (storeRequirementType), :97-100 (active semester), :104 (deadline inside the semester), :129-141 (administrators of every student organization notified), :259-280 (template upload and link); routes/api.php:442-449 (SAO only).
Step 2: 2.1 app/Http/Controllers/SemesterNarrativeController.php:20 (draft for the Admin's own organization), :27 (refused for an upcoming semester); app/Services/Ai/SemesterNarrativeDrafter.php:30-49 (Claude or Groq, template fallback). 2.2 app/Http/Controllers/ComplianceController.php:506 (storeSubmission), :508-513 (file rules), :514 (closed semester refused), :538-547 and :567-569 (earlier unapproved file replaced), :610-621 (SAO notified); routes/api.php:450 and :454 (role ADMIN).
Step 3: 3.1 app/Http/Controllers/ComplianceController.php:373 (status), :382-393 (own organization for the Admin, scoped organizations for the Department Head and SAO), :409-410 and :436-443 (requirement status). 3.2 app/Http/Controllers/ComplianceReminderController.php:19 (store), :22-23 (roles and college scope), :32 ("This requirement has already been approved."), :53-67 (announcement), :75-82 (notifications); routes/api.php:451-452. 3.3 ComplianceController.php:729 (reviewSubmission), :733 (remarks required for returned), :766-771 (decision saved), :804-817 (administrators notified); routes/api.php:457 (SUPER_ADMIN, the SAO).
Step 4: 4.1 app/Http/Controllers/OfficerTransitionController.php:108 (draftNote); app/Services/Ai/HandoverNoteDrafter.php:38-55 (template fallback). 4.2 OfficerTransitionController.php:152 (prepare), :158 ("This item was acknowledged and is now read only."), :167 and :174 (status prepared), :193-195 (incoming officers notified); routes/elections/transition.php:11 and :16.
Step 5: 5.1 app/Http/Controllers/OfficerTransitionController.php:200 (acknowledge), :205 (only an incoming officer whose term has started), :206 ("Only a prepared item can be acknowledged, and only once."), :209-216 (acknowledged, preparer notified).
Oval mapping (oval -> user step . system sub-step):
Oval: Manage Academic Years and Semesters -> step 1.2
Oval: Check Semester Dates -> step 1.1
Oval: Add Requirement Type -> step 1.3
Oval: Send Compliance Reminder -> step 3.2
Oval: Upload Compliance Document -> step 2.2
Oval: Draft Semester Narrative with AI -> step 2.1
Oval: Review Compliance Document -> step 3.3
Oval: View Compliance Status -> step 3.1
Oval: Prepare Officer Handover -> step 4.2
Oval: Acknowledge Handover -> step 5.1
Oval: Draft Handover Note with AI -> step 4.1
-->
