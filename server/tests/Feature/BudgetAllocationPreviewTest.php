<?php

namespace Tests\Feature;

use App\Models\AcademicSemester;
use App\Models\AcademicYear;
use App\Models\ApprovalRequest;
use App\Models\Budget;
use App\Models\CashAdvance;
use App\Models\Event;
use App\Models\FinancialForecast;
use App\Models\Organization;
use App\Models\SboPosition;
use App\Models\Transaction;
use App\Models\User;
use App\Services\BudgetAdviceRules;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * The allocation recommendation shown on the Propose Budget form: deterministic BudgetAdviceRules over the OLS forecast,
 * the funds not yet allocated and the budgets waiting for approval, saved as a snapshot when the budget is proposed.
 */
class BudgetAllocationPreviewTest extends TestCase
{
    use RefreshDatabase;

    private Organization $organization;

    private Organization $other;

    private User $admin;

    private User $treasurer;

    private User $publicInfo;

    private User $departmentHead;

    private User $student;

    protected function setUp(): void
    {
        parent::setUp();
        config(['performance.api_cache.enabled' => false]);

        $this->organization = Organization::factory()->create();
        $this->other = Organization::factory()->create();
        foreach (['Treasurer', 'Public Information Officer'] as $title) {
            SboPosition::create(['organization_id' => $this->organization->id, 'role' => 'SBO_OFFICER', 'title' => $title, 'is_active' => true]);
        }

        $this->admin = User::factory()->admin()->create(['organization_id' => $this->organization->id]);
        $this->treasurer = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Treasurer']);
        $this->publicInfo = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Public Information Officer']);
        $this->departmentHead = User::factory()->departmentHead()->create(['organization_id' => $this->organization->id]);
        $this->student = User::factory()->student()->create(['organization_id' => $this->organization->id]);
    }

    private function ledger(string $type, float $amount, array $extra = [], ?Organization $organization = null): Transaction
    {
        return Transaction::create([
            'organization_id' => ($organization ?? $this->organization)->id,
            'recorded_by' => $this->admin->school_id,
            'type' => $type,
            'category' => 'general',
            'amount' => $amount,
            'description' => 'Test entry',
            'transaction_date' => now(),
            ...$extra,
        ]);
    }

    private function budget(string $status, float $allocated, ?Organization $organization = null): Budget
    {
        return Budget::create([
            'organization_id' => ($organization ?? $this->organization)->id,
            'title' => ucfirst($status).' budget',
            'allocated_amount' => $allocated,
            'remaining_amount' => $allocated,
            'warning_threshold' => 0,
            'submission_status' => $status,
        ]);
    }

    private function forecast(float $income, float $expense, ?Organization $organization = null): FinancialForecast
    {
        return FinancialForecast::create([
            'organization_id' => ($organization ?? $this->organization)->id,
            'forecast_period' => now('Asia/Manila')->startOfMonth()->format('Y-m'),
            'predicted_income' => $income,
            'predicted_expense' => $expense,
            'model_details' => ['engine' => 'php-fallback'],
        ]);
    }

    public function test_only_the_admin_and_a_finance_officer_can_read_the_preview(): void
    {
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();

        Sanctum::actingAs($this->treasurer);
        $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();

        Sanctum::actingAs($this->publicInfo);
        $this->getJson('/api/budgets/allocation-preview?amount=100')->assertForbidden();

        Sanctum::actingAs($this->departmentHead);
        $this->getJson('/api/budgets/allocation-preview?amount=100')->assertForbidden();

        Sanctum::actingAs($this->student);
        $this->getJson('/api/budgets/allocation-preview?amount=100')->assertForbidden();
    }

    public function test_the_amount_is_required_and_cannot_be_negative(): void
    {
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/budgets/allocation-preview')->assertUnprocessable()->assertJsonValidationErrors('amount');
        $this->getJson('/api/budgets/allocation-preview?amount=-5')->assertUnprocessable()->assertJsonValidationErrors('amount');
        $this->getJson('/api/budgets/allocation-preview?amount=abc')->assertUnprocessable()->assertJsonValidationErrors('amount');
    }

