<?php

namespace Tests\Feature;

use App\Models\Merchandise;
use App\Models\Order;
use App\Models\Organization;
use App\Models\Transaction;
use App\Models\User;
use App\Services\OrderFulfillmentService;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * An approved merchandise payment is one income entry for the full price, and that one entry is
 * what the financial report and the ledger summary count, however the approval is repeated.
 */
class MerchandisePaymentReachesReportOnceTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    private Organization $organization;

    private User $admin;

    private User $student;

    private Merchandise $item;

    private int $references = 0;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        config(['performance.api_cache.enabled' => false]);
        $this->organization = Organization::factory()->withGcashQr()->create();
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->organization->id]);
        $this->student = User::factory()->student()->create(['organization_id' => $this->organization->id]);
        $this->item = Merchandise::factory()->create(['organization_id' => $this->organization->id, 'is_active' => true, 'stock_quantity' => 10, 'price' => '100.00']);
    }

    private function placeAndSubmit(): int
    {
        Sanctum::actingAs($this->student);
        $orderId = $this->postJson('/api/orders', ['merchandise_id' => $this->item->id, 'quantity' => 1, 'payment_method' => 'cash'])
            ->assertCreated()->json('id');
        $this->post("/api/orders/{$orderId}/payment", [
            'payment_reference' => str_pad((string) (++$this->references), 13, '7', STR_PAD_LEFT),
            'payment_proof' => UploadedFile::fake()->createWithContent('proof.png', base64_decode(self::PNG)),
        ], ['Accept' => 'application/json'])->assertOk();

        return $orderId;
    }

    private function approve(int $orderId): void
    {
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/orders/{$orderId}/status", ['status' => 'paid'])->assertOk();
    }

    private function approvedOrder(): int
    {
        $orderId = $this->placeAndSubmit();
        $this->approve($orderId);

        return $orderId;
    }

    private function receiptRows(?int $orderId = null)
    {
        return Transaction::where('category', 'Merchandise')
            ->when($orderId, fn ($query) => $query->where('receipt_reference', 'MERCH-ORD-'.$orderId))
            ->get();
    }

    public function test_an_approved_payment_is_one_income_entry_for_the_order_total(): void
    {
        $orderId = $this->approvedOrder();
        $order = Order::findOrFail($orderId);

        $rows = $this->receiptRows($orderId);
        $this->assertCount(1, $rows);
        $this->assertSame('income', $rows->first()->type);
        $this->assertEquals($order->total_price, $rows->first()->amount);
        $this->assertEquals(100, $rows->first()->amount);
        $this->assertSame($rows->first()->id, $order->transaction_id);
        $this->assertSame(1, Transaction::count());
    }

    public function test_approving_the_same_payment_a_second_time_over_http_adds_nothing(): void
    {
        $orderId = $this->approvedOrder();

        $this->patchJson("/api/orders/{$orderId}/status", ['status' => 'paid'])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Only pending orders can be reviewed. Current status: paid.');

        $this->assertCount(1, $this->receiptRows($orderId));
        $this->assertSame(1, Transaction::count());
    }

    public function test_the_service_approving_twice_in_a_row_adds_nothing(): void
    {
        $orderId = $this->placeAndSubmit();
        $service = app(OrderFulfillmentService::class);
        $loadedBeforeApproval = Order::findOrFail($orderId);

        $service->approvePayment($loadedBeforeApproval, $this->admin);
        $first = Order::findOrFail($orderId)->transaction_id;
        $service->approvePayment($loadedBeforeApproval, $this->admin);
        $service->approvePayment(Order::findOrFail($orderId), $this->admin, true);

        $this->assertCount(1, $this->receiptRows($orderId));
        $this->assertSame(1, Transaction::count());
        $this->assertSame($first, Order::findOrFail($orderId)->transaction_id);
    }

    public function test_a_rejected_payment_resubmitted_and_approved_is_one_entry(): void
    {
        $rejectedId = $this->placeAndSubmit();
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/orders/{$rejectedId}/status", ['status' => 'cancelled', 'review_remarks' => 'Screenshot is blurry.'])->assertOk();
        $this->assertSame(0, Transaction::count());

        $resubmittedId = $this->placeAndSubmit();
        $this->approve($resubmittedId);

        $this->assertSame(1, Transaction::count());
        $this->assertCount(0, $this->receiptRows($rejectedId));
        $this->assertCount(1, $this->receiptRows($resubmittedId));
        $this->assertNull(Order::findOrFail($rejectedId)->transaction_id);
    }

    public function test_an_order_paid_through_an_invoice_has_no_second_entry(): void
    {
        Sanctum::actingAs($this->student);
        $orderId = $this->postJson('/api/orders', ['merchandise_id' => $this->item->id, 'quantity' => 1, 'payment_method' => 'cash'])->assertCreated()->json('id');
        Sanctum::actingAs($this->admin);
        $invoice = $this->postJson('/api/invoices', [
            'student_id' => $this->student->school_id, 'description' => 'Reserved shirt', 'amount_due' => '100.00', 'order_id' => $orderId,
        ])->assertCreated()->json();
        $this->postJson("/api/invoices/{$invoice['id']}/payments", ['amount' => '100.00'])->assertOk()->assertJsonPath('status', 'paid');

        $order = Order::findOrFail($orderId);
        $this->assertSame('paid', $order->status);
        $this->assertSame(1, Transaction::count());
        $this->assertCount(0, $this->receiptRows());
        $this->assertSame(Transaction::firstOrFail()->id, $order->transaction_id);
        $this->patchJson("/api/orders/{$orderId}/status", ['status' => 'paid'])->assertUnprocessable();
        $this->assertSame(1, Transaction::count());
    }

    public function test_claiming_the_order_adds_no_entry(): void
    {
        $orderId = $this->approvedOrder();
        $token = Order::findOrFail($orderId)->claim_token;

        $this->postJson('/api/orders/claim', ['claim_token' => $token])->assertOk();

        $this->assertSame('claimed', Order::findOrFail($orderId)->status);
        $this->assertSame(1, Transaction::count());
        $this->assertCount(1, $this->receiptRows($orderId));
    }

    public function test_the_financial_report_counts_the_payment_once_in_income(): void
    {
        $orderId = $this->approvedOrder();
        $this->postJson('/api/orders/claim', ['claim_token' => Order::findOrFail($orderId)->claim_token])->assertOk();
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/orders/{$orderId}/status", ['status' => 'paid'])->assertUnprocessable();

        $report = $this->postJson('/api/financial-reports/generate', [
            'report_type' => 'monthly',
            'signatories' => ['treasurer' => 'T', 'president' => 'P', 'adviser' => 'A', 'sbo_adviser' => 'S'],
        ])->assertCreated();

        $report->assertJsonPath('totals.income', 100)->assertJsonPath('totals.expense', 0);
        $listed = collect($report->json('transactions'))->where('receipt_reference', 'MERCH-ORD-'.$orderId);
        $this->assertCount(1, $listed);
        $this->assertCount(1, $report->json('transactions'));
        $this->assertCount(1, collect($report->json('report.source_transaction_ids')));
    }

    public function test_the_ledger_summary_shows_the_payment_once(): void
    {
        $this->approvedOrder();
        $orderId = $this->approvedOrder();
        $this->patchJson("/api/orders/{$orderId}/status", ['status' => 'paid'])->assertUnprocessable();

        Sanctum::actingAs($this->admin);
        $this->getJson('/api/transactions/summary')->assertOk()
            ->assertJsonPath('total_income', 200)
            ->assertJsonPath('total_expense', 0)
            ->assertJsonPath('net_balance', 200);
    }

    public function test_the_database_refuses_a_second_entry_with_the_same_receipt_reference(): void
    {
        $unique = collect(Schema::getIndexes('transactions'))->contains(fn ($index) => $index['unique'] && $index['columns'] === ['receipt_reference']);
        $this->assertTrue($unique, 'transactions.receipt_reference has no unique index.');

        $orderId = $this->approvedOrder();
        $this->expectException(QueryException::class);
        Transaction::create([
            'organization_id' => $this->organization->id,
            'recorded_by' => $this->admin->school_id,
            'type' => 'income',
            'category' => 'Merchandise',
            'amount' => 100,
            'description' => 'Merchandise order ORD-'.$orderId,
            'transaction_date' => now(),
            'receipt_reference' => 'MERCH-ORD-'.$orderId,
        ]);
    }
}
