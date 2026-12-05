<?php

namespace Tests\Feature;

use App\Models\AccountProfile;
use App\Models\Budget;
use App\Models\Event;
use App\Models\EventPersonnel;
use App\Models\Organization;
use App\Models\SboPosition;
use App\Models\Task;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * The Graphs view of the organization homes: opt in with ?graphs=1, six calendar months ending with the current one,
 * the organization's own numbers only, and a block null exactly where the Overview's block is null.
 */
class AdminDashboardGraphsTest extends TestCase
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
        $this->travelTo(Carbon::parse('2026-12-15 10:00', 'Asia/Manila'));

        $this->organization = Organization::factory()->create();
        $this->other = Organization::factory()->create();
        foreach (['Treasurer', 'Public Information Officer'] as $title) {
            SboPosition::create(['organization_id' => $this->organization->id, 'role' => 'SBO_OFFICER', 'title' => $title, 'is_active' => true]);
        }
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->organization->id]);
        $this->treasurer = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Treasurer']);
        $this->publicInfo = User::factory()->officer()->create(['organization_id' => $this->organization->id, 'position_title' => 'Public Information Officer']);
    }

    private function ledger(Organization $organization, string $type, float $amount, string $date, string $category = 'dues', ?int $budgetId = null, array $attributes = []): Transaction
    {
        return Transaction::create(['organization_id' => $organization->id, 'recorded_by' => $this->admin->school_id, 'type' => $type, 'category' => $category, 'amount' => $amount, 'description' => 'Entry', 'transaction_date' => $date, 'budget_id' => $budgetId, ...$attributes]);
    }

    private function budget(string $status, float $allocated, string $title = 'Budget'): Budget
    {
        return Budget::create(['organization_id' => $this->organization->id, 'title' => $title, 'allocated_amount' => $allocated, 'remaining_amount' => $allocated, 'warning_threshold' => 10, 'submission_status' => $status]);
    }

    private function event(array $attributes = []): Event
    {
        return Event::factory()->create(['organization_id' => $this->organization->id, 'created_by' => $this->admin->school_id, 'status' => 'approved', 'start_time' => '2026-12-10 09:00:00', 'end_time' => '2026-12-10 11:00:00', ...$attributes]);
    }

    private function task(User $assignee, array $attributes = []): Task
    {
        return Task::factory()->create(['organization_id' => $this->organization->id, 'created_by' => $this->admin->school_id, 'assigned_to' => $assignee->school_id, 'event_id' => null, 'status' => 'pending', 'deadline' => '2027-01-20 00:00:00', ...$attributes]);
    }

    private function limitTo(User $officer, ?array $modules): User
    {
        AccountProfile::where('user_school_id', $officer->school_id)->where('organization_id', $this->organization->id)->update(['modules' => $modules]);

        return $officer->fresh();
    }

    public function test_the_admin_gets_six_months_of_their_own_organization_oldest_first_and_zero_filled(): void
    {
        $this->ledger($this->organization, 'income', 500, '2026-12-02 08:00:00');
        $this->ledger($this->organization, 'expense', 120.5, '2026-12-03 08:00:00');
        $this->ledger($this->organization, 'income', 300, '2026-10-20 08:00:00');
        $this->ledger($this->organization, 'income', 9999, '2026-06-30 08:00:00');
        $this->ledger($this->other, 'income', 7777, '2026-12-04 08:00:00');
        Sanctum::actingAs($this->admin);

        $response = $this->getJson('/api/admin/dashboard?graphs=1')->assertOk();

        $this->assertSame([
            ['period' => '2026-07', 'income' => 0, 'expense' => 0],
            ['period' => '2026-08', 'income' => 0, 'expense' => 0],
            ['period' => '2026-09', 'income' => 0, 'expense' => 0],
            ['period' => '2026-10', 'income' => 300, 'expense' => 0],
            ['period' => '2026-11', 'income' => 0, 'expense' => 0],
            ['period' => '2026-12', 'income' => 500, 'expense' => 120.5],
        ], collect($response->json('graphs.finance.by_month'))->map(fn ($row) => [...$row, 'income' => $row['income'] + 0, 'expense' => $row['expense'] + 0])->all());
        $this->assertSame([['category' => 'dues', 'total' => 800]], collect($response->json('graphs.finance.income_by_category'))->map(fn ($row) => [...$row, 'total' => $row['total'] + 0])->all());
    }

    public function test_an_archived_transaction_is_not_in_the_graphs(): void
    {
        $this->ledger($this->organization, 'income', 500, '2026-12-02 08:00:00');
        $this->ledger($this->organization, 'income', 4000, '2026-12-02 09:00:00', attributes: ['archived_at' => now()]);
        Sanctum::actingAs($this->admin);

        $response = $this->getJson('/api/admin/dashboard?graphs=1')->assertOk();

        $this->assertEquals(500, collect($response->json('graphs.finance.by_month'))->last()['income']);
        $this->assertEquals(500, collect($response->json('graphs.finance.income_by_category'))->sum('total'));
    }

    public function test_income_categories_fold_to_five_plus_other(): void
    {
        foreach ([['a', 700], ['b', 600], ['c', 500], ['d', 400], ['e', 300], ['f', 200], ['g', 100]] as [$category, $amount]) {
            $this->ledger($this->organization, 'income', $amount, '2026-12-02 08:00:00', $category);
        }
        $this->ledger($this->organization, 'expense', 5000, '2026-12-02 08:00:00', 'supplies');
        Sanctum::actingAs($this->admin);

        $categories = collect($this->getJson('/api/admin/dashboard?graphs=1')->assertOk()->json('graphs.finance.income_by_category'));

        $this->assertSame(['a', 'b', 'c', 'd', 'e', 'Other'], $categories->pluck('category')->all());
        $this->assertEquals(300, $categories->last()['total']);
    }

    public function test_only_the_approved_budget_is_listed_with_what_it_spent(): void
    {
        $approved = $this->budget('approved', 1000, 'Approved one');
        $this->budget('pending_sao', 5000, 'Pending one');
        $this->budget('rejected', 8000, 'Rejected one');
        $this->ledger($this->organization, 'expense', 250, '2026-12-02 08:00:00', 'supplies', $approved->id);
        $this->ledger($this->organization, 'expense', 50, '2026-12-03 08:00:00', 'supplies', $approved->id, ['archived_at' => now()]);
        Sanctum::actingAs($this->admin);

        $response = $this->getJson('/api/admin/dashboard?graphs=1')->assertOk()
            ->assertJsonCount(1, 'graphs.finance.budgets')
            ->assertJsonPath('graphs.finance.budgets.0.id', $approved->id)
            ->assertJsonPath('graphs.finance.budgets.0.title', 'Approved one');

        $this->assertEquals(1000, $response->json('graphs.finance.budgets.0.allocated'));
        $this->assertEquals(250, $response->json('graphs.finance.budgets.0.spent'));
        $this->assertEquals($response->json('budget.allocated'), collect($response->json('graphs.finance.budgets'))->sum('allocated'));
        $this->assertEquals($response->json('budget.spent'), collect($response->json('graphs.finance.budgets'))->sum('spent'));
    }

    public function test_the_budget_list_is_the_five_biggest_approved_budgets(): void
    {
        foreach ([100, 600, 300, 500, 200, 400] as $allocated) {
            $this->budget('approved', $allocated, 'B'.$allocated);
        }
        Sanctum::actingAs($this->admin);

        $titles = $this->getJson('/api/admin/dashboard?graphs=1')->assertOk()->json('graphs.finance.budgets.*.title');

        $this->assertSame(['B600', 'B500', 'B400', 'B300', 'B200'], $titles);
    }

    public function test_the_responses_are_unchanged_without_the_flag(): void
    {
        Sanctum::actingAs($this->admin);
        $head = $this->getJson('/api/admin/dashboard')->assertOk();
        $this->assertEqualsCanonicalizing(['organization_name', 'balance', 'budget', 'forecast', 'payments_to_verify', 'tasks', 'events'], array_keys($head->json()));

        Sanctum::actingAs($this->treasurer);
        $officer = $this->getJson('/api/officer/dashboard')->assertOk();
        $this->assertEqualsCanonicalizing(['tasks', 'events', 'finance'], array_keys($officer->json()));

        $this->getJson('/api/officer/dashboard?graphs=0')->assertOk()->assertJsonMissingPath('graphs');
    }

    public function test_an_invalid_flag_is_refused(): void
    {
        Sanctum::actingAs($this->admin);

        $this->getJson('/api/admin/dashboard?graphs=maybe')->assertUnprocessable();
    }

    public function test_an_officer_without_finance_gets_the_finance_graphs_as_null(): void
    {
        Sanctum::actingAs($this->publicInfo);

        $this->getJson('/api/officer/dashboard?graphs=1')->assertOk()
            ->assertJsonPath('graphs.finance', null)
            ->assertJsonStructure(['graphs' => ['tasks' => ['by_status', 'completed_by_month'], 'events' => ['by_month']]]);
    }

    public function test_a_finance_officer_with_the_finance_area_gets_the_finance_graphs(): void
    {
        $this->ledger($this->organization, 'income', 250, '2026-12-02 08:00:00');
        $this->ledger($this->other, 'income', 9000, '2026-12-02 08:00:00');
        Sanctum::actingAs($this->treasurer);

        $response = $this->getJson('/api/officer/dashboard?graphs=1')->assertOk();

        $this->assertEquals(250, collect($response->json('graphs.finance.by_month'))->last()['income']);
        $this->assertCount(6, $response->json('graphs.finance.by_month'));
    }

    public function test_a_finance_officer_without_the_finance_area_gets_null_exactly_where_the_overview_does(): void
    {
        $this->ledger($this->organization, 'income', 250, '2026-12-02 08:00:00');
        Sanctum::actingAs($this->limitTo($this->treasurer, ['tasks']));

        $this->getJson('/api/officer/dashboard?graphs=1')->assertOk()
            ->assertJsonPath('finance.balance', null)
            ->assertJsonPath('graphs.finance', null)
            ->assertJsonPath('graphs.events', null)
            ->assertJsonStructure(['graphs' => ['tasks' => ['by_status']]]);
    }

    public function test_an_officer_lacking_the_tasks_area_gets_tasks_as_null(): void
    {
        Sanctum::actingAs($this->limitTo($this->treasurer, ['finance', 'events']));

        $this->getJson('/api/officer/dashboard?graphs=1')->assertOk()
            ->assertJsonPath('tasks', null)
            ->assertJsonPath('graphs.tasks', null)
            ->assertJsonStructure(['graphs' => ['events' => ['by_month'], 'finance' => ['by_month']]]);
    }

    public function test_the_task_graphs_are_the_officers_own_tasks(): void
    {
        $this->task($this->publicInfo);
        $this->task($this->publicInfo, ['status' => 'in_progress']);
        $this->task($this->publicInfo, ['status' => 'overdue', 'deadline' => '2026-12-01 00:00:00']);
        $this->task($this->publicInfo, ['status' => 'completed', 'completed_at' => '2026-12-05 10:00:00']);
        $this->task($this->publicInfo, ['status' => 'completed', 'completed_at' => '2026-12-06 10:00:00']);
        $this->task($this->publicInfo, ['status' => 'completed', 'completed_at' => '2026-10-06 10:00:00']);
        $this->task($this->publicInfo, ['status' => 'completed', 'completed_at' => '2026-03-06 10:00:00']);
        $this->task($this->treasurer, ['status' => 'completed', 'completed_at' => '2026-12-05 10:00:00']);
        Sanctum::actingAs($this->publicInfo);

        $tasks = $this->getJson('/api/officer/dashboard?graphs=1')->assertOk()
            ->assertJsonPath('graphs.tasks.by_status', ['pending' => 1, 'in_progress' => 1, 'completed' => 4, 'overdue' => 1])
            ->json('graphs.tasks.completed_by_month');

        $this->assertSame([['period' => '2026-07', 'completed' => 0], ['period' => '2026-08', 'completed' => 0], ['period' => '2026-09', 'completed' => 0], ['period' => '2026-10', 'completed' => 1], ['period' => '2026-11', 'completed' => 0], ['period' => '2026-12', 'completed' => 2]], $tasks);
    }

    public function test_an_officer_events_graph_counts_only_events_they_handle(): void
    {
        $named = $this->event();
        $tasked = $this->event(['start_time' => '2026-11-05 09:00:00', 'end_time' => '2026-11-05 11:00:00', 'status' => 'completed']);
        $this->event(['title' => 'Not theirs']);
        $this->event(['start_time' => '2026-12-11 09:00:00', 'end_time' => '2026-12-11 11:00:00', 'status' => 'planning']);
        EventPersonnel::create(['event_id' => $named->id, 'user_school_id' => $this->publicInfo->school_id, 'role_label' => 'Usher', 'assigned_by' => $this->admin->school_id]);
        $this->task($this->publicInfo, ['event_id' => $tasked->id]);
        $foreign = Event::factory()->create(['organization_id' => $this->other->id, 'created_by' => $this->admin->school_id, 'status' => 'approved', 'start_time' => '2026-12-10 09:00:00', 'end_time' => '2026-12-10 11:00:00']);
        EventPersonnel::create(['event_id' => $foreign->id, 'user_school_id' => $this->publicInfo->school_id, 'role_label' => 'Usher', 'assigned_by' => $this->admin->school_id]);
        Sanctum::actingAs($this->publicInfo);

        $byMonth = collect($this->getJson('/api/officer/dashboard?graphs=1')->assertOk()->json('graphs.events.by_month'));

        $this->assertSame(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], $byMonth->pluck('period')->all());
        $this->assertSame([0, 0, 0, 0, 1, 1], $byMonth->pluck('events')->all());
    }

    public function test_a_student_is_refused_the_graphs(): void
    {
        Sanctum::actingAs(User::factory()->student()->create(['organization_id' => $this->organization->id]));

        $this->getJson('/api/admin/dashboard?graphs=1')->assertForbidden();
        $this->getJson('/api/officer/dashboard?graphs=1')->assertForbidden();
    }
}
