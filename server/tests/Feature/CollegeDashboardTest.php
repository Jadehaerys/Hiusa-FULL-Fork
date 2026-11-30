<?php

namespace Tests\Feature;

use App\Models\AcademicSemester;
use App\Models\AcademicYear;
use App\Models\Budget;
use App\Models\College;
use App\Models\Event;
use App\Models\FinancialReport;
use App\Models\FinancialReportDeadline;
use App\Models\Organization;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesCollegeFixtures;
use Tests\TestCase;

class CollegeDashboardTest extends TestCase
{
    use CreatesCollegeFixtures;
    use RefreshDatabase;

    private College $computing;

    private Organization $psits;

    private Organization $quiet;

    private Organization $foreign;

    private User $dean;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->computing = $computing = $this->makeCollege('COC');
        $arts = $this->makeCollege('CAS');
        $this->makeCollegeHome($arts);
        $this->dean = $this->makeCollegeHead($computing);
        $this->psits = $this->makeCollegeStudentOrganization($computing, ['name' => 'PSITS', 'lifecycle_status' => 'active', 'is_active' => true]);
        $this->quiet = $this->makeCollegeStudentOrganization($computing, ['name' => 'Quiet Club', 'lifecycle_status' => 'active', 'is_active' => true]);
        $this->foreign = $this->makeCollegeStudentOrganization($arts, ['name' => 'Arts Club', 'lifecycle_status' => 'active', 'is_active' => true]);
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->psits->id]);
    }

    private function budget(Organization $organization, string $status, float $allocated): Budget
    {
        return Budget::factory()->create([
            'organization_id' => $organization->id,
            'allocated_amount' => $allocated,
            'remaining_amount' => $allocated,
            'warning_threshold' => 100,
            'submission_status' => $status,
        ]);
    }

    private function report(Organization $organization, string $status, ?int $deadlineId = null): FinancialReport
    {
        return FinancialReport::create([
            'organization_id' => $organization->id,
            'report_type' => 'monthly',
            'title' => 'Monthly Financial Report',
            'summary_text' => 'Calculated report summary.',
            'source_transaction_ids' => [],
            'signatories' => [],
            'submission_status' => $status,
            'deadline_id' => $deadlineId,
            'generated_by' => $this->admin->school_id,
            'generated_at' => now(),
            'submitted_at' => now(),
        ]);
    }

    private function row(array $response, Organization $organization): array
    {
        return collect($response['organizations'])->firstWhere('id', $organization->id);
    }

    public function test_it_counts_only_approved_budgets_and_their_expenses_for_each_college_organization(): void
    {
        $approved = $this->budget($this->psits, 'approved', 10000);
        $this->budget($this->psits, 'pending_sao', 99999);
        Transaction::factory()->create(['organization_id' => $this->psits->id, 'budget_id' => $approved->id, 'recorded_by' => $this->admin->school_id, 'type' => 'expense', 'amount' => 2500]);
        Transaction::factory()->create(['organization_id' => $this->psits->id, 'budget_id' => $approved->id, 'recorded_by' => $this->admin->school_id, 'type' => 'income', 'amount' => 700]);
        $this->budget($this->foreign, 'approved', 5000);

        Sanctum::actingAs($this->dean);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();

        $this->assertEqualsCanonicalizing([$this->psits->id, $this->quiet->id], collect($response['organizations'])->pluck('id')->all());
        $this->assertEquals(10000, $this->row($response, $this->psits)['budget_allocated']);
        $this->assertEquals(2500, $this->row($response, $this->psits)['budget_spent']);
        $this->assertEquals(0, $this->row($response, $this->quiet)['budget_allocated']);
    }

    public function test_money_follows_the_selected_semester_and_leaves_out_an_earlier_one(): void
    {
        $year = AcademicYear::create(['label' => '2026-2027', 'starts_on' => '2026-08-01', 'ends_on' => '2027-05-31', 'is_current' => true]);
        $earlier = AcademicSemester::create(['academic_year_id' => $year->id, 'number' => 1, 'starts_on' => '2026-08-01', 'ends_on' => '2026-12-31', 'status' => 'completed']);
        $current = AcademicSemester::create(['academic_year_id' => $year->id, 'number' => 2, 'starts_on' => '2027-01-01', 'ends_on' => '2027-05-31', 'status' => 'active']);

        $old = $this->budget($this->psits, 'approved', 8000);
        $old->forceFill(['created_at' => '2026-09-15 09:00:00'])->save();
        $now = $this->budget($this->psits, 'approved', 10000);
        $now->forceFill(['created_at' => '2027-02-10 09:00:00'])->save();
        Transaction::factory()->create(['organization_id' => $this->psits->id, 'budget_id' => $old->id, 'recorded_by' => $this->admin->school_id, 'type' => 'expense', 'amount' => 3000]);
        Transaction::factory()->create(['organization_id' => $this->psits->id, 'budget_id' => $now->id, 'recorded_by' => $this->admin->school_id, 'type' => 'expense', 'amount' => 2500]);

        Sanctum::actingAs($this->dean);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();
        $this->assertEquals(10000, $this->row($response, $this->psits)['budget_allocated']);
        $this->assertEquals(2500, $this->row($response, $this->psits)['budget_spent']);

        $response = $this->getJson('/api/college/dashboard', ['X-Academic-Semester' => (string) $earlier->id])->assertOk()->json();
        $this->assertEquals(8000, $this->row($response, $this->psits)['budget_allocated']);
        $this->assertEquals(3000, $this->row($response, $this->psits)['budget_spent']);
    }

    public function test_it_flags_an_overdue_report_a_returned_item_and_an_inactive_organization(): void
    {
        $deadline = FinancialReportDeadline::create(['deadline_at' => now()->subDay()]);
        $this->report($this->quiet, 'approved', $deadline->id);
        $this->report($this->psits, 'rejected', null);
        $this->budget($this->psits, 'rejected', 1000);
        $stale = $this->makeCollegeStudentOrganization($this->computing, ['name' => 'Old Club', 'lifecycle_status' => 'archived', 'is_active' => false]);

        Sanctum::actingAs($this->dean);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();

        $psits = $this->row($response, $this->psits);
        $this->assertTrue($psits['report_overdue']);
        $this->assertSame(2, $psits['returned_items']);
        $this->assertFalse($this->row($response, $this->quiet)['report_overdue']);
        $this->assertSame(0, $this->row($response, $this->quiet)['returned_items']);
        $old = $this->row($response, $stale);
        $this->assertFalse($old['is_active']);
        $this->assertFalse($old['report_overdue']);
    }

    public function test_an_active_organization_nobody_administers_is_flagged(): void
    {
        Sanctum::actingAs($this->dean);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();

        $this->assertFalse($this->row($response, $this->psits)['needs_administrator']);
        $this->assertTrue($this->row($response, $this->quiet)['needs_administrator']);
    }

    public function test_nothing_is_overdue_before_the_deadline(): void
    {
        FinancialReportDeadline::create(['deadline_at' => now()->addDays(3)]);

        Sanctum::actingAs($this->dean);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();

        $this->assertFalse($this->row($response, $this->psits)['report_overdue']);
    }

    public function test_a_returned_registration_counts_as_a_returned_item(): void
    {
        $this->quiet->update(['lifecycle_status' => 'returned']);

        Sanctum::actingAs($this->dean);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();

        $this->assertSame(1, $this->row($response, $this->quiet)['returned_items']);
    }

    public function test_it_lists_this_weeks_approved_events_of_the_college_only(): void
    {
        $this->travelTo(now()->startOfWeek()->addDays(2)->setTime(9, 0));
        $make = fn (Organization $organization, string $title, string $status, $start) => Event::factory()->create([
            'organization_id' => $organization->id, 'created_by' => $this->admin->id, 'title' => $title, 'status' => $status,
            'start_time' => $start, 'end_time' => (clone $start)->addHours(2),
        ]);
        $make($this->psits, 'Hack Night', 'approved', now()->addDay());
        $make($this->psits, 'Draft Fair', 'planning', now()->addDay());
        $make($this->psits, 'Next Month Fair', 'approved', now()->addWeeks(3));
        $make($this->foreign, 'Arts Night', 'approved', now()->addDay());

        Sanctum::actingAs($this->dean);
        $week = $this->getJson('/api/college/dashboard')->assertOk()->json('events_this_week');

        $this->assertSame(1, $week['total']);
        $this->assertSame(['Hack Night'], collect($week['next'])->pluck('title')->all());
    }

    public function test_office_staff_get_the_same_college_numbers_and_an_organization_admin_is_refused(): void
    {
        $this->budget($this->psits, 'approved', 4000);
        $staff = User::factory()->admin()->create(['organization_id' => $this->dean->organization_id]);

        Sanctum::actingAs($staff);
        $response = $this->getJson('/api/college/dashboard')->assertOk()->json();
        $this->assertEquals(4000, $this->row($response, $this->psits)['budget_allocated']);

        $this->app['auth']->forgetGuards();
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/college/dashboard')->assertForbidden();
    }

    public function test_the_organization_filter_cannot_reach_another_college(): void
    {
        Sanctum::actingAs($this->dean);

        $this->getJson('/api/college/dashboard?organization_id='.$this->foreign->id)->assertStatus(422);
        $only = $this->getJson('/api/college/dashboard?organization_id='.$this->psits->id)->assertOk()->json('organizations');
        $this->assertSame([$this->psits->id], collect($only)->pluck('id')->all());
    }
}
