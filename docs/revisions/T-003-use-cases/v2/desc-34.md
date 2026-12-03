| Field | Description |
|---|---|
| Use Case Name | Manage Announcements |
| Purpose | To enable authorized users to write, approve and publish announcements to their audience. |
| Triggering Actor | SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The SBO Officer, Organization Admin and Department Head write announcements, with an AI draft as an option, and publish or submit them for approval. The SAO publishes official announcements. |
| Precondition | The user is logged into the system with access to announcements. |
| Post-condition | Announcements are saved, published or scheduled, and the audience is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The SBO Officer, Organization Admin or Department Head writes an announcement with its title, text, audience and category, and may request an AI draft. | 1.1. Displays the announcement form.<br>1.2. If the details are invalid, displays a message.<br>1.3. If the daily draft allowance is used, refuses the draft request.<br>1.4. Otherwise displays a draft for review. |
| 2. The user edits or deletes an announcement. | 2.1. Validates and saves the changes.<br>2.2. On deletion, removes the announcement with its approval request. |
| 3. (For Organization Admin and Department Head) The user publishes the announcement.<br>(For SBO Officer) The user submits it for approval. | 3.1. Publishes the announcement and notifies the audience.<br>3.2. For the SBO Officer, marks the announcement as pending and records an approval request. |
| 4. The Organization Admin approves and publishes a pending announcement. | 4.1. If the user submitted the announcement, displays an error message.<br>4.2. Otherwise publishes it and notifies the officer and the audience. |
| 5. The SAO writes an official announcement, selects the recipients and publishes it now or on a scheduled date. | 5.1. Validates the details and builds the recipient list.<br>5.2. If published now, notifies each recipient.<br>5.3. If scheduled, holds it until the scheduled time, then notifies them. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 27 and D:/Claude/scratch/hiusa-t027/L2-7.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/AnnouncementController.php:391 (store), :397-410 (title, body, audience, category rules), :399 and :414-423 (the Department Head names one organization of the college or all), :393-395 (the SAO publishes only through global announcements).
Step 1: app/Http/Controllers/AnnouncementController.php:50 (generateDraft), :45 and :80-82, :104-109 (daily allowance, "You have used all announcement drafts available today"), :137-140 (template draft), :160-167 (draft returned for review); :876-886 (quota counted per user).
Step 2: app/Http/Controllers/AnnouncementController.php:500 (update), :514-524 (validation), :555-580 (an edited officer announcement returns to pending), :598-624 (destroy: approval request and record deleted, then the stored image).
Step 3: app/Http/Controllers/AnnouncementController.php:426-427 (Organization Admin and Department Head publish directly), :458 and :467-475 (an officer's announcement is pending and an approval request is created, required_role from config/approvals.php), :477-481 and :770-804 (notifications to the active members of the audience, author excluded), :643-645 (an officer cannot publish).
Step 4: app/Http/Controllers/AnnouncementController.php:667 ("You cannot approve your own announcement request." 403), :649-668 (pending request found), :672-690 (request approved, announcement published, requester notified through :929-943), :703 (audience notified).
Step 5: app/Http/Controllers/GlobalAnnouncementController.php:43 (store), :48-67 (publish now), :153-184 (validatedPayload: refusal when a selected scope has no organization or department), :186-203 (recipient list), :141 (publishScheduled), :205-213 (notification per recipient).
Oval mapping (oval -> user step . system sub-step):
Oval: Write Announcement -> step 1.1
Oval: Generate AI Draft -> step 1.4
Oval: Check Daily Quota -> step 1.3
Oval: Edit or Delete Announcement -> step 2.1
Oval: Publish Announcement -> step 3.1
Oval: Submit Announcement for Approval -> step 3.2
Oval: Approve and Publish Announcement -> step 4.2
Oval: Publish Official Announcement -> step 5.2
Oval: Schedule Official Announcement -> step 5.3
-->