    public function test_an_event_of_another_organization_is_refused(): void
    {
        $own = Event::factory()->create(['organization_id' => $this->organization->id, 'created_by' => $this->admin->school_id]);
        $foreign = Event::factory()->create(['organization_id' => $this->other->id, 'created_by' => $this->admin->school_id]);

        Sanctum::actingAs($this->admin);

        $this->getJson('/api/budgets/allocation-preview?amount=100&event_id='.$own->id)->assertOk();
        $this->getJson('/api/budgets/allocation-preview?amount=100&event_id='.$foreign->id)->assertUnprocessable();
    }

    public function test_the_numbers_are_the_advisory_rules_applied_to_the_documented_inputs(): void
    {
        $approved = $this->budget('approved', 2000);
        $this->ledger('income', 10000);
        $this->ledger('expense', 1000, ['budget_id' => $approved->id]);
        $this->budget('pending_department_head', 500);
        $this->forecast(3000, 1000);

        // Ledger net 9000, less 1000 still left in the approved budget = 8000 not yet allocated; 500 is waiting for approval.
        $inputs = [
            'predicted_income' => 3000,
            'predicted_expense' => 1000,
            'current_available_budget' => 8000,
            'committed_expenses' => 500,
            'warning_threshold' => 0,
            'safety_ratio' => 0.8,
        ];
        $expected = BudgetAdviceRules::evaluate($inputs);

        Sanctum::actingAs($this->admin);
        $response = $this->getJson('/api/budgets/allocation-preview?amount=7000')->assertOk();

        foreach (['recommended_allocation', 'safe_spending_limit', 'reserve_amount'] as $key) {
            $this->assertEquals($expected[$key], $response->json($key), $key);
        }
        $this->assertSame($expected['forecast_risk'], $response->json('forecast_risk'));
        $this->assertSame($expected['overspending_risk'], $response->json('risk_level'));
        $this->assertSame('used', $response->json('forecast_status'));
        $this->assertSame(now('Asia/Manila')->startOfMonth()->format('Y-m'), $response->json('forecast_period'));
        foreach ($inputs as $key => $value) {
            $this->assertEquals($value, $response->json("inputs.$key"), $key);
        }
        $this->assertEquals(9000, $response->json('inputs.ledger_net_balance'));
        $this->assertEquals(1000, $response->json('inputs.released_remaining'));
        // 8000 + 3000 - 1000 - 500 = 9500 available; 80% of it is 7600, below the 8000 on hand.
        $this->assertEquals(7600, $response->json('recommended_allocation'));
        $this->assertEquals(400, $response->json('reserve_amount'));
    }

    public function test_the_gap_and_the_within_recommendation_flag_follow_the_proposed_amount(): void
    {
        $this->ledger('income', 1000);
        $this->forecast(0, 0);
        // Recommended is 80% of 1000.

        Sanctum::actingAs($this->admin);

        $this->getJson('/api/budgets/allocation-preview?amount=1000')->assertOk()
            ->assertJsonPath('proposed_amount', 1000)
            ->assertJsonPath('recommended_allocation', 800)
            ->assertJsonPath('gap', 200)
            ->assertJsonPath('within_recommendation', false);
        $this->getJson('/api/budgets/allocation-preview?amount=500')->assertOk()
            ->assertJsonPath('gap', -300)
            ->assertJsonPath('within_recommendation', true);
        $this->getJson('/api/budgets/allocation-preview?amount=800')->assertOk()
            ->assertJsonPath('gap', 0)
            ->assertJsonPath('within_recommendation', true);
    }

    public function test_only_approved_budgets_are_released_and_pending_ones_count_as_committed(): void
    {
        $this->ledger('income', 5000);
        $this->forecast(0, 0);
        Sanctum::actingAs($this->admin);

        $base = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(5000, $base->json('inputs.current_available_budget'));
        $this->assertEquals(0, $base->json('inputs.committed_expenses'));

        $this->budget('draft', 700);
        $this->budget('rejected', 800);
        $afterUnapproved = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(5000, $afterUnapproved->json('inputs.current_available_budget'));
        $this->assertEquals(0, $afterUnapproved->json('inputs.committed_expenses'));

        $this->budget('pending_department_head', 300);
        $this->budget('pending_sao', 200);
        $afterPending = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(5000, $afterPending->json('inputs.current_available_budget'));
        $this->assertEquals(500, $afterPending->json('inputs.committed_expenses'));
        $this->assertEquals(0.8 * (5000 - 500), $afterPending->json('safe_spending_limit'));

        $this->budget('approved', 1200);
        $afterApproved = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(3800, $afterApproved->json('inputs.current_available_budget'));
        $this->assertEquals(500, $afterApproved->json('inputs.committed_expenses'));
    }

