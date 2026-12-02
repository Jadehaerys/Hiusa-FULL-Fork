<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Merchandise;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** A claim token releases its order once; later attempts, by anyone, change nothing. */
class MerchandiseClaimOnceTest extends TestCase
{
    use RefreshDatabase;

    private Organization $organization;

    private User $buyer;

    private User $officer;

    private Merchandise $item;

    protected function setUp(): void
    {
        parent::setUp();

        $this->organization = Organization::factory()->create();
        $this->buyer = User::factory()->student()->create(['organization_id' => $this->organization->id]);
        $this->officer = User::factory()->officer()->create(['organization_id' => $this->organization->id]);
        $this->item = Merchandise::factory()->create(['organization_id' => $this->organization->id]);
    }

    private function paidOrder(string $token): Order
    {
        return Order::create([
            'organization_id' => $this->organization->id, 'student_id' => $this->buyer->school_id,
            'merchandise_id' => $this->item->id, 'quantity' => 1, 'unit_price' => 75,
            'total_price' => 75, 'status' => 'paid', 'payment_method' => 'cash',
            'claim_token' => $token, 'approved_by' => $this->officer->school_id,
        ]);
    }

    private function claim(User $officer, string $token)
    {
        $this->app['auth']->forgetGuards();
        Sanctum::actingAs($officer);

        return $this->postJson('/api/orders/claim', ['claim_token' => $token]);
    }

    public function test_a_token_claims_its_order_once_and_every_repeat_changes_nothing(): void
    {
        $order = $this->paidOrder('ONCEONLY0000001');
        $second = User::factory()->officer()->create(['organization_id' => $this->organization->id]);

        $this->claim($this->officer, $order->claim_token)->assertOk()->assertJsonPath('status', 'claimed');
        $claimed = $order->fresh();
        $this->assertSame('claimed', $claimed->status);
        $this->assertSame(1, AuditLog::where('record_type', Order::class)->where('record_id', $order->id)->where('action', 'claimed')->count());
        $this->assertSame(1, Notification::where('reference_type', Order::class)->where('reference_id', $order->id)->where('title', 'Order released')->count());

        // The same officer, a second officer and a lower-case copy of the token all meet the same refusal.
        $this->claim($this->officer, $order->claim_token)->assertStatus(409);
        $this->claim($second, $order->claim_token)->assertStatus(409);
        $this->claim($second, strtolower($order->claim_token))->assertStatus(409);

        $after = $order->fresh();
        $this->assertSame('claimed', $after->status);
        $this->assertEquals($claimed->claimed_at, $after->claimed_at);
        $this->assertSame($claimed->claim_verified_by, $after->claim_verified_by);
        $this->assertSame(1, AuditLog::where('record_type', Order::class)->where('record_id', $order->id)->where('action', 'claimed')->count());
        $this->assertSame(1, Notification::where('reference_type', Order::class)->where('reference_id', $order->id)->where('title', 'Order released')->count());
    }

    public function test_the_database_refuses_a_second_order_with_the_same_token(): void
    {
        $this->paidOrder('SHAREDTOKEN0001');

        $this->expectException(QueryException::class);
        $this->paidOrder('SHAREDTOKEN0001');
    }

    public function test_an_officer_of_another_organization_cannot_claim_the_token_and_the_order_stays_paid(): void
    {
        $order = $this->paidOrder('FOREIGNCLAIM0001');
        $foreign = User::factory()->officer()->create(['organization_id' => Organization::factory()->create()->id]);

        $this->claim($foreign, $order->claim_token)->assertNotFound();

        $this->assertSame('paid', $order->fresh()->status);
        $this->assertNull($order->fresh()->claimed_at);
        $this->assertSame(0, AuditLog::where('record_type', Order::class)->where('record_id', $order->id)->count());
    }
}
