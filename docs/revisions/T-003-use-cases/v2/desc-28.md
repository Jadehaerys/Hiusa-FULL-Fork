| Field | Description |
|---|---|
| Use Case Name | Manage Events |
| Purpose | To enable organizations to propose and plan events and book venues, with review by the Department Head and the SAO. |
| Triggering Actor | Organization Admin, SBO Officer, Department Head, SAO |
| Brief Description | The Organization Admin proposes an event, assigns personnel, uploads the SAO event files and generates and confirms an event plan. The Department Head and SAO review the event and its files. The Organization Admin and SBO Officer check venue availability and book a venue, and the SAO manages the venue list and reviews the bookings. |
| Precondition | The user is logged into the system with access to event management for the user's role. |
| Post-condition | Events, personnel, files, plans, venue bookings and review decisions are stored as specified. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Organization Admin opens Event Management, proposes an event by entering its information and assigns the event personnel. (Propose Event) (Assign Event Personnel) | 1.1. Displays the event records and the proposal form.<br>1.2. Validates the event details, venue, budget and semester dates, and displays an error message if invalid. (Validate Event Details)<br>1.3. If valid, stores the event as planning, submits it to the Department Head and records the assigned personnel. |
| 2. The Organization Admin uploads the SAO event files and, once the Department Head has approved, sends the event to the SAO. (Upload SAO Event Files) | 2.1. Displays the SAO requirement checklist and stores the files, sending the event back to the Department Head when they were added after its approval. |
| 3. (For Department Head) Reviews the event and its files, then approves or returns the event.<br>(For SAO) Reviews the files, then clears the event or returns it. (Review Event and Files) | 3.1. Retrieves the event and its files.<br>3.2. Requires remarks for a return, refuses a clearance that the Department Head has not approved, stores the decision and notifies the organization. |
| 4. The Organization Admin selects an event, requests plan generation (Generate Event Plan), then reviews the plan and confirms it into tasks or discards it. (Confirm Event Plan) | 4.1. Generates the event timeline, workflow phases and task checklist with an AI language model and saves it as a pending draft.<br>4.2. On confirmation, validates the deadlines and assigned officers and creates the tasks. On discard, creates no tasks. |
| 5. The Organization Admin or SBO Officer checks the availability of a venue and books it for a time on one day. (Book Venue) | 5.1. Displays the active venues with their booked slots. (Check Venue Availability)<br>5.2. Validates the time window and overlaps, stores the booking as pending and notifies the SAO. |
| 6. The SAO maintains the venue list and approves or returns venue bookings. (Manage Venues) (Review Venue Booking) | 6.1. Stores the venue changes and refuses to delete a venue with bookings.<br>6.2. Refuses an approval that overlaps another approved booking, stores the review and notifies the organization. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-3.detailed.md (which holds the paper and code provenance) and descriptions.md Figure 23. Accuracy flag from design.md section 7.6(a): the Department Head and SAO review runs through the approval request chain, not the event status route.
Step 1: app/Http/Controllers/EventController.php:58-127 (index, event records), :264 (store), :270 (validation), :296-306 (venue and semester date checks, "Event dates must fall within the academic semester."), :329 (status planning), :335 (submitToHead); app/Http/Controllers/EventPersonnelController.php:75 (store, personnel assignment), :211-222 (member notified).
Step 2: app/Http/Controllers/EventRequirementController.php:161-181 (checklist), :183 (submit), :208-212 (sending with no files refused until the Department Head approved: "The Department Head must approve this event before it can be sent to the Student Affairs Office."), :226-257 (files stored), :259-265 (event goes back to the Department Head when files were added after its approval).
Step 3: app/Http/Controllers/ApprovalRequestController.php:177-300 (review, remarks required when returned at :213, decision stored at :267-274, requester notified at :1008-1034), :639 (approveEvent), :653-655 (Department Head approval required first), :661-664 (status approved), :666-683 (members notified); app/Services/EventFileReview.php:64 (file marks recorded); app/Http/Controllers/EventRequirementController.php:161-181 (event and files retrieved).
Step 4: app/Http/Controllers/EventController.php:807 (generatePlan, cancelled event and start time checks), :927-950 (pending draft saved), :968 (confirmWorkflow, deadlines and assigned officers validated, tasks created, draft accepted at :1138), :1255-1272 (discard creates no tasks); app/Providers/AppServiceProvider.php:44-52 (Claude, or Groq as the fallback).
Step 5: app/Http/Controllers/VenueController.php:14 (availability, booked slots), :50-65 (active venues for the role); app/Http/Controllers/VenueBookingController.php:67 (store), :84-86 (one day between 5:00 AM and 10:00 PM), :105 and :131 (overlap with a pending or approved booking refused), :113-122 (stored as pending), :148-156 (SAO notified).
Step 6: app/Http/Controllers/VenueController.php:67 (store, update and deactivate), :122-152 (delete refused for a venue with booking history); app/Http/Controllers/VenueBookingController.php:164 (review), :187-188 (overlap with a booking approved meanwhile refused), :192-197 (decision stored), :225-240 (organization notified).
-->
