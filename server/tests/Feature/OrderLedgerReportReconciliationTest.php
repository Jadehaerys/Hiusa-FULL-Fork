<?php

namespace Tests\Feature;

use App\Models\Merchandise;
use App\Models\Order;
use App\Models\Organization;
use App\Models\Transaction;
use App\Models\User;
use App\Services\OrderFulfillmentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * For one period the approved order payments, the ledger entries and the financial report agree: each approved
 * payment is one ledger entry and one line of the report, and the three totals are the same figure. Orders that
 * were never approved (rejected, still pending, lapsed unpaid) appear in none of them, and a lapsed order gives
 * its stock back.
 */
class OrderLedgerReportReconciliationTest extends TestCase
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

    private function place(): int
    {
        Sanctum::actingAs($this->student);

        return $this->postJson('/api/orders', ['merchandise_id' => $this->item->id, 'quantity' => 1, 'payment_method' => 'cash'])
            ->assertCreated()->json('id');
    }

    private function submitProof(int $orderId): void
    {
        Sanctum::actingAs($this->student);
        $this->post("/api/orders/{$orderId}/payment", [
            'payment_reference' => str_pad((string) (++$this->references), 13, '7', STR_PAD_LEFT),
            'payment_proof' => UploadedFile::fake()->createWithContent('proof.png', base64_decode(self::PNG)),
        ], ['Accept' => 'application/json'])->assertOk();
    }

    private function review(int $orderId, string $status): void
    {
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/orders/{$orderId}/status", ['status' => $status, 'review_remarks' => 'Reviewed.'])->assertOk();
    }

    public function test_approved_payments_match_the_ledger_and_the_report_once_each_for_the_same_period(): void
    {
        // Two approved by proof (one of them claimed afterwards), one settled through an invoice.
        $approvedByProof = $this->place();
        $this->submitProof($approvedByProof);
        $this->review($approvedByProof, 'paid');
        $this->postJson('/api/orders/claim', ['claim_token' => Order::findOrFail($approvedByProof)->claim_token])->assertOk();
        $approvedAndLeft = $this->place();
        $this->submitProof($approvedAndLeft);
        $staleCopy = Order::findOrFail($approvedAndLeft);
        $this->review($approvedAndLeft, 'paid');
        $viaInvoice = $this->place();
        Sanctum::actingAs($this->admin);
        $invoice = $this->postJson('/api/invoices', [
            'student_id' => $this->student->school_id, 'description' => 'Reserved shirt', 'amount_due' => '100.00', 'order_id' => $viaInvoice,
        ])->assertCreated()->json();
        $this->postJson("/api/invoices/{$invoice['id']}/payments", ['amount' => '100.00'])->assertOk()->assertJsonPath('status', 'paid');
        $approved = [$approvedByProof, $approvedAndLeft, $viaInvoice];

        // Three that must never reach the books: rejected, submitted and waiting, and lapsed with no payment.
        $rejected = $this->place();
        $this->submitProof($rejected);
        $this->review($rejected, 'cancelled');
        $waiting = $this->place();
        $this->submitProof($waiting);
        $lapsed = $this->place();
        Order::whereKey($lapsed)->update(['created_at' => now()->subDays(Order::unpaidExpiryDays() + 1)]);
        $this->artisan('orders:expire-unpaid')->expectsOutput('Cancelled 1 unpaid order(s).')->assertSuccessful();
        $this->assertSame('cancelled', Order::findOrFail($lapsed)->status);
        $this->assertSame('pending', Order::findOrFail($waiting)->status);

        // A repeated approval, through the service with a copy loaded before the first approval, must add nothing anywhere.
        app(OrderFulfillmentService::class)->approvePayment($staleCopy, $this->admin);

        // Order payments: the total of the orders that are approved, and the entry each one points to.
        $orders = Order::whereIn('id', $approved)->get();
        $this->assertSame(['claimed', 'paid', 'paid'], $orders->pluck('status')->sort()->values()->all());
        $orderTotal = (float) $orders->sum('total_price');
        $entryIds = $orders->pluck('transaction_id')->all();
        $this->assertSame(300.0, $orderTotal);
        $this->assertCount(3, array_unique(array_filter($entryIds)), 'each approved order has its own ledger entry');
        foreach ([$rejected, $waiting, $lapsed] as $unapproved) {
            $this->assertNull(Order::findOrFail($unapproved)->transaction_id);
        }

        // Ledger: exactly those entries, income, and the same total.
        $ledger = Transaction::where('organization_id', $this->organization->id)->get();
        $this->assertSame(collect($entryIds)->sort()->values()->all(), $ledger->pluck('id')->sort()->values()->all());
        $this->assertSame(['income'], $ledger->pluck('type')->unique()->values()->all());
        $this->assertSame($orderTotal, (float) $ledger->sum('amount'));
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/transactions/summary')->assertOk()->assertJsonPath('total_income', 300)->assertJsonPath('total_expense', 0);

        // Report for the same period: the same entries, each once, and the same total.
        $report = $this->postJson('/api/financial-reports/generate', [
            'report_type' => 'monthly',
            'signatories' => ['treasurer' => 'T', 'president' => 'P', 'adviser' => 'A', 'sbo_adviser' => 'S'],
        ])->assertCreated();
        $report->assertJsonPath('totals.income', 300)->assertJsonPath('totals.expense', 0);
        $listed = collect($report->json('transactions'))->pluck('id');
        $this->assertCount(3, $listed);
        $this->assertSame($listed->sort()->values()->all(), $listed->unique()->sort()->values()->all());
        $this->assertSame(collect($entryIds)->sort()->values()->all(), $listed->sort()->values()->all());
        $this->assertSame($listed->sort()->values()->all(), collect($report->json('report.source_transaction_ids'))->sort()->values()->all());

        // The lapsed, rejected and cancelled orders gave their stock back; the four still held keep theirs.
        $this->assertSame(10 - 4, $this->item->fresh()->stock_quantity);

        // The project's own reconciliation command agrees.
        $code = Artisan::call('ledger:reconcile', ['--organization' => [$this->organization->id]]);
        $output = Artisan::output();
        $this->assertSame(0, $code, $output);
        $this->assertStringContainsString('PASS       Approved orders link to one ledger entry for the full price: 3 passed, 0 failed', $output);
    }
}