    public function test_cash_advance_movements_do_not_count_as_funds(): void
    {
        $this->ledger('income', 5000);
        $release = $this->ledger('expense', 300);
        CashAdvance::create(['organization_id' => $this->organization->id, 'reference' => 'ADV-1', 'borrower_id' => $this->admin->school_id, 'amount' => 300, 'purpose' => 'Venue deposit', 'release_transaction_id' => $release->id]);
        $this->forecast(0, 0);

        Sanctum::actingAs($this->admin);
        $this->assertEquals(5000, $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk()->json('inputs.ledger_net_balance'));
    }

    public function test_another_organizations_ledger_budgets_and_forecast_are_not_read(): void
    {
        $this->ledger('income', 1000);
        $this->forecast(100, 50);
        $this->ledger('income', 90000, [], $this->other);
        $this->budget('approved', 40000, $this->other);
        $this->budget('pending_department_head', 30000, $this->other);
        $this->forecast(9999, 1, $this->other);

        Sanctum::actingAs($this->admin);
        $response = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();

        $this->assertEquals(1000, $response->json('inputs.ledger_net_balance'));
        $this->assertEquals(0, $response->json('inputs.committed_expenses'));
        $this->assertEquals(100, $response->json('inputs.predicted_income'));
        $this->assertEquals(50, $response->json('inputs.predicted_expense'));
    }

    public function test_without_a_forecast_the_status_is_missing_and_the_ledger_alone_drives_the_numbers(): void
    {
        $this->ledger('income', 1000);

        Sanctum::actingAs($this->admin);
        $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk()
            ->assertJsonPath('forecast_status', 'missing')
            ->assertJsonPath('forecast_period', null)
            ->assertJsonPath('recommended_allocation', 800);
    }

    public function test_the_snapshot_is_saved_on_the_budget_when_it_is_proposed(): void
    {
        $this->ledger('income', 10000);
        $this->forecast(0, 0);

        Sanctum::actingAs($this->admin);
        $preview = $this->getJson('/api/budgets/allocation-preview?amount=9000')->assertOk()->json();
        $id = $this->postJson('/api/budgets', ['title' => 'Sports Fest', 'allocated_amount' => 9000, 'warning_threshold' => 100])
            ->assertCreated()->json('id');

        $saved = Budget::findOrFail($id)->allocation_advice;
        $this->assertSame($preview, $saved);
        $this->assertEquals(9000, $saved['proposed_amount']);
        $this->assertEquals(8000, $saved['recommended_allocation']);
        $this->assertEquals(1000, $saved['gap']);
        $this->assertFalse($saved['within_recommendation']);

        // The next preview now sees the first proposal as committed, so the saved snapshot is not rewritten by it.
        $next = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(9000, $next->json('inputs.committed_expenses'));
        $this->assertEquals(0, Budget::findOrFail($id)->allocation_advice['inputs']['committed_expenses']);
    }

    public function test_an_officers_draft_carries_the_snapshot_too(): void
    {
        $this->ledger('income', 1000);

        Sanctum::actingAs($this->treasurer);
        $id = $this->postJson('/api/budgets', ['title' => 'Draft', 'allocated_amount' => 500, 'warning_threshold' => 50])
            ->assertCreated()->json('id');

        $this->assertEquals(800, Budget::findOrFail($id)->allocation_advice['recommended_allocation']);
    }

