| Field | Description |
|---|---|
| Use Case Name | Use AI Assistant |
| Purpose | To enable users to ask the AI assistant questions and confirm the actions it proposes. |
| Triggering Actor | Student, SBO Officer, Organization Admin, Department Head, SAO |
| Brief Description | Users accept the Data Privacy Notice and ask the AI assistant a question. The assistant answers and may propose an action that the user confirms or cancels. |
| Precondition | The user is logged into the system. |
| Post-condition | The assistant has answered, each proposed action is carried out or cancelled, and the outcome of a draft is recorded. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The user opens the AI assistant and accepts the Data Privacy Notice if it is shown. | 1.1. If the current notice is not accepted, withholds the assistant and displays the notice.<br>1.2. On acceptance, stores the acceptance and opens the chat. |
| 2. The user asks a question, may attach a photo or PDF of up to 5 MB, and may request an action. | 2.1. Validates the question and the file.<br>2.2. Generates the answer with Claude, or with Groq when Claude is unavailable, and stores it.<br>2.3. For a requested action, displays a proposal awaiting confirmation, with an expiry time. |
| 3. The user confirms or cancels the proposed action. | 3.1. On confirmation, validates the fields, carries out the action and displays the result.<br>3.2. On cancellation, changes nothing.<br>3.3. If the proposal was already answered or has expired, displays a message. |
| 4. The user opens the list of earlier conversations and selects one. | 4.1. Displays the user's own conversations, newest first, and the chosen messages. |
| 5. The user sends a drafted note as it is, edits it first, or discards it. | 5.1. Checks that the user requested the draft.<br>5.2. Records the outcome as accepted, edited or discarded, once for each draft. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from descriptions.md Figure 29 and D:/Claude/scratch/hiusa-t027/L2-9.detailed.md (which holds the code provenance for each step).
Step 1: app/Http/Middleware/EnsurePrivacyConsent.php:25-26 (403 "Please accept the privacy notice first." until the current notice version is accepted); app/Http/Controllers/PrivacyConsentController.php:16 (store), :18-20 (acceptance required), :26-32 (time and version stored), :35-41 (audit entry privacy_consent_given); routes/api.php:112 and :121-124.
Step 2: app/Http/Controllers/AskAiController.php:57 (chat), :63-75 (question rules, JPG, PNG, WebP or PDF, 5 MB with the messages "Attach a JPG, PNG or WebP photo, or a PDF." and "That file is over 5 MB. Choose a smaller one."); app/Services/Ai/AskAiAttachments.php:31 (file stored with the message); app/Services/Ai/AskAiChatService.php:141 (conversation created), :633-634 (answer generated through the text generator); app/Providers/AppServiceProvider.php:44-52 (Claude with Groq as the fallback), app/Services/GroqResponsesService.php:102 (converse).
Step 2: app/Services/Ai/AskAiActions.php:648 (propose), :715-747 (card stored with the fields, status awaiting_confirmation and expires_at); app/Services/Ai/AskAiChatService.php:172-175 (a proposal is tried before an ordinary answer).
Step 3: app/Http/Controllers/AskAiActionController.php:24 (confirm), :31-40 (fields validated), :43-64 (action executed, result displayed), :67 (cancel), :76 ("Cancelled. Nothing was changed."), :114-116 ("This request is no longer waiting for confirmation."), :118-123 ("This request expired. Ask me again if you still want it.").
Step 4: app/Http/Controllers/AskAiController.php:155 (conversations: the user's own, newest first), :191 (showConversation, the messages of one conversation).
Step 5: app/Http/Controllers/AiOutputOutcomeController.php:15 (the four eligible kinds), :17 (store), :21-23 (404 "This draft could not be found." for another kind or another user's draft), :24-26 and :37-39 (409 "This draft has already been recorded."), :44-50 (discarded when no final text, accepted when equal to the stored text, otherwise edited); routes/api.php:119.
Oval mapping (oval -> user step . system sub-step):
Oval: Ask AI Assistant -> step 2.1
Oval: Accept Data Privacy Notice -> step 1.2
Oval: Generate Text with Claude or Groq -> step 2.2
Oval: Attach File to Question -> step 2.1
Oval: Propose Action -> step 2.3
Oval: Confirm Proposed Action -> step 3.1
Oval: Cancel Proposed Action -> step 3.2
Oval: View Conversation History -> step 4.1
Oval: Record Output Outcome -> step 5.2
-->
