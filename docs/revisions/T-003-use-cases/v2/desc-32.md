| Field | Description |
|---|---|
| Use Case Name | Manage Merchandise Orders |
| Purpose | To enable users to order merchandise and officers to verify, release and manage the orders. |
| Triggering Actor | Student, SBO Officer, Organization Admin |
| Brief Description | Users place, pay for, cancel and track orders. Officers verify payments and release orders. The Organization Admin manages the items. |
| Precondition | The user is logged into the system with access to merchandise. |
| Post-condition | Items, orders and claims are stored and the progress of each order is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Organization Admin) The Organization Admin adds or updates an item and uploads the GCash QR code. | 1.1. Validates and saves the item and its stock.<br>1.2. Saves the image as the GCash payment details. |
| 2. The user selects an item and a payment method and confirms the order. | 2.1. Checks that the item is offered and within the stock limit.<br>2.2. Records the order as pending, reserves the stock and creates a claim token. |
| 3. (Optional) The user submits the GCash proof, cancels the order or tracks it. | 3.1. Records the proof while the order awaits review.<br>3.2. If unpaid, cancels the order and returns the stock.<br>3.3. Displays the progress, and the claim token once paid. |
| 4. The SBO Officer or Organization Admin verifies the payment and enters the claim token. | 4.1. Checks that the amount equals the order total.<br>4.2. Passes an SBO Officer's verification to the Organization Admin, then marks the order paid.<br>4.3. If rejected, requires remarks and cancels the order.<br>4.4. If the token is unknown or used, displays an error message.<br>4.5. Otherwise marks the order as claimed and notifies the buyer. |
| 5. The SBO Officer or Organization Admin reviews the analytics and exports the orders. | 5.1. Displays the analytics and exports the orders as a CSV file. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-5 (D:/Claude/scratch/hiusa-t027/L2-5.detailed.md, old steps 1 to 21). Detail dropped as developer level: file types and sizes, variants and promotions, the Approvals module hand-off, audit rows, invoice settlement.
Precondition: server/routes/api.php:371-393 (merchandise and order routes by role), server/app/Http/Controllers/OrderController.php:439-441 (GCash unavailable until the QR code is uploaded).
Step 1: server/app/Http/Controllers/MerchandiseController.php:67-105 (item validated, saved, audit recorded), :107-133 (update with stock), server/routes/api.php:372-375 and :376 (role ADMIN, audit history).
Step 1 oval Set GCash Payment Details: server/app/Http/Controllers/GcashSettingsController.php:40-81 (image validated, saved as the organization's GCash QR code, audit gcash_qr_updated), server/routes/api.php:379 (role ADMIN).
Step 2: server/app/Http/Controllers/OrderController.php:417-431 (merchandise, quantity, payment method, 13-digit reference, proof), :443-446 (GCash needs reference and proof), :455-472 (item offered, 2 unpaid orders per item, stock), :499-519 (order pending, claim token), :521-523 (stock held, fulfillment team notified at :1007-1030).
Step 2 oval Check Stock: server/app/Http/Controllers/OrderController.php:455-486.
Step 3: server/app/Http/Controllers/OrderController.php:536-596 (submit proof only while pending and awaiting review, :579-581), :613-667 (cancel: pending only, refused after payment activity at :642-644, stock released at :653).
Step 3: server/app/Http/Controllers/OrderController.php:63-80 (order shown to the buyer or the fulfillment team), :104-110 (claim token hidden until the order is paid).
Step 4: server/app/Http/Controllers/OrderController.php:679-704 (status paid or cancelled, remarks required for cancelled, verified amount required of an SBO Officer, GCash reference and proof), :697-699 (amount must equal the order total), :733-769 (SBO Officer: officer review approved and an approval request for the Organization Admin), :770-777 and server/app/Services/OrderFulfillmentService.php:170-241 (approval marks the order paid, issues the receipt, notifies "Your merchandise payment was approved"), :243-274 (rejection cancels the order, releases the stock, notifies the buyer).
Step 4: server/app/Http/Controllers/OrderController.php:880-929 (claim by token: unknown :892-894, used :896-898, not paid :900-902, then claimed with the verifier and a notification "Order released"). Oval Verify Token: server/app/Http/Controllers/OrderController.php:944-975 (loads the buyer, items and receipt; same three refusals).
Step 5: server/app/Http/Controllers/OrderController.php:112-150 (analytics of buyers by group), :153-189 (CSV export of the filtered orders), server/routes/api.php:390-391 (roles ADMIN, SBO_OFFICER).
Oval mapping (oval -> user step . system sub-step):
Oval: Manage Items and Stock -> step 1.1
Oval: Set GCash Payment Details -> step 1.2
Oval: Place Order -> step 2.2
Oval: Check Stock -> step 2.1
Oval: Submit GCash Proof -> step 3.1
Oval: Cancel Order -> step 3.2
Oval: Track Order -> step 3.3
Oval: Verify Payment and Update Order -> step 4.2
Oval: Verify Token -> step 4.4
Oval: Claim Order by Token -> step 4.5
Oval: View Order Analytics and Export -> step 5.1
-->