    public function test_the_department_head_review_summary_carries_the_snapshot_and_an_older_budget_carries_none(): void
    {
        $this->ledger('income', 1000);
        $older = $this->budget('pending_department_head', 400);

        Sanctum::actingAs($this->admin);
        $id = $this->postJson('/api/budgets', ['title' => 'Reviewed', 'allocated_amount' => 900, 'warning_threshold' => 50])
            ->assertCreated()->json('id');
        ApprovalRequest::create([
            'organization_id' => $this->organization->id, 'entity_type' => 'budget', 'entity_id' => $older->id,
            'requested_by' => $this->admin->id, 'required_role' => 'DEPARTMENT_HEAD',
        ]);

        Sanctum::actingAs($this->departmentHead);
        $rows = collect($this->getJson('/api/approval-requests?entity_type=budget&per_page=50')->assertOk()->json('data'))->keyBy('entity_id');

        $this->assertEquals(900, $rows[$id]['summary']['allocation_advice']['proposed_amount']);
        $this->assertEquals(400, $rows[$id]['summary']['allocation_advice']['inputs']['committed_expenses']);
        $this->assertNull($rows[$older->id]['summary']['allocation_advice']);
    }

    public function test_the_ledger_and_the_released_budgets_are_read_from_the_semester_picked_in_the_top_bar(): void
    {
        $year = AcademicYear::create(['label' => '2026-2027', 'starts_on' => '2026-08-01', 'ends_on' => '2027-12-31', 'is_current' => true]);
        AcademicSemester::create(['academic_year_id' => $year->id, 'number' => 1, 'starts_on' => '2026-08-01', 'ends_on' => '2026-12-31', 'status' => 'active']);
        $upcoming = AcademicSemester::create(['academic_year_id' => $year->id, 'number' => 2, 'starts_on' => '2027-01-01', 'ends_on' => '2027-05-31', 'status' => 'upcoming']);
        $this->forecast(0, 0);

        $this->ledger('income', 10000, ['transaction_date' => '2026-09-10 10:00:00']);
        $this->budget('approved', 4000)->update(['created_at' => '2026-09-01 08:00:00']);
        $this->ledger('income', 3000, ['transaction_date' => '2027-02-10 10:00:00']);
        $this->budget('approved', 500)->update(['created_at' => '2027-02-01 08:00:00']);

        Sanctum::actingAs($this->admin);

        $active = $this->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(10000, $active->json('inputs.ledger_net_balance'));
        $this->assertEquals(4000, $active->json('inputs.released_remaining'));
        $this->assertEquals(6000, $active->json('inputs.current_available_budget'));

        $planned = $this->withHeader(AcademicSemester::PERIOD_HEADER, (string) $upcoming->id)
            ->getJson('/api/budgets/allocation-preview?amount=100')->assertOk();
        $this->assertEquals(3000, $planned->json('inputs.ledger_net_balance'));
        $this->assertEquals(500, $planned->json('inputs.released_remaining'));
        $this->assertEquals(2500, $planned->json('inputs.current_available_budget'));
    }

    public function test_a_returned_budget_that_is_edited_and_resubmitted_carries_a_fresh_snapshot_without_counting_itself(): void
    {
        $this->ledger('income', 10000);
        $this->forecast(0, 0);
        $this->budget('pending_department_head', 400);

        Sanctum::actingAs($this->admin);
        $id = $this->postJson('/api/budgets', ['title' => 'Returned', 'allocated_amount' => 2000, 'warning_threshold' => 100])
            ->assertCreated()->json('id');
        Budget::whereKey($id)->update(['submission_status' => 'rejected']);

        $this->putJson("/api/budgets/{$id}", ['allocated_amount' => 3500])->assertOk();

        $saved = Budget::findOrFail($id);
        $this->assertSame('pending_department_head', $saved->submission_status);
        $this->assertEquals(3500, $saved->allocation_advice['proposed_amount']);
        $this->assertEquals(400, $saved->allocation_advice['inputs']['committed_expenses']);

        Sanctum::actingAs($this->departmentHead);
        $row = collect($this->getJson('/api/approval-requests?entity_type=budget&per_page=50')->assertOk()->json('data'))->firstWhere('entity_id', $id);
        $this->assertEquals(3500, $row['summary']['allocation_advice']['proposed_amount']);
    }

