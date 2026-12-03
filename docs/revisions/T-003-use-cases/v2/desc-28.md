| Field | Description |
|---|---|
| Use Case Name | Manage Events |
| Purpose | To enable organizations to propose and plan events and book venues, with review by the Department Head and SAO. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin proposes an event, uploads the SAO event files and generates an event plan, and the Department Head and SAO review the event. The Organization Admin and SBO Officer book a venue, and the SAO manages the venues. |
| Precondition | The user is logged into the system. |
| Post-condition | Events, files, plans, bookings and decisions are stored. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin proposes an event by entering its information and assigns the event personnel. | 1.1. Displays the event records and the proposal form.<br>1.2. Validates the event details, venue, budget and semester dates, and displays an error message if invalid.<br>1.3. If valid, stores the event, submits it to the Department Head and records the personnel. |
| 2. The Organization Admin uploads the SAO event files. | 2.1. Displays the SAO requirement checklist and stores the files. |
| 3. (For Department Head) The Department Head reviews the event and its files and approves or returns it.<br>(For SAO) The SAO clears or returns the event. | 3.1. Retrieves the event and its files.<br>3.2. Requires remarks for a return, refuses a clearance the Department Head has not approved, stores the decision and notifies the organization. |
| 4. The Organization Admin requests plan generation, then confirms the plan into tasks or discards it. | 4.1. Generates the timeline, phases and task checklist with an AI language model and saves a pending draft.<br>4.2. On confirmation, validates the deadlines and creates the tasks. |
| 5. The Organization Admin or SBO Officer books a venue for a time on one day.<br>(For SAO) The SAO maintains the venue list and approves or returns bookings. | 5.1. Displays the active venues with their booked slots.<br>5.2. Validates the time window and overlaps, stores the booking as pending and notifies the SAO.<br>5.3. Stores the venue changes and refuses to delete a venue with bookings.<br>5.4. Refuses an approval that overlaps an approved booking and notifies the organization. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-3.detailed.md (which holds the paper and code provenance) and descriptions.md Figure 23. Accuracy flag from design.md section 7.6(a): the Department Head and SAO review runs through the approval request chain, not the event status route.
Step 1: 1.1 app/Http/Controllers/EventController.php:58-127 (index, event records). 1.2 :264 (store), :270 (validation), :296-306 (venue and semester date checks, "Event dates must fall within the academic semester."). 1.3 :329 (status planning), :335 (submitToHead); app/Http/Controllers/EventPersonnelController.php:75 (store, personnel assignment), :211-222 (member notified).
Step 2: 2.1 app/Http/Controllers/EventRequirementController.php:161-181 (checklist), :183 (submit), :208-212 (sending with no files refused until the Department Head approved: "The Department Head must approve this event before it can be sent to the Student Affairs Office."), :226-257 (files stored), :259-265 (event goes back to the Department Head when files were added after its approval).
Step 3: 3.1 app/Http/Controllers/EventRequirementController.php:161-181 (event and files retrieved). 3.2 app/Http/Controllers/ApprovalRequestController.php:177-300 (review, remarks required when returned at :213, decision stored at :267-274, requester notified at :1008-1034), :639 (approveEvent), :653-655 (Department Head approval required first), :661-664 (status approved), :666-683 (members notified); app/Services/EventFileReview.php:64 (file marks recorded).
Step 4: 4.1 app/Http/Controllers/EventController.php:807 (generatePlan, cancelled event and start time checks), :927-950 (pending draft saved); app/Providers/AppServiceProvider.php:44-52 (Claude, or Groq as the fallback). 4.2 EventController.php:968 (confirmWorkflow, deadlines and assigned officers validated, tasks created, draft accepted at :1138), :1255-1272 (discard creates no tasks).
Step 5: 5.1 app/Http/Controllers/VenueController.php:14 (availability, booked slots), :50-65 (active venues for the role). 5.2 app/Http/Controllers/VenueBookingController.php:67 (store), :84-86 (one day between 5:00 AM and 10:00 PM), :105 and :131 (overlap with a pending or approved booking refused), :113-122 (stored as pending), :148-156 (SAO notified). 5.3 VenueController.php:67 (store, update and deactivate), :122-152 (delete refused for a venue with booking history). 5.4 VenueBookingController.php:164 (review), :187-188 (overlap with a booking approved meanwhile refused), :192-197 (decision stored), :225-240 (organization notified).
Oval mapping (oval -> step):
Propose Event -> step 1.3
Validate Event Details -> step 1.2
Assign Event Personnel -> step 1.3
Upload SAO Event Files -> step 2.1
Review Event and Files -> step 3.2
Generate Event Plan -> step 4.1
Confirm Event Plan -> step 4.2
Book Venue -> step 5.2
Check Venue Availability -> step 5.1
Review Venue Booking -> step 5.4
Manage Venues -> step 5.3
-->
