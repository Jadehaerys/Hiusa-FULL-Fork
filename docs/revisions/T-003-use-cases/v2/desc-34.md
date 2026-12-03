| Field | Description |
|---|---|
| Use Case Name | Manage Announcements |
| Purpose | To enable authorized users to write, approve and publish announcements to their audience. |
| Triggering Actor | SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | The SBO Officer, Organization Admin and Department Head write, edit and delete announcements, with an AI-generated draft as an option. The Organization Admin and Department Head publish an announcement, while the SBO Officer submits it for approval and an Organization Admin approves and publishes it. The SAO publishes official announcements to selected recipients, now or on a schedule. |
| Precondition | The user is logged into the system with access to announcements for the user's role. |
| Post-condition | Announcements are saved, approved, published or scheduled, and the audience is notified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The SBO Officer, Organization Admin or Department Head opens the announcements page and writes an announcement by entering its title, text, audience and category. (Write Announcement)<br>(For Department Head) Chooses one organization of the college or all of them. | 1.1. Displays the announcement form and, for the Department Head, lists the active organizations of the college.<br>1.2. Validates the details and displays a message if they are invalid. |
| 2. (Optional) The user requests a draft using the title, audience and instructions already entered. (Generate AI Draft) | 2.1. Refuses the request when the user has used the daily draft allowance. (Check Daily Quota)<br>2.2. Prepares and displays a draft for review, using a template when the AI service gives no usable text. |
| 3. The user edits or deletes an announcement. (Edit or Delete Announcement) | 3.1. Validates and saves the changes, returning an edited officer announcement to pending.<br>3.2. On deletion, removes the announcement with its approval request and image. |
| 4. (For Organization Admin and Department Head) Publishes the announcement. (Publish Announcement)<br>(For SBO Officer) Submits the announcement for approval. (Submit Announcement for Approval) | 4.1. Publishes the announcement and notifies each active member of the audience.<br>4.2. For the SBO Officer, marks the announcement as pending and records an approval request, and publishes nothing yet. |
| 5. The Organization Admin approves and publishes a pending announcement. (Approve and Publish Announcement) | 5.1. Refuses the approval if the user submitted the announcement.<br>5.2. Approves and publishes it, and notifies the officer and the audience. |
| 6. The SAO writes an official announcement, selects the recipients and chooses to publish it now (Publish Official Announcement) or on a scheduled date. (Schedule Official Announcement) | 6.1. Validates the details, refuses a selected audience with none chosen and builds the recipient list.<br>6.2. Publishes the announcement and notifies each recipient, or holds it until the scheduled time and then notifies them. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 27 and D:/Claude/scratch/hiusa-t027/L2-7.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/AnnouncementController.php:391 (store), :397-410 (title, body, audience, category rules), :399 and :414-423 (the Department Head names one organization of the college or all), :393-395 (the SAO publishes only through global announcements).
Step 2: app/Http/Controllers/AnnouncementController.php:50 (generateDraft), :45 and :80-82, :104-109 (daily allowance, "You have used all announcement drafts available today"), :137-140 (template draft), :160-167 (draft returned for review); :876-886 (quota counted per user).
Step 3: app/Http/Controllers/AnnouncementController.php:500 (update), :514-524 (validation), :555-580 (an edited officer announcement returns to pending), :598-624 (destroy: approval request and record deleted, then the stored image).
Step 4: app/Http/Controllers/AnnouncementController.php:426-427 (Organization Admin and Department Head publish directly), :458 and :467-475 (an officer's announcement is pending and an approval request is created, required_role from config/approvals.php), :477-481 and :770-804 (notifications to the active members of the audience, author excluded), :643-645 (an officer cannot publish).
Step 5: app/Http/Controllers/AnnouncementController.php:667 ("You cannot approve your own announcement request." 403), :649-668 (pending request found), :672-690 (request approved, announcement published, requester notified through :929-943), :703 (audience notified).
Step 6: app/Http/Controllers/GlobalAnnouncementController.php:43 (store), :48-67 (publish now), :153-184 (validatedPayload: refusal when a selected scope has no organization or department), :186-203 (recipient list), :141 (publishScheduled), :205-213 (notification per recipient).
-->
