<?php

namespace Tests\Feature;

use App\Models\ApprovalRequest;
use App\Models\College;
use App\Models\Organization;
use App\Models\OrganizationApplication;
use App\Models\User;
use App\Models\Venue;
use App\Models\VenueBooking;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SystemOverviewGraphsTest extends TestCase
{
    use RefreshDatabase;

    private User $director;

    protected function setUp(): void
    {
        parent::setUp();
        config(['performance.api_cache.enabled' => false]);
        Carbon::setTestNow(Carbon::parse('2026-12-15 10:00:00'));
        $this->director = User::factory()->superAdmin()->create(['organization_id' => Organization::where('slug', 'student-affairs-office')->value('id')]);
        Sanctum::actingAs($this->director);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function organization(?College $college, string $lifecycle, string $type = 'STUDENT_ORGANIZATION'): Organization
    {
        return Organization::factory()->create([
            'college' => $college?->name,
            'college_id' => $college?->id,
            'organization_type' => $type,
            'lifecycle_status' => $lifecycle,
        ]);
    }

    private function application(College $college, string $status, string $submittedAt): OrganizationApplication
    {
        static $number = 0;
        $number++;

        return OrganizationApplication::create([
            'college_id' => $college->id,
            'name' => "Council {$number}",
            'acronym' => "C{$number}",
            'school_id' => 100000 + $number,
            'first_name' => 'Ana',
            'last_name' => 'Cruz',
            'email' => "applicant{$number}@example.test",
            'position_title' => 'President',
            'status' => $status,
            'submitted_at' => $submittedAt,
        ]);
    }

    private function approval(string $role, string $status, string $requestedAt, ?Organization $organization = null): ApprovalRequest
    {
        static $entity = 0;
        $entity++;

        return ApprovalRequest::create([
            'organization_id' => ($organization ?? $this->organization(null, 'active'))->id,
            'entity_type' => 'financial_report',
            'entity_id' => 5000 + $entity,
            'required_role' => $role,
            'requested_by' => $this->director->school_id,
            'status' => $status,
            'requested_at' => $requestedAt,
        ]);
    }

    private function graphs(): array
    {
        return $this->getJson('/api/system/overview?graphs=1')->assertOk()->json('graphs');
    }

    public function test_without_the_flag_the_old_keys_stay_and_there_are_no_graphs(): void
    {
        $response = $this->getJson('/api/system/overview')->assertOk();

        $response->assertJsonStructure(['filter_organization_id', 'organizations', 'people', 'operations', 'notifications']);
        $this->assertArrayNotHasKey('graphs', $response->json());
    }

    public function test_the_flag_returns_only_the_graphs_key_with_the_documented_shape(): void
    {
        $response = $this->getJson('/api/system/overview?graphs=1')->assertOk();

        $this->assertSame(['graphs'], array_keys($response->json()));
        $response->assertJsonStructure(['graphs' => [
            'organizations_by_status' => ['pending', 'returned', 'active', 'archived'],
            'colleges_total',
            'applications_by_month' => [['period', 'in_review', 'approved', 'not_approved']],
            'colleges',
            'approvals_by_status' => ['pending', 'approved', 'rejected'],
            'waiting',
        ]]);
    }

    public function test_an_empty_system_is_all_zeros_across_six_months_oldest_first(): void
    {
        $graphs = $this->graphs();

        $this->assertSame(['pending' => 0, 'returned' => 0, 'active' => 0, 'archived' => 0], $graphs['organizations_by_status']);
        $this->assertSame(0, $graphs['colleges_total']);
        $this->assertSame([], $graphs['colleges']);
        $this->assertSame(['pending' => 0, 'approved' => 0, 'rejected' => 0], $graphs['approvals_by_status']);
        $this->assertSame(0, $graphs['waiting']);
        $this->assertSame(
            ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'],
            array_column($graphs['applications_by_month'], 'period'),
        );
        foreach ($graphs['applications_by_month'] as $month) {
            $this->assertSame(0, $month['in_review'] + $month['approved'] + $month['not_approved']);
        }
    }

    public function test_organizations_are_counted_by_lifecycle_and_only_student_organizations_count(): void
    {
        $ccs = College::create(['name' => 'College of Computer Studies', 'code' => 'CCS']);
        $this->organization($ccs, 'active');
        $this->organization($ccs, 'active');
        $this->organization($ccs, 'pending');
        $this->organization($ccs, 'returned');
        $this->organization($ccs, 'archived');
        $this->organization($ccs, 'active', 'COLLEGE');
        $this->organization(null, 'active', 'SYSTEM_ADMINISTRATION');

        $graphs = $this->graphs();

        $this->assertSame(['pending' => 1, 'returned' => 1, 'active' => 2, 'archived' => 1], $graphs['organizations_by_status']);
        $this->assertSame(1, $graphs['colleges_total']);
        $this->assertSame([['id' => $ccs->id, 'name' => 'College of Computer Studies', 'code' => 'CCS', 'active' => 2]], $graphs['colleges']);
    }

    public function test_applications_are_grouped_by_the_month_they_were_submitted(): void
    {
        $ccs = College::create(['name' => 'College of Computer Studies', 'code' => 'CCS']);
        $this->application($ccs, 'pending_dean', '2026-12-02 09:00:00');
        $this->application($ccs, 'pending_sao', '2026-12-10 09:00:00');
        $this->application($ccs, 'approved', '2026-12-11 09:00:00');
        $this->application($ccs, 'approved', '2026-11-30 23:30:00');
        $this->application($ccs, 'returned', '2026-11-01 00:00:00');
        $this->application($ccs, 'rejected', '2026-07-01 00:00:00');
        $this->application($ccs, 'approved', '2026-06-30 23:59:59');

        $months = collect($this->graphs()['applications_by_month'])->keyBy('period');

        $this->assertSame(['period' => '2026-12', 'in_review' => 2, 'approved' => 1, 'not_approved' => 0], $months['2026-12']);
        $this->assertSame(['period' => '2026-11', 'in_review' => 0, 'approved' => 1, 'not_approved' => 1], $months['2026-11']);
        $this->assertSame(['period' => '2026-07', 'in_review' => 0, 'approved' => 0, 'not_approved' => 1], $months['2026-07']);
        $this->assertSame(6, $months->count());
        $this->assertSame(0, $months['2026-10']['approved']);
    }

    public function test_legacy_unqueued_applications_are_not_counted(): void
    {
        $ccs = College::create(['name' => 'College of Computer Studies', 'code' => 'CCS']);
        $this->application($ccs, 'pending_verification', '2026-12-05 09:00:00');
        $this->application($ccs, 'expired', '2026-12-05 09:00:00');
        $this->application($ccs, 'pending_dean', '2026-12-05 09:00:00');

        $graphs = $this->graphs();

        $this->assertSame(['period' => '2026-12', 'in_review' => 1, 'approved' => 0, 'not_approved' => 0], collect($graphs['applications_by_month'])->last());
        $this->assertSame(0, $graphs['waiting']);
    }

    public function test_colleges_are_ranked_by_active_organizations_and_limited_to_eight(): void
    {
        $colleges = collect(range(1, 10))->map(fn ($n) => College::create(['name' => sprintf('College %02d', $n), 'code' => sprintf('C%02d', $n)]));
        $this->organization($colleges[9], 'active');
        $this->organization($colleges[9], 'active');
        $this->organization($colleges[9], 'active');
        $this->organization($colleges[4], 'active');
        $this->organization($colleges[4], 'archived');
        $this->organization($colleges[2], 'pending');
        foreach ([1, 3, 5, 6, 7, 8, 0] as $index) {
            $this->organization($colleges[$index], 'active');
        }
        $deleted = College::create(['name' => 'Aardvark College', 'code' => 'AAR']);
        $this->organization($deleted, 'active');
        $deleted->delete();

        $list = $this->graphs()['colleges'];

        $this->assertCount(8, $list);
        $this->assertSame(3, $list[0]['active']);
        $this->assertSame(['C10', 'C01', 'C02', 'C04', 'C05', 'C06', 'C07', 'C08'], array_column($list, 'code'));
        $this->assertNotContains('C03', array_column($list, 'code'));
        $this->assertNotContains('AAR', array_column($list, 'code'));
    }

    public function test_approvals_count_only_requests_for_the_sao_inside_the_window(): void
    {
        $this->approval('SUPER_ADMIN', 'pending', '2026-12-03 08:00:00');
        $this->approval('SUPER_ADMIN', 'pending', '2026-05-03 08:00:00');
        $this->approval('SUPER_ADMIN', 'approved', '2026-10-03 08:00:00');
        $this->approval('SUPER_ADMIN', 'approved', '2026-07-01 00:00:00');
        $this->approval('SUPER_ADMIN', 'rejected', '2026-11-03 08:00:00');
        $this->approval('ADMIN', 'pending', '2026-12-03 08:00:00');
        $this->approval('ADMIN', 'approved', '2026-12-03 08:00:00');
        $this->approval('DEPARTMENT_HEAD', 'rejected', '2026-12-03 08:00:00');

        $graphs = $this->graphs();

        $this->assertSame(['pending' => 1, 'approved' => 2, 'rejected' => 1], $graphs['approvals_by_status']);
    }

    public function test_waiting_is_the_same_total_the_sao_overview_needs_your_action_adds_up(): void
    {
        $ccs = College::create(['name' => 'College of Computer Studies', 'code' => 'CCS']);
        $requester = User::factory()->admin()->create(['organization_id' => $this->organization($ccs, 'active')->id]);
        $venue = Venue::create(['name' => 'Main Gymnasium', 'location' => 'Campus', 'capacity' => 500, 'is_active' => true]);
        foreach (['pending', 'pending', 'approved'] as $status) {
            VenueBooking::create(['venue_id' => $venue->id, 'organization_id' => $requester->organization_id, 'start_time' => now()->addWeek(), 'end_time' => now()->addWeek()->addHours(2), 'status' => $status, 'requested_by' => $requester->school_id]);
        }
        $this->organization($ccs, 'pending');
        $this->application($ccs, 'pending_sao', '2026-12-04 08:00:00');
        $this->application($ccs, 'pending_sao', '2026-12-05 08:00:00');
        $this->application($ccs, 'pending_dean', '2026-12-05 08:00:00');
        $this->approval('SUPER_ADMIN', 'pending', '2026-12-03 08:00:00');
        $this->approval('SUPER_ADMIN', 'pending', '2026-12-03 09:00:00')->update(['assigned_approver' => User::factory()->superAdmin()->create(['organization_id' => $this->director->organization_id])->id]);

        $attention = collect($this->getJson('/api/dashboard/briefing')->assertOk()->json('attention'))
            ->reject(fn ($item) => $item['type'] === 'financial_report_due');
        $overviewTotal = $attention->sum(fn ($item) => $item['count'] ?? 1);

        $this->assertSame(6, $overviewTotal);
        $this->assertSame($overviewTotal, $this->graphs()['waiting']);
    }

    public function test_waiting_adds_every_pending_sao_request_to_applications_with_the_sao(): void
    {
        $ccs = College::create(['name' => 'College of Computer Studies', 'code' => 'CCS']);
        $this->approval('SUPER_ADMIN', 'pending', '2026-12-03 08:00:00');
        $this->approval('SUPER_ADMIN', 'pending', '2026-03-03 08:00:00');
        $this->approval('SUPER_ADMIN', 'approved', '2026-12-03 08:00:00');
        $this->approval('ADMIN', 'pending', '2026-12-03 08:00:00');
        $this->application($ccs, 'pending_sao', '2026-12-04 08:00:00');
        $this->application($ccs, 'pending_dean', '2026-12-04 08:00:00');

        $this->assertSame(3, $this->graphs()['waiting']);
    }

    public function test_the_organization_filter_is_ignored_for_graphs(): void
    {
        $ccs = College::create(['name' => 'College of Computer Studies', 'code' => 'CCS']);
        $one = $this->organization($ccs, 'active');
        $this->organization($ccs, 'active');

        $response = $this->getJson("/api/system/overview?graphs=1&organization_id={$one->id}")->assertOk();

        $this->assertSame(2, $response->json('graphs.organizations_by_status.active'));
    }

    public function test_a_non_boolean_flag_is_refused(): void
    {
        $this->getJson('/api/system/overview?graphs=maybe')->assertUnprocessable();
    }

    public function test_other_roles_are_refused(): void
    {
        $organization = $this->organization(null, 'active');
        foreach ([User::factory()->admin(), User::factory()->student()] as $factory) {
            Sanctum::actingAs($factory->create(['organization_id' => $organization->id]));
            $this->getJson('/api/system/overview?graphs=1')->assertForbidden();
        }
    }
}
