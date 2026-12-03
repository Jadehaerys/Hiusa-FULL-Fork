| Field | Description |
|---|---|
| Use Case Name | Cast Vote |
| Purpose | To enable eligible members to file a candidacy, cast one secret ballot and view the election results. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Eligible members file or withdraw a candidacy and cast one anonymous vote. Every role views the released results. |
| Precondition | The user is logged into the system and the election is approved. |
| Post-condition | The candidacy or vote is recorded, a receipt is issued and the results are displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user files a candidacy, or a partylist with its members, and attaches the documents. | 1.1. Checks that filing is open and that each candidate may run.<br>1.2. If not eligible, displays an error message.<br>1.3. If eligible, stores the application as pending review and notifies the Organization Admins. |
| 2. (Optional) The user withdraws the application before voting opens. | 2.1. Checks that voting has not opened.<br>2.2. Marks the application as withdrawn. |
| 3. The user selects the preferred candidates for each position, or skips a position. | 3.1. Displays the candidates and refuses a user not on the voter list.<br>3.2. Checks that each position stays within its vote limit. |
| 4. The user reviews the summary and submits the vote. | 4.1. Displays the vote summary and requests confirmation.<br>4.2. If a vote was already cast, displays an error message.<br>4.3. If not, records the votes with no link to the voter and issues the receipt reference. |
| 5. The user opens Election Results. | 5.1. If the results are not released, displays a message that they are not available yet.<br>5.2. If released, displays the winners and any runoff or tie outcome. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 24 and D:/Claude/scratch/hiusa-t027/L2-4.detailed.md (which holds the paper and code provenance for each step).
Step 1: app/Http/Controllers/ElectionApplicationController.php:88 (store), :92-93 (election running, "Candidacy filing is not open for this election." unless the filing phase), :104-106 (position, assertMayRun, assertEligible); app/Services/ElectionApplicationService.php:96-110 (assertMayRun: "... not a voting member of this organization, so you cannot run in its election."), :121-138 (assertEligible: executive rule and year levels), :372-384 (submit sets pending_review and notifies the Organization Admins); routes/elections/filing.php:9-22.
Step 2: app/Http/Controllers/ElectionApplicationController.php:204 (withdraw), :209 (statuses draft, pending_review, for_revision and approved may be withdrawn), :214-215 (assertCanWithdrawIn); app/Services/ElectionApplicationService.php:88-94 (assertCanWithdrawIn: "A candidacy cannot be withdrawn once voting has opened."), :387-403 (marked withdrawn, candidate row deleted).
Step 3: app/Http/Controllers/ElectionController.php:273-322 (show: candidates by position, voter roll refusal at :319); app/Http/Controllers/ElectionBallotController.php:33 (vote), :52-54 (voter list), :29-31 and :123-166 (any position may be skipped, choices checked against the vote limit, one for a single seat at :151-156).
Step 4: app/Http/Controllers/ElectionBallotController.php:63-67 ("You have already voted in this election."), :72-98 (ballot and votes stored, votes with voter_id null and day precision only), :77 and :109 (receipt reference returned), :106-113; C:/BSIT/React/Hiusa-FULL/client/src/pages/modules/elections/CastVotePage.jsx:249-269 (vote summary and confirmation).
Step 5: app/Http/Controllers/ElectionResultsController.php:32 (results), :42-43 (no results before the ballot is finalized and voting opens), :48-50 (Election results have not been released yet. for any role but the Organization Admin, and a reviewer who reads a tie awaiting a decision), :115-138 (votes, winners, runoff and resolution in the payload).
Oval mapping (oval -> user step . system sub-step):
Oval: File Candidacy or Partylist -> step 1.3
Oval: Check Filing Eligibility -> step 1.1
Oval: Withdraw Candidacy -> step 2.2
Oval: Cast Vote -> step 4.3
Oval: Check One Vote per Position -> step 3.2
Oval: Issue Vote Receipt -> step 4.3
Oval: View Election Results -> step 5.2
-->
