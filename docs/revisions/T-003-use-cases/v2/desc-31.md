| Field | Description |
|---|---|
| Use Case Name | Cast Vote |
| Purpose | To enable eligible members to file or withdraw a candidacy, cast one secret ballot and view the election results. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Eligible users file a candidacy or a partylist for a position and may withdraw it before voting opens. They then cast one vote for each position, and the system records the vote with no link to the voter and issues a receipt. Every role views the results once they are released. |
| Precondition | The user is logged into the system and the election is approved. The user is a voting member of the organization, except for the Department Head and SAO, who only view the results. |
| Post-condition | The application, withdrawal or vote is recorded, the vote receipt is issued and the results are displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Student, SBO Officer or Organization Admin files a candidacy, or a partylist with its members, for a position and attaches the required documents. (File Candidacy or Partylist) | 1.1. Checks that filing is open and that each candidate is a voting member who may run for the position. (Check Filing Eligibility)<br>1.2. If not eligible, displays an error message.<br>1.3. If eligible, stores the application and, on submission, marks it as pending review and notifies the Organization Admins. |
| 2. (Optional) The Student, SBO Officer or Organization Admin withdraws an application before voting opens. (Withdraw Candidacy) | 2.1. Checks that voting has not opened.<br>2.2. Marks the application as withdrawn and removes any candidate record made from it. |
| 3. The Student, SBO Officer or Organization Admin opens Voting and selects the preferred candidates, or skips a position. (Cast Vote) | 3.1. Displays the candidates by position and refuses a user who is not on the voter list.<br>3.2. Checks that the choices for each position stay within its vote limit, one vote for a single-seat position. (Check One Vote per Position) |
| 4. The Student, SBO Officer or Organization Admin reviews the selection and submits the vote. | 4.1. Displays the vote summary and requests confirmation.<br>4.2. Checks for a vote already cast and records the votes with no link to the voter.<br>4.3. Issues the vote receipt reference. (Issue Vote Receipt) |
| 5. The Student, SBO Officer, Organization Admin, Department Head or SAO opens Election Results once they are released. (View Election Results) | 5.1. Displays the final results for each position, with the votes, the winners and any runoff or tie outcome.<br>5.2. If the results are not released, displays a message that they are not available yet. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 24 and D:/Claude/scratch/hiusa-t027/L2-4.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/ElectionApplicationController.php:88 (store), :92-93 (election running, "Candidacy filing is not open for this election." unless the filing phase), :104-106 (position, assertMayRun, assertEligible); app/Services/ElectionApplicationService.php:96-110 (assertMayRun: "... not a voting member of this organization, so you cannot run in its election."), :121-138 (assertEligible: executive rule and year levels), :372-384 (submit sets pending_review and notifies the Organization Admins); routes/elections/filing.php:9-22.
Step 2: app/Http/Controllers/ElectionApplicationController.php:204 (withdraw), :209 (statuses draft, pending_review, for_revision and approved may be withdrawn), :214-215 (assertCanWithdrawIn); app/Services/ElectionApplicationService.php:88-94 (assertCanWithdrawIn: "A candidacy cannot be withdrawn once voting has opened."), :387-403 (marked withdrawn, candidate row deleted).
Step 3: app/Http/Controllers/ElectionController.php:273-322 (show: candidates by position, voter roll refusal at :319); app/Http/Controllers/ElectionBallotController.php:33 (vote), :52-54 (voter list), :29-31 and :123-166 (any position may be skipped, choices checked against the vote limit, one for a single seat at :151-156).
Step 4: app/Http/Controllers/ElectionBallotController.php:63-67 ("You have already voted in this election."), :72-98 (ballot and votes stored, votes with voter_id null and day precision only), :77 and :109 (receipt reference returned), :106-113; C:/BSIT/React/Hiusa-FULL/client/src/pages/modules/elections/CastVotePage.jsx:249-269 (vote summary and confirmation).
Step 5: app/Http/Controllers/ElectionResultsController.php:32 (results), :42-43 (no results before the ballot is finalized and voting opens), :48-50 (Election results have not been released yet. for any role but the Organization Admin, and a reviewer who reads a tie awaiting a decision), :115-138 (votes, winners, runoff and resolution in the payload).
-->
