<?php

namespace Tests\Feature;

use App\Models\Budget;
use App\Models\FinancialReport;
use App\Models\Merchandise;
use App\Models\Order;
use App\Models\Organization;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LedgerReconcileCommandTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    private Organization $organization;

    private User $admin;

    private User $student;

    private int $directOrderId;

    private int $invoiceOrderId;

    private array $invoice;

    private Budget $budget;

    private FinancialReport $report;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        config(['performance.api_cache.enabled' => false]);
        $this->organization = Organization::factory()->withGcashQr()->create();
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->organization->id]);
        User::factory()->departmentHead()->create(['organization_id' => $this->organization->id]);
        $this->student = User::factory()->student()->create(['organization_id' => $this->organization->id]);
        $item = Merchandise::factory()->create(['organization_id' => $this->organization->id, 'is_active' => true, 'stock_quantity' => 10, 'price' => '100.00']);

        Sanctum::actingAs($this->student);
        $this->directOrderId = $this->postJson('/api/orders', ['merchandise_id' => $item->id, 'quantity' => 1, 'payment_method' => 'cash'])->assertCreated()->json('id');
        $this->post("/api/orders/{$this->directOrderId}/payment", [
            'payment_reference' => '1234567890123',
            'payment_proof' => UploadedFile::fake()->createWithContent('proof.png', base64_decode(self::PNG)),
        ], ['Accept' => 'application/json'])->assertOk();
        $this->invoiceOrderId = $this->postJson('/api/orders', ['merchandise_id' => $item->id, 'quantity' => 1, 'payment_method' => 'cash'])->assertCreated()->json('id');

        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/orders/{$this->directOrderId}/status", ['status' => 'paid'])->assertOk();
        $this->invoice = $this->postJson('/api/invoices', [
            'student_id' => $this->student->school_id, 'description' => 'Reserved shirt', 'amount_due' => '100.00', 'order_id' => $this->invoiceOrderId,
        ])->assertCreated()->json();
        $this->postJson("/api/invoices/{$this->invoice['id']}/payments", ['amount' => '100.00'])->assertOk();

        $this->budget = Budget::create([
            'organization_id' => $this->organization->id, 'title' => 'Operations', 'allocated_amount' => '1000.00', 'remaining_amount' => '900.00',
            'warning_threshold' => '100.00', 'submission_status' => 'approved',
        ]);
        Transaction::create([
            'organization_id' => $this->organization->id, 'recorded_by' => $this->admin->school_id, 'budget_id' => $this->budget->id,
            'type' => 'expense', 'category' => 'supplies', 'amount' => 100, 'description' => 'Paper', 'transaction_date' => now(),
        ]);

        $generated = $this->postJson('/api/financial-reports/generate', [
            'report_type' => 'monthly',
            'signatories' => ['treasurer' => 'T', 'president' => 'P', 'adviser' => 'A', 'sbo_adviser' => 'S'],
        ])->assertCreated();
        $this->report = FinancialReport::findOrFail($generated->json('report.id'));
        $this->postJson("/api/financial-reports/{$this->report->id}/submit")->assertOk();
    }

    private function reconcile(array $options = []): array
    {
        $code = Artisan::call('ledger:reconcile', $options);

        return [$code, Artisan::output()];
    }

    private function directEntry(): Transaction
    {
        return Transaction::findOrFail(Order::findOrFail($this->directOrderId)->transaction_id);
    }

    public function test_a_clean_ledger_exits_zero_and_reports_every_check(): void
    {
        [$code, $output] = $this->reconcile();

        $this->assertSame(0, $code, $output);
        $this->assertStringContainsString('Pooled: ', $output);
        $this->assertStringContainsString(', 0 failed across 5 checks.', $output);
        $this->assertStringNotContainsString('FAIL ', $output);
        $this->assertStringContainsString('PASS       Approved orders link to one ledger entry for the full price: 2 passed, 0 failed', $output);
        $this->assertStringContainsString('PASS       Submitted and approved reports match the ledger for their period: 1 passed, 0 failed', $output);
        $this->assertStringContainsString('PASS       Approved budgets store the remaining amount the ledger gives: 1 passed, 0 failed', $output);
    }

    public function test_a_second_ledger_entry_linked_to_the_same_order_fails_and_names_both(): void
    {
        $extra = DB::table('transactions')->insertGetId([
            'organization_id' => $this->organization->id, 'recorded_by' => $this->admin->school_id, 'type' => 'income', 'category' => 'Merchandise',
            'amount' => 100, 'description' => 'Merchandise order ORD-'.$this->directOrderId, 'transaction_date' => now(), 'receipt_reference' => 'MERCH-ORD-'.$this->directOrderId.'-again',
            'created_at' => now(), 'updated_at' => now(),
        ]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$this->directOrderId} has more than one ledger entry: #{$this->directEntry()->id}, #{$extra}", $output);
        $this->assertStringContainsString('FAIL       Approved orders link to one ledger entry for the full price: 1 passed, 1 failed', $output);
    }

    public function test_a_ledger_amount_that_differs_from_the_order_total_fails_and_names_the_order(): void
    {
        DB::table('transactions')->where('id', $this->directEntry()->id)->update(['amount' => 90]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$this->directOrderId} ledger entry #{$this->directEntry()->id} is income of 90.00 but the order total is 100.00", $output);
    }

    public function test_an_approved_order_with_no_ledger_entry_fails(): void
    {
        DB::table('orders')->where('id', $this->directOrderId)->update(['transaction_id' => null]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$this->directOrderId} has no ledger entry linked", $output);
    }

    public function test_an_order_paid_through_an_invoice_that_also_has_its_own_receipt_fails(): void
    {
        DB::table('transactions')->insert([
            'organization_id' => $this->organization->id, 'recorded_by' => $this->admin->school_id, 'type' => 'income', 'category' => 'Merchandise',
            'amount' => 100, 'description' => 'Merchandise order ORD-'.$this->invoiceOrderId, 'transaction_date' => now(), 'receipt_reference' => 'MERCH-ORD-'.$this->invoiceOrderId,
            'created_at' => now(), 'updated_at' => now(),
        ]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$this->invoiceOrderId} is paid through an invoice and also has its own receipt entry", $output);
    }

    public function test_two_ledger_entries_sharing_a_receipt_reference_fail_and_are_named(): void
    {
        Schema::table('transactions', fn ($table) => $table->dropUnique('transactions_receipt_reference_unique'));
        $ids = collect([1, 2])->map(fn () => DB::table('transactions')->insertGetId([
            'organization_id' => $this->organization->id, 'recorded_by' => $this->admin->school_id, 'type' => 'income', 'category' => 'dues',
            'amount' => 5, 'description' => 'Dues', 'transaction_date' => now(), 'receipt_reference' => 'DUP-1', 'created_at' => now(), 'updated_at' => now(),
        ]));

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString('FAIL       No two ledger entries share a receipt reference: ', $output);
        $this->assertStringContainsString(', 2 failed', $output);
        foreach ($ids as $id) {
            $this->assertStringContainsString("#{$id} shares receipt reference DUP-1", $output);
        }
    }

    public function test_an_invoice_payment_pointing_at_a_missing_or_shared_entry_fails(): void
    {
        $paymentId = DB::table('invoice_payments')->where('invoice_id', $this->invoice['id'])->value('id');
        $second = DB::table('invoice_payments')->insertGetId([
            'invoice_id' => $this->invoice['id'], 'amount' => 1, 'recorded_by' => $this->admin->school_id, 'status' => 'approved',
            'ledger_transaction_id' => DB::table('invoice_payments')->where('id', $paymentId)->value('ledger_transaction_id'), 'created_at' => now(), 'updated_at' => now(),
        ]);
        $orphan = DB::table('invoice_payments')->insertGetId([
            'invoice_id' => $this->invoice['id'], 'amount' => 1, 'recorded_by' => $this->admin->school_id, 'status' => 'approved',
            'ledger_transaction_id' => null, 'created_at' => now(), 'updated_at' => now(),
        ]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$paymentId} shares ledger entry", $output);
        $this->assertStringContainsString("#{$second} shares ledger entry", $output);
        $this->assertStringContainsString("#{$orphan} is approved but has no ledger entry", $output);
    }

    public function test_a_submitted_report_whose_period_no_longer_adds_up_fails(): void
    {
        DB::table('transactions')->where('description', 'Paper')->update(['amount' => 250]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$this->report->id} stores income 200.00 and expense 100.00 but the ledger now adds to income 200.00 and expense 250.00", $output);
    }

    public function test_a_report_with_no_saved_entries_is_reported_as_not_stored_not_failed(): void
    {
        DB::table('financial_reports')->update(['transactions_snapshot' => null]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(0, $code, $output);
        $this->assertStringContainsString('NOT STORED Submitted and approved reports match the ledger for their period: 0 passed, 0 failed', $output);
    }

    public function test_an_approved_budget_whose_remaining_amount_drifted_fails_and_names_it(): void
    {
        DB::table('budgets')->where('id', $this->budget->id)->update(['remaining_amount' => 950]);

        [$code, $output] = $this->reconcile();

        $this->assertSame(1, $code, $output);
        $this->assertStringContainsString("#{$this->budget->id} stores remaining 950.00 but the ledger gives 900.00", $output);
    }

    public function test_the_organization_option_limits_the_checks_and_the_json_option_writes_the_result(): void
    {
        DB::table('transactions')->where('id', $this->directEntry()->id)->update(['amount' => 90]);
        $other = Organization::factory()->create();
        $path = sys_get_temp_dir().DIRECTORY_SEPARATOR.'ledger-reconcile-'.uniqid().'.json';

        [$otherCode] = $this->reconcile(['--organization' => [$other->id]]);
        [$ownCode] = $this->reconcile(['--organization' => [$this->organization->id], '--json' => $path]);

        $this->assertSame(0, $otherCode);
        $this->assertSame(1, $ownCode);
        $result = json_decode((string) file_get_contents($path), true);
        @unlink($path);
        $orders = collect($result['checks'])->firstWhere('key', 'order_receipts');
        $this->assertSame(1, $orders['fail']);
        $this->assertSame($this->directOrderId, $orders['failures'][0]['id']);
        $this->assertSame(collect($result['checks'])->sum('fail'), $result['fail']);
    }
}
