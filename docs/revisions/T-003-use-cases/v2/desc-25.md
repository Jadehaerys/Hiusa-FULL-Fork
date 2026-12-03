| Field | Description |
|---|---|
| Use Case Name | Manage Transactions |
| Purpose | To enable finance officers to record income, expenses, collections, invoices and cash advances, and students to see their receipts. |
| Triggering Actor | Treasurer, Organization Admin, Student |
| Brief Description | The Treasurer and Organization Admin record transactions with receipts, correct the ledger, record collections and issue invoices. The Organization Admin also verifies collections and manages cash advances. The Student views receipts and the statement. |
| Precondition | The user is logged into the system with financial access. |
| Post-condition | The records are stored and the ledger is updated. |

Steps

| USER/S | SYSTEM |
|---|---|
| 1. The Treasurer or Organization Admin enters an income or expense, attaches the official receipt, which an expense requires, and submits. | 1.1. Displays the form with the categories.<br>1.2. Validates the details and refuses an expense with no receipt.<br>1.3. Stores the transaction, updates the ledger and the budget, and notifies the payer. |
| 2. The Treasurer or Organization Admin opens the ledger and edits or archives a transaction with a reason. | 2.1. Displays the ledger with the category totals.<br>2.2. Lets only the recorder or the Admin change it, requires a reason and adjusts the budget. |
| 3. The Treasurer or Organization Admin records a collection.<br>(For Organization Admin) The Admin verifies a collection recorded by someone else. | 3.1. Validates and stores the collection as pending.<br>3.2. Refuses the user's own collection, otherwise marks it verified and posts it as income. |
| 4. The Treasurer or Organization Admin issues an invoice to a student and records its payments.<br>(For Organization Admin) The Admin requests a cash advance, which another Admin approves. | 4.1. Validates the invoice, stores it and notifies the student.<br>4.2. Refuses a payment above the balance, otherwise posts it as income.<br>4.3. Refuses approval of the user's own request, posts the release as an expense and each repayment as income. |
| 5. The Student, Treasurer or Organization Admin opens the receipts and statement and downloads a receipt as a PDF. The Student also opens where fees go. | 5.1. Displays the receipts, the statement and, for the Student, how the fees were used.<br>5.2. Generates the receipt as a PDF. |

<!-- SOURCES
Paths are under C:/BSIT/React/Hiusa-FULL/server. Wording reused from D:/Claude/scratch/hiusa-t027/L2-2.detailed.md and descriptions.md Figure 22. The Treasurer is an SBO Officer whose position handles finance (routes/api.php:326 role ADMIN,SBO_OFFICER with finance.writer).
Step 1: 1.1 client page (no server line); the categories come with the form. 1.2 app/Http/Controllers/TransactionController.php:270 (store), :272 (validation), :282-284 (expense with no receipt refused: "Attach the official receipt for this expense."). 1.3 TransactionController.php:313-323 (receipt number), :325-339 (transaction stored, budget moved at :337, payer notified at :339 and :934-950 "Receipt Available"); routes/api.php:326.
Step 2: 2.1 TransactionController.php:56 (index, ledger with filters by search, type, budget, event, dates at :58-109). 2.2 :353 (update), :369-371 ("You can only change transactions you recorded." unless ADMIN), :373 (edit_reason min 5), :427-446 (budget moved, audit with reason), :554 (archive), :556-562 (reason min 5), :573-575 (only own unless ADMIN), :598-606 (budget given back, archived_at, archive_reason, audit; the receipt file stays).
Step 3: 3.1 app/Http/Controllers/FinancialAccountabilityController.php:117 (storeCollection), :119 (amount and source rules), :125-133 (stored, status pending by the column default at database/migrations/2026_08_27_000001_add_financial_accountability_tables.php:30, audit). 3.2 :139 (verifyCollection), :145-148 ("Only pending collections can be verified." and "You cannot verify your own collection."), :149-150 (ledger income posted, status verified); routes/api.php:333-334 (record by ADMIN,SBO_OFFICER, verify by ADMIN).
Step 4: 4.1 FinancialAccountabilityController.php:408 (storeInvoice), :417 ("The student must belong to your organization."), :446-447 (stored, notifyInvoiceIssued). 4.2 :452 (recordInvoicePayment), :464-465 ("Payment cannot exceed the invoice balance."), :466-471 (posted to the ledger as income, status set, student notified); routes/api.php:343-344. 4.3 :188 (storeAdvance), :203 (approveAdvance), :206-207 ("You cannot approve your own cash advance."), :217 (releaseAdvance, expense posted at :225), :234 (repayAdvance, income posted at :247), :212 and :228 (borrower notified of the approval and the release), :252 (approver notified of a repayment), routes/api.php:337-340 (role ADMIN).
Step 5: 5.1 TransactionController.php:501 (personalReceipts); FinancialAccountabilityController.php:258 (invoices: a student's own, with payments, for the statement); app/Http/Controllers/StudentFeeUsageController.php:10 (fee usage, route api.php:117 role STUDENT); routes/api.php:321-322 (receipts for ADMIN, SBO_OFFICER, DEPARTMENT_HEAD, STUDENT). 5.2 TransactionController.php:514 (personalReceiptPdf, rendered PDF at :522).
Oval mapping (oval -> step):
Record Transaction -> step 1.3
Attach Receipt -> step 1.2
Review Ledger -> step 2.1
Correct or Archive Transaction -> step 2.2
Record Collection -> step 3.1
Verify Collection -> step 3.2
Issue Invoice -> step 4.1
Record Invoice Payment -> step 4.2
Manage Cash Advance -> step 4.3
View Receipts and Statement -> step 5.1
Download Receipt PDF -> step 5.2
View Fee Usage -> step 5.1
-->