    public function test_a_budget_waiting_for_approval_is_advised_again_without_counting_itself_when_its_amount_changes(): void
    {
        $this->ledger('income', 10000);
        $this->forecast(0, 0);
        $this->budget('pending_department_head', 400);

        Sanctum::actingAs($this->admin);
        $id = $this->postJson('/api/budgets', ['title' => 'Waiting', 'allocated_amount' => 2000, 'warning_threshold' => 100])
            ->assertCreated()->json('id');

        $this->putJson("/api/budgets/{$id}", ['allocated_amount' => 2600])->assertOk();

        $advice = Budget::findOrFail($id)->allocation_advice;
        $this->assertEquals(2600, $advice['proposed_amount']);
        $this->assertEquals(400, $advice['inputs']['committed_expenses']);
        $this->assertEquals(2600 - $advice['recommended_allocation'], $advice['gap']);
    }

    public function test_an_approved_budget_that_is_edited_is_advised_again_without_holding_its_own_funds(): void
    {
        $this->ledger('income', 10000);
        $this->forecast(0, 0);
        $approved = $this->budget('approved', 4000);

        Sanctum::actingAs($this->admin);
        $this->putJson("/api/budgets/{$approved->id}", ['allocated_amount' => 5000])->assertOk();

        $saved = Budget::findOrFail($approved->id);
        $this->assertSame('pending_department_head', $saved->submission_status);
        $this->assertEquals(5000, $saved->allocation_advice['proposed_amount']);
        $this->assertEquals(0, $saved->allocation_advice['inputs']['released_remaining']);
        $this->assertEquals(10000, $saved->allocation_advice['inputs']['current_available_budget']);
    }

    public function test_a_budget_proposed_with_an_event_carries_the_snapshot_for_the_approver(): void
    {
        $this->ledger('income', 10000);
        $this->forecast(0, 0);
        $this->budget('pending_department_head', 400);

        Sanctum::actingAs($this->admin);
        $eventId = $this->postJson('/api/events', [
            'title' => 'Foundation Day',
            'start_time' => now()->addWeek()->toDateTimeString(),
            'end_time' => now()->addWeek()->addHours(2)->toDateTimeString(),
            'requires_budget' => true,
            'planning_details' => ['proposed_budget_amount' => 3000, 'budget_warning_threshold' => 100, 'budget_notes' => 'Food and sound system'],
        ])->assertCreated()->json('id');

        $budget = Budget::where('event_id', $eventId)->firstOrFail();
        $advice = $budget->allocation_advice;
        $this->assertEquals(3000, $advice['proposed_amount']);
        $this->assertEquals(400, $advice['inputs']['committed_expenses']);
        $this->assertEquals(10000, $advice['inputs']['ledger_net_balance']);

        Sanctum::actingAs($this->departmentHead);
        $row = collect($this->getJson('/api/approval-requests?entity_type=budget&per_page=50')->assertOk()->json('data'))->firstWhere('entity_id', $budget->id);
        $this->assertEquals(3000, $row['summary']['allocation_advice']['proposed_amount']);
    }

    public function test_an_officers_draft_that_is_edited_and_then_submitted_carries_the_snapshot_taken_at_submit(): void
    {
        $this->ledger('income', 10000);
        $this->forecast(0, 0);

        Sanctum::actingAs($this->treasurer);
        $id = $this->postJson('/api/budgets', ['title' => 'Draft', 'allocated_amount' => 500, 'warning_threshold' => 50])
            ->assertCreated()->json('id');
        $this->putJson("/api/budgets/{$id}", ['allocated_amount' => 900])->assertOk();

        // Funds changed while the draft sat unsent, so the snapshot must be the one taken when it is sent.
        $this->ledger('income', 5000);

        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/budgets/{$id}/submit")->assertOk();

        $advice = Budget::findOrFail($id)->allocation_advice;
        $this->assertEquals(900, $advice['proposed_amount']);
        $this->assertEquals(15000, $advice['inputs']['ledger_net_balance']);
        $this->assertEquals(0, $advice['inputs']['committed_expenses']);
        $this->assertEquals(12000, $advice['recommended_allocation']);
    }
}
