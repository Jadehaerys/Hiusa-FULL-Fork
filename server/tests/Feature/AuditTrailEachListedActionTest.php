<?php

namespace Tests\Feature;

use App\Models\ApprovalRequest;
use App\Models\AuditLog;
use App\Models\Event;
use App\Models\Merchandise;
use App\Models\Order;
use App\Models\Organization;
use App\Models\SboPosition;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * The audit trail records the kinds of action the requirements list: account management, approval actions,
 * financial transactions, AI-assisted operations, task assignments and merchandise processing. Each test performs
 * one action through the API and checks that exactly one audit entry with the expected module and action is
 * written for that record, by the person who did it.
 */
class AuditTrailEachListedActionTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    private Organization $organization;

    private User $admin;

    private User $student;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        config(['performance.api_cache.enabled' => false]);
        $this->organization = Organization::factory()->withGcashQr()->create();
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->organization->id]);
        $this->student = User::factory()->student()->create(['organization_id' => $this->organization->id]);
    }

    /** The audit rows the action wrote, as a collection. */
    private function recorded(callable $action): Collection
    {
        $last = (int) AuditLog::max('id');
        $action();

        return AuditLog::where('id', '>', $last)->get();
    }

    private function assertOneEntry(Collection $rows, string $module, string $action, int|string $recordId, User $actor): void
    {
        $matching = $rows->where('module', $module)->where('action', $action)->where('record_id', $recordId);
        $this->assertCount(1, $matching, "expected one {$module}.{$action} for record {$recordId}, got: ".$rows->map(fn (AuditLog $row) => "{$row->module}.{$row->action}#{$row->record_id}")->implode(', '));
        $this->assertSame($actor->school_id, (int) $matching->first()->user_id);
        $this->assertSame($this->organization->id, (int) $matching->first()->organization_id);
    }

    public function test_account_management_edit_writes_one_entry(): void
    {
        $colleague = User::factory()->admin()->create(['organization_id' => $this->organization->id, 'position_title' => 'Secretary']);
        SboPosition::create(['organization_id' => $this->organization->id, 'role' => 'ADMIN', 'title' => 'Vice President - Internal', 'is_active' => true]);
        Sanctum::actingAs($this->admin);

        $rows = $this->recorded(fn () => $this->putJson('/api/users/'.$colleague->school_id, [
            'first_name' => 'Edited', 'role' => 'ADMIN', 'position_title' => 'Vice President - Internal',
        ])->assertOk());

        $this->assertOneEntry($rows, 'users', 'updated', $colleague->school_id, $this->admin);
    }

    public function test_account_management_password_reset_writes_one_entry(): void
    {
        config(['mail.default' => 'log', 'app.frontend_url' => 'https://hiusa.example.test']);
        Mail::fake();
        Sanctum::actingAs($this->admin);

        $rows = $this->recorded(fn () => $this->postJson("/api/users/{$this->student->school_id}/password-reset")->assertOk());

        $this->assertOneEntry($rows, 'users', 'member_password_reset_initiated', $this->student->school_id, $this->admin);
    }

    public function test_an_approval_decision_writes_one_entry(): void
    {
        $departmentHead = User::factory()->departmentHead()->create(['organization_id' => $this->organization->id]);
        Sanctum::actingAs($this->admin);
        $budgetId = $this->postJson('/api/budgets', ['title' => 'Summit Budget', 'allocated_amount' => 1000, 'warning_threshold' => 200])->assertCreated()->json('id');
        $approval = ApprovalRequest::where('entity_type', 'budget')->where('entity_id', $budgetId)->where('required_role', 'DEPARTMENT_HEAD')->firstOrFail();
        Sanctum::actingAs($departmentHead);

        $rows = $this->recorded(fn () => $this->patchJson('/api/approval-requests/'.$approval->id, ['status' => 'approved'])->assertOk());

        $this->assertOneEntry($rows, 'approvals', 'reviewed_approved', $approval->id, $departmentHead);
    }

    public function test_recording_a_financial_transaction_writes_one_entry(): void
    {
        Sanctum::actingAs($this->admin);

        $id = null;
        $rows = $this->recorded(function () use (&$id) {
            $id = $this->postTransaction(['type' => 'income', 'amount' => '250.00', 'category' => 'Dues', 'description' => 'Membership dues', 'transaction_date' => now()->toDateString()])
                ->assertCreated()->json('id');
        });

        $this->assertOneEntry($rows, 'financial_ledger', 'created', $id, $this->admin);
    }

    public function test_generating_a_forecast_writes_one_entry(): void
    {
        Sanctum::actingAs($this->admin);

        $id = null;
        $rows = $this->recorded(function () use (&$id) {
            $id = $this->postJson('/api/forecasts/generate', ['months' => 6])->assertCreated()->json('id');
        });

        $this->assertOneEntry($rows, 'financial_forecasts', 'generated', $id, $this->admin);
    }

    public function test_an_ai_planning_workflow_writes_one_entry_when_generated_confirmed_and_discarded(): void
    {
        config(['services.groq.key' => 'test-groq-key']);
        $event = Event::factory()->create([
            'organization_id' => $this->organization->id, 'created_by' => $this->admin->school_id, 'status' => 'planning',
            'start_time' => now()->addDays(30), 'end_time' => now()->addDays(30)->addHours(3),
        ]);
        $officers = [];
        foreach (['Business Manager', 'President'] as $position) {
            SboPosition::create(['organization_id' => $this->organization->id, 'role' => 'SBO_OFFICER', 'title' => $position, 'is_active' => true]);
            $officers[] = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'account_status' => 'active', 'position_title' => $position]);
        }
        $task = fn (string $key, string $title, string $phase, ?string $dependsOn, string $deadline) => [
            'key' => $key, 'title' => $title, 'description' => 'Prepare the work.', 'phase' => $phase, 'priority' => 'high',
            'deadline' => $deadline, 'depends_on_key' => $dependsOn, 'recommended_role' => 'Business Manager',
        ];
        $workflow = [
            'overview' => 'Prepare and operate the event using verified requirements.',
            'preparation_phases' => ['Confirm scope', 'Prepare logistics', 'Close records'],
            'timeline' => ['Approve scope', 'Set up the venue', 'Reconcile records'],
            'resources' => ['Registration materials', 'Venue equipment'],
            'logistics' => ['Confirm room access', 'Assign setup owners'],
            'risks' => ['Supplier delay'],
            'scheduling_conflicts' => [],
            'tasks' => [
                $task('scope', 'Confirm event scope', 'pre_event', null, $event->start_time->copy()->subDays(10)->toISOString()),
                $task('setup', 'Complete venue logistics setup', 'event_day', 'scope', $event->start_time->copy()->addHour()->toISOString()),
                $task('close', 'Document event closeout', 'post_event', 'setup', $event->end_time->copy()->addDay()->toISOString()),
            ],
        ];
        Http::fake(['*' => Http::response(['model' => 'test-model', 'output_text' => json_encode($workflow)])]);
        Sanctum::actingAs($this->admin);

        $draft = null;
        $rows = $this->recorded(function () use (&$draft, $event) {
            $draft = $this->postJson("/api/events/{$event->id}/generate-plan", ['requirements' => 'Create an editable workflow.'])->assertCreated();
        });
        $this->assertOneEntry($rows, 'ai_workflows', 'workflow_generated', $event->id, $this->admin);

        // Handed out alternately so no officer goes over the open-task limit, whatever the ranking was.
        $tasks = array_map(fn (array $row, int $index) => [...$row, 'assigned_to' => $officers[$index % 2]->school_id], $draft->json('workflow.tasks'), array_keys($draft->json('workflow.tasks')));
        $rows = $this->recorded(fn () => $this->postJson("/api/events/{$event->id}/workflows/{$draft->json('ai_output.id')}/confirm", ['tasks' => $tasks])->assertCreated());
        $this->assertOneEntry($rows, 'ai_workflows', 'workflow_confirmed', $event->id, $this->admin);

        // A confirmed event takes no second draft, so the discard is on another event.
        $other = Event::factory()->create([
            'organization_id' => $this->organization->id, 'created_by' => $this->admin->school_id, 'status' => 'planning',
            'start_time' => now()->addDays(30), 'end_time' => now()->addDays(30)->addHours(3),
        ]);
        $second = $this->postJson("/api/events/{$other->id}/generate-plan", ['requirements' => 'A second draft.'])->assertCreated();
        $rows = $this->recorded(fn () => $this->patchJson("/api/events/{$other->id}/workflows/{$second->json('ai_output.id')}/discard")->assertOk());
        $this->assertOneEntry($rows, 'ai_workflows', 'workflow_discarded', $other->id, $this->admin);
    }

    public function test_assigning_a_task_writes_one_entry(): void
    {
        $treasurer = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Treasurer', 'account_status' => 'active']);
        SboPosition::create(['organization_id' => $this->organization->id, 'role' => 'SBO_OFFICER', 'title' => 'Treasurer', 'is_active' => true]);
        Http::fake(['*' => fn () => throw new ConnectionException('Connection refused')]);
        Sanctum::actingAs($this->admin);

        $id = null;
        $rows = $this->recorded(function () use (&$id, $treasurer) {
            $id = $this->postJson('/api/tasks', [
                'title' => 'Prepare the budget liquidation report', 'assigned_to' => $treasurer->school_id, 'deadline' => now()->addWeek(), 'status' => 'pending',
            ])->assertCreated()->json('id');
        });

        $this->assertOneEntry($rows, 'task_delegation', 'task_delegated', $id, $this->admin);
    }

    public function test_each_merchandise_step_writes_one_entry(): void
    {
        $item = Merchandise::factory()->create(['organization_id' => $this->organization->id, 'is_active' => true, 'stock_quantity' => 10, 'price' => '100.00']);

        // Placing an order.
        Sanctum::actingAs($this->student);
        $orderId = null;
        $rows = $this->recorded(function () use (&$orderId, $item) {
            $orderId = $this->postJson('/api/orders', ['merchandise_id' => $item->id, 'quantity' => 1, 'payment_method' => 'cash'])->assertCreated()->json('id');
        });
        $this->assertOneEntry($rows, 'orders', 'created', $orderId, $this->student);

        // Submitting the proof of payment.
        $rows = $this->recorded(fn () => $this->post("/api/orders/{$orderId}/payment", [
            'payment_reference' => '7777777777777',
            'payment_proof' => UploadedFile::fake()->createWithContent('proof.png', base64_decode(self::PNG)),
        ], ['Accept' => 'application/json'])->assertOk());
        $this->assertOneEntry($rows, 'orders', 'payment_submitted', $orderId, $this->student);

        // Approving the payment.
        Sanctum::actingAs($this->admin);
        $rows = $this->recorded(fn () => $this->patchJson("/api/orders/{$orderId}/status", ['status' => 'paid'])->assertOk());
        $this->assertOneEntry($rows, 'orders', 'payment_approved_admin_bypass', $orderId, $this->admin);

        // Releasing the order against its claim token.
        $rows = $this->recorded(fn () => $this->postJson('/api/orders/claim', ['claim_token' => Order::findOrFail($orderId)->claim_token])->assertOk());
        $this->assertOneEntry($rows, 'orders', 'claimed', $orderId, $this->admin);

        // A buyer cancelling a second order.
        Sanctum::actingAs($this->student);
        $second = $this->postJson('/api/orders', ['merchandise_id' => $item->id, 'quantity' => 1, 'payment_method' => 'cash'])->assertCreated()->json('id');
        $rows = $this->recorded(fn () => $this->patchJson("/api/orders/{$second}/cancel")->assertOk());
        $this->assertOneEntry($rows, 'orders', 'cancelled_by_buyer', $second, $this->student);
    }
}
