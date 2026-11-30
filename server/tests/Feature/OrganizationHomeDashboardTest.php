<?php

namespace Tests\Feature;

use App\Models\AcademicSemester;
use App\Models\AcademicYear;
use App\Models\AccountProfile;
use App\Models\Budget;
use App\Models\Event;
use App\Models\EventPersonnel;
use App\Models\FinancialForecast;
use App\Models\Merchandise;
use App\Models\Order;
use App\Models\Organization;
use App\Models\SboPosition;
use App\Models\Task;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * The organization homes read their numbers from /admin/dashboard and /officer/dashboard: the head sees the money,
 * what waits on someone and what is coming up; an officer sees their own work, and finance only where the position
 * and the ticked areas allow it.
 */
class OrganizationHomeDashboardTest extends TestCase
{
    use RefreshDatabase;

    private Organization $organization;

    private Organization $other;

    private User $admin;

    private User $treasurer;

    private User $publicInfo;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeaders(['Accept' => 'application/json']);

        $this->organization = Organization::factory()->create();
        $this->other = Organization::factory()->create();
        foreach (['Treasurer', 'Public Information Officer'] as $title) {
            SboPosition::create(['organization_id' => $this->organization->id, 'role' => 'SBO_OFFICER', 'title' => $title, 'is_active' => true]);
        }
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->organization->id]);
        $this->treasurer = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Treasurer']);
        $this->publicInfo = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Public Information Officer']);
    }

    private function ledger(Organization $organization, string $type, float $amount, ?int $budgetId = null): void
    {
        Transaction::create(['organization_id' => $organization->id, 'recorded_by' => $this->admin->school_id, 'type' => $type, 'category' => 'dues', 'amount' => $amount, 'description' => 'Entry', 'transaction_date' => now(), 'budget_id' => $budgetId]);
    }

    private function budget(Organization $organization, string $status, float $allocated, float $remaining): Budget
    {
        return Budget::create(['organization_id' => $organization->id, 'title' => 'Budget '.$status, 'allocated_amount' => $allocated, 'remaining_amount' => $remaining, 'warning_threshold' => 10, 'submission_status' => $status]);
    }

    private function order(Organization $organization, array $attributes): Order
    {
        $buyer = User::factory()->student()->create(['organization_id' => $organization->id]);

        return Order::factory()->create([
            'organization_id' => $organization->id, 'student_id' => $buyer->school_id, 'merchandise_id' => Merchandise::factory()->create(['organization_id' => $organization->id])->id,
            'status' => 'pending', 'payment_method' => 'gcash', 'officer_review_status' => 'pending', 'payment_proof_url' => null,
            'processed_by' => null, 'approved_by' => null, 'claimed_at' => null, ...$attributes,
        ]);
    }

    private function event(Organization $organization, array $attributes = []): Event
    {
        return Event::factory()->create(['organization_id' => $organization->id, 'created_by' => $this->admin->school_id, 'status' => 'approved', 'start_time' => now()->addDays(3), 'end_time' => now()->addDays(3)->addHours(2), ...$attributes]);
    }

    private function task(Organization $organization, User $assignee, array $attributes = []): Task
    {
        return Task::factory()->create(['organization_id' => $organization->id, 'created_by' => $this->admin->school_id, 'assigned_to' => $assignee->school_id, 'event_id' => null, 'status' => 'pending', 'deadline' => now()->addDays(10), ...$attributes]);
    }

    private function limitTo(User $officer, ?array $modules): User
    {
        AccountProfile::where('user_school_id', $officer->school_id)->where('organization_id', $this->organization->id)->update(['modules' => $modules]);

        return $officer->fresh();
    }

    public function test_the_head_sees_the_balance_and_only_approved_budget_spending(): void
    {
        $approved = $this->budget($this->organization, 'approved', 1000, 700);
        $this->budget($this->organization, 'pending_sao', 5000, 5000);
        $this->budget($this->other, 'approved', 9000, 9000);
        $this->ledger($this->organization, 'income', 400);
        $this->ledger($this->organization, 'expense', 300, $approved->id);
        $this->ledger($this->other, 'income', 8000);
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonPath('balance', 100)
            ->assertJsonPath('budget.allocated', 1000)
            ->assertJsonPath('budget.spent', 300)
            ->assertJsonPath('budget.remaining', 700);
    }

    public function test_the_budget_tile_counts_only_approved_budgets_of_the_selected_semester(): void
    {
        $year = AcademicYear::create(['label' => 'Current', 'starts_on' => now()->subMonths(8)->toDateString(), 'ends_on' => now()->addMonths(4)->toDateString(), 'is_current' => true]);
        $earlier = AcademicSemester::create(['academic_year_id' => $year->id, 'number' => 1, 'starts_on' => now()->subMonths(8)->toDateString(), 'ends_on' => now()->subMonths(4)->toDateString(), 'status' => 'completed']);
        AcademicSemester::create(['academic_year_id' => $year->id, 'number' => 2, 'starts_on' => now()->subMonths(3)->toDateString(), 'ends_on' => now()->addMonths(4)->toDateString(), 'status' => 'active']);

        $current = $this->budget($this->organization, 'approved', 1000, 700);
        $old = $this->budget($this->organization, 'approved', 4000, 100);
        $old->forceFill(['created_at' => now()->subMonths(6)])->save();
        $this->ledger($this->organization, 'expense', 300, $current->id);
        $this->ledger($this->organization, 'expense', 3900, $old->id);
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonPath('budget.allocated', 1000)
            ->assertJsonPath('budget.spent', 300)
            ->assertJsonPath('budget.remaining', 700);

        $this->getJson('/api/admin/dashboard', [AcademicSemester::PERIOD_HEADER => (string) $earlier->id])->assertOk()
            ->assertJsonPath('budget.allocated', 4000)
            ->assertJsonPath('budget.spent', 3900)
            ->assertJsonPath('budget.remaining', 100);
    }

    private function forecast(Organization $organization, string $period, array $attributes = []): FinancialForecast
    {
        return FinancialForecast::create(['organization_id' => $organization->id, 'forecast_period' => $period, 'predicted_income' => 500, 'predicted_expense' => 900, 'safe_spending_limit' => 106793, 'model_details' => ['engine' => 'php-fallback', 'risk' => 'stable'], ...$attributes]);
    }

    public function test_the_forecast_is_the_generated_one_for_next_month_when_this_month_has_none(): void
    {
        $this->travelTo(Carbon::parse('2026-12-01 10:00', 'Asia/Manila'));
        $this->ledger($this->organization, 'income', 5000);
        $this->forecast($this->organization, '2027-01');
        $this->forecast($this->organization, '2027-01', ['predicted_income' => 1, 'predicted_expense' => 1, 'model_details' => ['engine' => 'manual', 'risk' => 'stable']]);
        $this->forecast($this->organization, '2026-10', ['predicted_income' => 1, 'predicted_expense' => 1]);
        $this->forecast($this->other, '2027-01', ['predicted_income' => 1, 'predicted_expense' => 1]);
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonPath('forecast.period', '2027-01')
            ->assertJsonPath('forecast.risk', 'overspending')
            ->assertJsonPath('forecast.safe_spending_limit', 3680);
    }

    public function test_a_forecast_for_this_month_is_found_on_the_first_of_the_month(): void
    {
        $this->travelTo(Carbon::parse('2026-12-01 10:00', 'Asia/Manila'));
        $this->ledger($this->organization, 'income', 5000);
        $this->forecast($this->organization, '2026-12', ['predicted_income' => 2000, 'predicted_expense' => 1000]);
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonPath('forecast.period', '2026-12')
            ->assertJsonPath('forecast.risk', 'stable')
            ->assertJsonPath('forecast.safe_spending_limit', 4800);
    }

    public function test_the_safe_limit_is_the_one_the_allocation_panel_shows(): void
    {
        $this->travelTo(Carbon::parse('2026-12-01 10:00', 'Asia/Manila'));
        $this->ledger($this->organization, 'income', 5000);
        $this->forecast($this->organization, '2026-12', ['predicted_income' => 2000, 'predicted_expense' => 1000]);
        Sanctum::actingAs($this->admin);

        $preview = $this->getJson('/api/budgets/allocation-preview?amount=0')->assertOk()->json();
        $card = $this->getJson('/api/admin/dashboard')->assertOk()->json('forecast');

        $this->assertSame(4800.0, (float) $preview['safe_spending_limit']);
        $this->assertSame((float) $preview['safe_spending_limit'], (float) $card['safe_spending_limit']);
        $this->assertSame($preview['forecast_risk'], $card['risk']);
        $this->assertSame($preview['forecast_period'], $card['period']);
    }

    public function test_the_safe_limit_is_zero_like_the_allocation_panel_when_approved_budgets_hold_the_ledger_balance(): void
    {
        $this->travelTo(Carbon::parse('2026-12-01 10:00', 'Asia/Manila'));
        $this->ledger($this->organization, 'income', 1000);
        $this->budget($this->organization, 'approved', 1500, 1500);
        $this->forecast($this->organization, '2026-12');
        Sanctum::actingAs($this->admin);

        $preview = $this->getJson('/api/budgets/allocation-preview?amount=0')->assertOk()->json();
        $card = $this->getJson('/api/admin/dashboard')->assertOk()->json('forecast');

        $this->assertSame(0.0, (float) $preview['safe_spending_limit']);
        $this->assertSame(0.0, (float) $card['safe_spending_limit']);
        $this->assertSame('deficit', $card['risk']);
        $this->assertSame($preview['forecast_risk'], $card['risk']);
    }

    public function test_the_forecast_is_null_when_there_is_no_generated_one_for_this_or_next_month(): void
    {
        $this->travelTo(Carbon::parse('2026-12-01 10:00', 'Asia/Manila'));
        $this->forecast($this->organization, '2026-10');
        $this->forecast($this->organization, '2026-12', ['model_details' => ['engine' => 'manual', 'risk' => 'stable']]);
        $this->forecast($this->other, '2026-12');
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()->assertJsonPath('forecast', null);
    }

    public function test_the_head_counts_payments_waiting_on_an_officer_or_on_the_head(): void
    {
        $this->order($this->organization, ['payment_proof_url' => 'proof.png']);
        $this->order($this->organization, ['payment_method' => 'cash_on_claim']);
        $this->order($this->organization, ['officer_review_status' => 'approved', 'payment_proof_url' => 'proof.png']);
        $this->order($this->organization, []);
        $this->order($this->organization, ['status' => 'paid', 'officer_review_status' => 'approved', 'payment_proof_url' => 'proof.png']);
        $this->order($this->other, ['payment_proof_url' => 'proof.png']);
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()->assertJsonPath('payments_to_verify', 3);
    }

    public function test_the_head_sees_open_tasks_with_overdue_and_the_next_events(): void
    {
        $this->task($this->organization, $this->treasurer);
        $this->task($this->organization, $this->treasurer, ['status' => 'in_progress']);
        $this->task($this->organization, $this->treasurer, ['status' => 'overdue', 'deadline' => now()->subDay()]);
        $this->task($this->organization, $this->treasurer, ['status' => 'completed']);
        $this->task($this->other, $this->treasurer);
        $later = $this->event($this->organization, ['title' => 'Later', 'start_time' => now()->addDays(9), 'end_time' => now()->addDays(9)->addHours(2)]);
        $sooner = $this->event($this->organization, ['title' => 'Sooner']);
        $this->event($this->organization, ['title' => 'Over', 'start_time' => now()->subDays(2), 'end_time' => now()->subDays(2)->addHours(2)]);
        $this->event($this->organization, ['title' => 'Draft', 'status' => 'planning']);
        $this->event($this->other, ['title' => 'Foreign']);
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonPath('tasks.open', 3)
            ->assertJsonPath('tasks.overdue', 1)
            ->assertJsonPath('events.total', 2)
            ->assertJsonPath('events.items.0.id', $sooner->id)
            ->assertJsonPath('events.items.1.id', $later->id);
    }

    public function test_only_the_head_may_read_the_head_summary_and_only_an_officer_the_officer_one(): void
    {
        foreach ([$this->treasurer, User::factory()->student()->create(['organization_id' => $this->organization->id])] as $user) {
            Sanctum::actingAs($user);
            $this->getJson('/api/admin/dashboard')->assertForbidden();
        }
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/officer/dashboard')->assertForbidden();
    }

    public function test_an_officer_sees_only_their_own_tasks_due_soon_and_overdue(): void
    {
        $due = $this->task($this->organization, $this->publicInfo, ['title' => 'Print posters', 'deadline' => now()->addDay()]);
        $late = $this->task($this->organization, $this->publicInfo, ['title' => 'Send letters', 'status' => 'overdue', 'deadline' => now()->subDays(2)]);
        $this->task($this->organization, $this->publicInfo, ['title' => 'Far off', 'deadline' => now()->addDays(20)]);
        $this->task($this->organization, $this->publicInfo, ['title' => 'Done', 'status' => 'completed', 'deadline' => now()->subDay()]);
        $this->task($this->organization, $this->treasurer, ['title' => 'Not mine', 'deadline' => now()->addDay()]);
        Sanctum::actingAs($this->publicInfo);

        $response = $this->getJson('/api/officer/dashboard')->assertOk()
            ->assertJsonPath('tasks.open', 3)
            ->assertJsonPath('tasks.overdue', 1)
            ->assertJsonCount(2, 'tasks.due_soon');
        $this->assertSame([$late->id, $due->id], collect($response->json('tasks.due_soon'))->pluck('id')->all());
        $this->assertSame([true, false], collect($response->json('tasks.due_soon'))->pluck('overdue')->all());
    }

    public function test_an_officer_sees_the_upcoming_events_they_are_named_on_or_hold_a_task_for(): void
    {
        $named = $this->event($this->organization, ['title' => 'Named']);
        $tasked = $this->event($this->organization, ['title' => 'Tasked']);
        $this->event($this->organization, ['title' => 'Not theirs']);
        $finished = $this->event($this->organization, ['title' => 'Finished task']);
        EventPersonnel::create(['event_id' => $named->id, 'user_school_id' => $this->publicInfo->school_id, 'role_label' => 'Usher', 'assigned_by' => $this->admin->school_id]);
        $this->task($this->organization, $this->publicInfo, ['event_id' => $tasked->id]);
        $this->task($this->organization, $this->publicInfo, ['event_id' => $finished->id, 'status' => 'completed']);
        Sanctum::actingAs($this->publicInfo);

        $response = $this->getJson('/api/officer/dashboard')->assertOk()->assertJsonPath('events.total', 2);
        $this->assertEqualsCanonicalizing([$named->id, $tasked->id], collect($response->json('events.items'))->pluck('id')->all());
    }

    public function test_finance_numbers_reach_only_an_officer_whose_position_handles_finance(): void
    {
        $this->ledger($this->organization, 'income', 250);
        $this->order($this->organization, ['payment_proof_url' => 'proof.png']);
        $this->order($this->organization, ['officer_review_status' => 'approved', 'payment_proof_url' => 'proof.png']);

        Sanctum::actingAs($this->treasurer);
        $this->getJson('/api/officer/dashboard')->assertOk()
            ->assertJsonPath('finance.balance', 250)
            ->assertJsonPath('finance.payments_to_verify', 1);

        Sanctum::actingAs($this->publicInfo);
        $this->getJson('/api/officer/dashboard')->assertOk()->assertJsonPath('finance', null);
    }

    public function test_an_officer_limited_to_other_areas_gets_those_blocks_as_null(): void
    {
        $this->ledger($this->organization, 'income', 250);
        $this->order($this->organization, ['payment_proof_url' => 'proof.png']);
        $this->event($this->organization);

        Sanctum::actingAs($this->limitTo($this->treasurer, ['tasks']));
        $this->getJson('/api/officer/dashboard')->assertOk()
            ->assertJsonPath('events', null)
            ->assertJsonPath('finance.balance', null)
            ->assertJsonPath('finance.payments_to_verify', null)
            ->assertJsonPath('tasks.open', 0);

        Cache::flush();
        Sanctum::actingAs($this->limitTo($this->treasurer, ['finance', 'merchandise', 'events']));
        $this->getJson('/api/officer/dashboard')->assertOk()
            ->assertJsonPath('tasks', null)
            ->assertJsonPath('finance.balance', 250)
            ->assertJsonPath('finance.payments_to_verify', 1)
            ->assertJsonPath('events.total', 0);
    }
}
