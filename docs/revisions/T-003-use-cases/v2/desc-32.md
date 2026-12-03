| Field | Description |
|---|---|
| Use Case Name | Manage Merchandise Orders |
| Purpose | To enable users to order and track merchandise, officers to verify payments and release orders, and the Organization Admin to manage the items, the stock and the GCash payment details. |
| Triggering Actor | Student, SBO Officer, Organization Admin |
| Brief Description | Users place an order after the system checks the stock, may submit a GCash payment proof or cancel the order while it is pending, and track it. The SBO Officer and Organization Admin verify payments, release an order against its claim token, and review and export the orders. The Organization Admin manages the items, the stock and the GCash payment details. |
| Precondition | The user is logged into the system with a role that can access merchandise. GCash payment requires the GCash QR code of the organization. |
| Post-condition | Items, stock, orders, payments and claims are stored as specified, and the progress of each order is displayed. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. (For Organization Admin) The Organization Admin adds, updates or adjusts the stock of an item (Manage Items and Stock) and uploads the GCash QR code image. (Set GCash Payment Details) | 1.1. Validates and saves the item or the stock adjustment, and records the change in the audit history of the item.<br>1.2. Validates the image, saves it as the GCash payment details and logs the change. |
| 2. The user selects an item, a quantity and a payment method (cash or GCash), enters the 13-digit reference number and the payment proof for GCash, and confirms the order. (Place Order) | 2.1. Checks that the item is still offered, that the user has fewer than 2 unpaid orders for it and that the quantity is within the stock. (Check Stock)<br>2.2. Records the order as pending, reserves the stock, creates a hidden claim token and notifies the SBO Officers and Organization Admins. |
| 3. (Optional) While the order is pending, the user submits the GCash reference number and payment proof (Submit GCash Proof) or cancels the order. (Cancel Order) | 3.1. Validates that the order is still awaiting review, then records the proof, or cancels an order that has no payment activity and returns the reserved stock. |
| 4. The user who placed the order tracks it. (Track Order) | 4.1. Displays the progress of the order, and the claim token once the order is paid. |
| 5. The SBO Officer or Organization Admin reviews the submitted order and verifies the payment. (Verify Payment and Update Order) | 5.1. Displays the order and its payment proof, and checks that the verified amount equals the order total and that a GCash order has its reference number and proof.<br>5.2. Sends a payment verified by an SBO Officer to the Organization Admin for approval, and on approval marks the order paid, issues the receipt and notifies the buyer.<br>5.3. If rejected, requires remarks, cancels the order, returns the reserved stock and notifies the buyer. |
| 6. The SBO Officer or Organization Admin enters the claim token and confirms the release of the merchandise. (Claim Order by Token) | 6.1. If the token is unknown or already used, or the order is not paid, displays an error message. Otherwise displays the buyer, the items and the receipt. (Verify Token)<br>6.2. Marks the order as claimed, records who released it and notifies the buyer. |
| 7. The SBO Officer or Organization Admin reviews the order analytics and exports the filtered orders. (View Order Analytics and Export) | 7.1. Displays the analytics of the orders and exports the filtered orders as a CSV file. |

<!-- SOURCES
Behaviour resolved against the code on 3 December 2026. Paths are relative to C:/BSIT/React/Hiusa-FULL. Reused wording: the steps of old L2-5 (D:/Claude/scratch/hiusa-t027/L2-5.detailed.md, old steps 1 to 21). Detail dropped as developer level: file types and sizes, variants and promotions, the Approvals module hand-off, audit rows, invoice settlement.
Precondition: server/routes/api.php:371-393 (merchandise and order routes by role), server/app/Http/Controllers/OrderController.php:439-441 (GCash unavailable until the QR code is uploaded).
Step 1: server/app/Http/Controllers/MerchandiseController.php:67-105 (item validated, saved, audit recorded), :107-133 (update with stock), server/routes/api.php:372-375 and :376 (role ADMIN, audit history).
Step 1 oval Set GCash Payment Details: server/app/Http/Controllers/GcashSettingsController.php:40-81 (image validated, saved as the organization's GCash QR code, audit gcash_qr_updated), server/routes/api.php:379 (role ADMIN).
Step 2: server/app/Http/Controllers/OrderController.php:417-431 (merchandise, quantity, payment method, 13-digit reference, proof), :443-446 (GCash needs reference and proof), :455-472 (item offered, 2 unpaid orders per item, stock), :499-519 (order pending, claim token), :521-523 (stock held, fulfillment team notified at :1007-1030).
Step 2 oval Check Stock: server/app/Http/Controllers/OrderController.php:455-486.
Step 3: server/app/Http/Controllers/OrderController.php:536-596 (submit proof only while pending and awaiting review, :579-581), :613-667 (cancel: pending only, refused after payment activity at :642-644, stock released at :653).
Step 4: server/app/Http/Controllers/OrderController.php:63-80 (order shown to the buyer or the fulfillment team), :104-110 (claim token hidden until the order is paid).
Step 5: server/app/Http/Controllers/OrderController.php:679-704 (status paid or cancelled, remarks required for cancelled, verified amount required of an SBO Officer, GCash reference and proof), :697-699 (amount must equal the order total), :733-769 (SBO Officer: officer review approved and an approval request for the Organization Admin), :770-777 and server/app/Services/OrderFulfillmentService.php:170-241 (approval marks the order paid, issues the receipt, notifies "Your merchandise payment was approved"), :243-274 (rejection cancels the order, releases the stock, notifies the buyer).
Step 6: server/app/Http/Controllers/OrderController.php:880-929 (claim by token: unknown :892-894, used :896-898, not paid :900-902, then claimed with the verifier and a notification "Order released"). Oval Verify Token: server/app/Http/Controllers/OrderController.php:944-975 (loads the buyer, items and receipt; same three refusals).
Step 7: server/app/Http/Controllers/OrderController.php:112-150 (analytics of buyers by group), :153-189 (CSV export of the filtered orders), server/routes/api.php:390-391 (roles ADMIN, SBO_OFFICER).
-->
