| Field | Description |
|---|---|
| Use Case Name | View Announcements and Notifications |
| Purpose | To enable users to read the announcements meant for them and to read and manage their notifications. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users open the announcement feed to read the published announcements for their role and may react to them. All users open their notifications, mark them as read, mute types and open the page a notification refers to. |
| Precondition | The user is logged into the system. |
| Post-condition | The announcements and notifications are displayed for the role, and the views, reactions, read status and preferences are saved. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Student, SBO Officer, Organization Admin, Department Head) The user opens the announcement feed and may react to an announcement. | 1.1. Loads the published announcements for the role of the user, newest first, without those scheduled or expired.<br>1.2. Records one view of each announcement the user reads.<br>1.3. Stores or removes the reaction and returns the updated count. |
| 2. The user opens the notifications. | 2.1. Displays the notifications, newest first, with the unread count and without the muted types. |
| 3. (Optional) The user marks one or all notifications as read, or chooses the types to mute. | 3.1. Updates the read status of the selected notifications.<br>3.2. Saves the preferences, so that the muted types are no longer displayed. |
| 4. (Optional) The user selects a notification to open the page it refers to. | 4.1. Opens the page the notification refers to for the role of the user, or opens nothing if the role has no page for it. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-7 (D:/Claude/scratch/hiusa-t027/L2-7.detailed.md, old steps 13 to 19). Detail dropped as developer level: filter names, paging, scheduling and expiry rules beyond the mention, audit rows.
Precondition and actors: server/routes/api.php:162 and :169-171 (the announcement feed routes allow ADMIN, SBO_OFFICER, STUDENT and DEPARTMENT_HEAD; the SAO has no feed route and publishes through the global announcement routes at :252-256), :434-436 (notification routes allow all five roles including SUPER_ADMIN, the SAO). This is why step 1 is limited to four roles although the figure draws the grouped actor All Users.
Step 1: server/app/Http/Controllers/AnnouncementController.php:170-186 (search, category, sort), :188-202 (announcements of the organizations the user reads, plus SAO announcements sent to the user), :251-256 (published and approved only, scheduled and expired ones left out), :258-263 (target role all or the user's role), :265-270 (newest first by default), :282-303 (page returned with the reaction count at :194-195).
Step 1 oval Record Announcement View: server/app/Http/Controllers/AnnouncementController.php:327-349 (one view per user and announcement, views_count incremented, a repeat answers "View already recorded.").
Step 1: server/app/Http/Controllers/AnnouncementController.php:351-361 (reaction stored once per user, count returned), :363-372 (reaction removed).
Step 2: server/app/Http/Controllers/NotificationController.php:13-33 (muted types excluded, unread count, newest first by sent_at).
Step 3: server/app/Http/Controllers/NotificationController.php:49-65 (one notification marked read), :67-78 (all unread notifications marked read).
Step 3: server/app/Http/Controllers/NotificationController.php:35-47 (preferences: the muted types saved from the mutable types), server/app/Models/Notification.php:19 (mutable types announcement, event, election, merchandise).
Step 4: client/src/utils/notificationLinks.js:42-45 (reference type normalized), :172-181 (getEntityDestination returns null when the role has no page for the entity or the type is unknown). The Open Linked Page behaviour lives in the web client, the only non-server source in this file.
Oval mapping (oval -> user step . system sub-step):
Oval: View Announcement Feed -> step 1.1
Oval: Record Announcement View -> step 1.2
Oval: React to Announcement -> step 1.3
Oval: View Notifications -> step 2.1
Oval: Mark Notifications as Read -> step 3.1
Oval: Set Notification Preferences -> step 3.2
Oval: Open Linked Page -> step 4.1
-->
