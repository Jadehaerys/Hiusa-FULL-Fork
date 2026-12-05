<?php

namespace Tests\Feature;

use App\Models\ApprovalRequest;
use App\Models\College;
use App\Models\Event;
use App\Models\Organization;
use App\Models\OrganizationApplication;
use App\Models\User;
use App\Support\MonthWindow;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesCollegeFixtures;
use Tests\TestCase;

class CollegeDashboardGraphsTest extends TestCase
{
    use CreatesCollegeFixtures;
    use RefreshDatabase;

    private const KINDS = ['event', 'budget', 'election', 'announcement', 'payment', 'financial_report', 'organization_application'];

    private College $computing;

    private College $arts;

    private Organization $psits;

    private Organization $quiet;

    private Organization $foreign;

    private User $dean;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(now()->startOfMonth()->addDays(14)->setTime(10, 0));
        $this->computing = $this->makeCollege('COC');
        $this->arts = $this->makeCollege('CAS');
        $this->makeCollegeHome($this->arts);
        $this->dean = $this->makeCollegeHead($this->computing);
        $this->psits = $this->makeCollegeStudentOrganization($this->computing, ['name' => 'PSITS', 'lifecycle_status' => 'active', 'is_active' => true]);
        $this->quiet = $this->makeCollegeStudentOrganization($this->computing, ['name' => 'Quiet Club', 'lifecycle_status' => 'active', 'is_active' => true]);
        $this->foreign = $this->makeCollegeStudentOrganization($this->arts, ['name' => 'Arts Club', 'lifecycle_status' => 'active', 'is_active' => true]);
        $this->admin = User::factory()->admin()->create(['organization_id' => $this->psits->id]);
    }

    private function event(Organization $organization, string $status, $start): Event
    {
        return Event::factory()->create([
            'organization_id' => $organization->id, 'created_by' => $this->admin->id, 'status' => $status,
            'start_time' => $start, 'end_time' => (clone $start)->addHours(2),
        ]);
    }

    private function approval(Organization $organization, string $kind, array $overrides = []): ApprovalRequest
    {
        static $entity = 5000;
        $entity++;

        return ApprovalRequest::create([
            'organization_id' => $organization->id, 'entity_type' => $kind, 'entity_id' => $entity,
            'required_role' => 'DEPARTMENT_HEAD', 'requested_by' => $this->admin->school_id,
            'status' => 'pending', 'requested_at' => now(), ...$overrides,
        ]);
    }

    private function application(College $college, string $status): OrganizationApplication
    {
        static $schoolId = 810000;
        $schoolId++;

        return OrganizationApplication::create([
            'college_id' => $college->id, 'name' => "Applicant {$schoolId}", 'acronym' => 'APP', 'school_id' => $schoolId,
            'first_name' => 'Ana', 'last_name' => 'Reyes', 'email' => "applicant{$schoolId}@example.test",
            'position_title' => 'President', 'status' => $status, 'round' => 1, 'submitted_at' => now()->subDay(),
        ]);
    }

    private function graphs(string $query = ''): array
    {
        return $this->getJson('/api/college/dashboard?graphs=1'.$query)->assertOk()->json('graphs');
    }

    public function test_the_response_without_the_flag_has_no_graphs_and_keeps_its_old_keys(): void
    {
        Sanctum::actingAs($this->dean);

        $this->getJson('/api/college/dashboard')->assertOk()->assertJsonStructure(['organizations', 'events_this_week'])->assertJsonMissingPath('graphs');
        $this->getJson('/api/college/dashboard?graphs=0')->assertOk()->assertJsonMissingPath('graphs');
        $this->getJson('/api/college/dashboard?graphs=maybe')->assertStatus(422);
    }

    public function test_events_by_month_are_zero_filled_oldest_first_and_count_only_held_events(): void
    {
        $this->event($this->psits, 'approved', now()->subMonthsNoOverflow(5)->startOfMonth()->addDays(3));
        $this->event($this->psits, 'completed', now()->subMonthsNoOverflow(2)->startOfMonth()->addDays(3));
        $this->event($this->quiet, 'completed', now()->subMonthsNoOverflow(2)->startOfMonth()->addDays(9));
        $this->event($this->psits, 'ongoing', now()->startOfMonth()->addDay());
        $this->event($this->psits, 'planning', now()->startOfMonth()->addDay());
        $this->event($this->psits, 'rejected', now()->startOfMonth()->addDay());
        $this->event($this->psits, 'completed', now()->subMonthsNoOverflow(6)->startOfMonth()->addDay());
        $this->event($this->foreign, 'approved', now()->startOfMonth()->addDay());

        Sanctum::actingAs($this->dean);
        $series = $this->graphs()['events_by_month'];

        $this->assertSame(MonthWindow::keys(), array_column($series, 'period'));
        $this->assertSame([1, 0, 0, 2, 0, 1], array_column($series, 'events'));
        $this->assertSame(['period', 'events'], array_keys($series[0]));
    }

    public function test_waiting_by_kind_always_has_every_key_as_an_int(): void
    {
        Sanctum::actingAs($this->dean);
        $waiting = $this->graphs()['waiting_by_kind'];

        $this->assertSame(self::KINDS, array_keys($waiting));
        $this->assertSame(array_fill_keys(self::KINDS, 0), $waiting);
    }

    public function test_waiting_by_kind_counts_what_waits_on_the_dean_and_leaves_out_other_colleges_and_roles(): void
    {
        $this->approval($this->psits, 'event');
        $this->approval($this->psits, 'event');
        $this->approval($this->quiet, 'budget');
        $this->approval($this->psits, 'announcement');
        $this->approval($this->psits, 'financial_report', ['status' => 'approved']);
        $this->approval($this->psits, 'election', ['required_role' => 'SUPER_ADMIN']);
        $this->approval($this->psits, 'payment', ['assigned_approver' => $this->admin->school_id]);
        $this->approval($this->foreign, 'event');
        $this->approval($this->foreign, 'budget');
        $this->application($this->computing, 'pending_dean');
        $this->application($this->computing, 'pending_sao');
        $this->application($this->arts, 'pending_dean');

        Sanctum::actingAs($this->dean);

        $this->assertSame(
            ['event' => 2, 'budget' => 1, 'election' => 0, 'announcement' => 1, 'payment' => 0, 'financial_report' => 0, 'organization_application' => 1],
            $this->graphs()['waiting_by_kind'],
        );
    }

    public function test_the_organization_filter_narrows_every_series_and_drops_applications(): void
    {
        $this->event($this->psits, 'approved', now()->startOfMonth()->addDay());
        $this->event($this->quiet, 'approved', now()->startOfMonth()->addDay());
        $this->approval($this->psits, 'event');
        $this->approval($this->quiet, 'event');
        $this->approval($this->quiet, 'budget');
        $this->application($this->computing, 'pending_dean');

        Sanctum::actingAs($this->dean);
        $graphs = $this->graphs('&organization_id='.$this->quiet->id);

        $this->assertSame(1, end($graphs['events_by_month'])['events']);
        $this->assertSame(['event' => 1, 'budget' => 1, 'election' => 0, 'announcement' => 0, 'payment' => 0, 'financial_report' => 0, 'organization_application' => 0], $graphs['waiting_by_kind']);
        $this->assertSame(1, $this->graphs()['waiting_by_kind']['organization_application']);
    }

    public function test_the_organization_filter_cannot_reach_another_college(): void
    {
        $this->event($this->foreign, 'approved', now()->startOfMonth()->addDay());
        Sanctum::actingAs($this->dean);

        $this->getJson('/api/college/dashboard?graphs=1&organization_id='.$this->foreign->id)->assertStatus(422);
    }

    public function test_office_staff_get_the_same_numbers_and_an_organization_admin_is_refused(): void
    {
        $this->event($this->psits, 'approved', now()->startOfMonth()->addDay());
        $this->approval($this->psits, 'budget');
        $this->application($this->computing, 'pending_dean');

        Sanctum::actingAs($this->dean);
        $deanGraphs = $this->graphs();

        $this->app['auth']->forgetGuards();
        $staff = User::factory()->admin()->create(['organization_id' => $this->dean->organization_id]);
        Sanctum::actingAs($staff);
        $this->assertSame($deanGraphs, $this->graphs());

        $this->app['auth']->forgetGuards();
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/college/dashboard?graphs=1')->assertForbidden();
    }

    public function test_the_waiting_total_equals_the_approvals_list_plus_the_applications_waiting_on_the_dean(): void
    {
        foreach (['event', 'budget', 'election', 'announcement', 'payment', 'financial_report', 'event'] as $kind) {
            $this->approval($this->psits, $kind);
        }
        $this->approval($this->quiet, 'budget', ['assigned_approver' => $this->dean->school_id]);
        $this->approval($this->quiet, 'event', ['assigned_approver' => $this->admin->school_id]);
        $this->approval($this->quiet, 'event', ['status' => 'rejected']);
        $this->approval($this->foreign, 'event');
        $this->application($this->computing, 'pending_dean');
        $this->application($this->computing, 'pending_dean');
        $this->application($this->computing, 'approved');
        $this->application($this->arts, 'pending_dean');

        Sanctum::actingAs($this->dean);
        $waiting = array_sum($this->graphs()['waiting_by_kind']);
        $approvals = $this->getJson('/api/approval-requests?status=pending')->assertOk()->json('total');
        $applications = $this->getJson('/api/organization-applications')->assertOk()->json('counts.pending_dean');

        $this->assertSame(8, $approvals);
        $this->assertSame(2, $applications);
        $this->assertSame($approvals + $applications, $waiting);
    }
}
