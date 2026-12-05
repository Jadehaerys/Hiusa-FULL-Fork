<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Event;
use App\Models\Organization;
use App\Models\User;
use App\Support\MonthWindow;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PersonalAttendanceGraphsTest extends TestCase
{
    use RefreshDatabase;

    private function eventIn(Organization $organization, User $creator, Carbon $month, string $status = 'completed', int $day = 10): Event
    {
        return Event::factory()->create([
            'organization_id' => $organization->id,
            'created_by' => $creator->school_id,
            'status' => $status,
            'start_time' => $month->copy()->startOfMonth()->addDays($day - 1)->setTime(9, 0),
            'end_time' => $month->copy()->startOfMonth()->addDays($day - 1)->setTime(12, 0),
        ]);
    }

    private function mark(Event $event, User $student, string $status): void
    {
        Attendance::factory()->create(['event_id' => $event->id, 'user_id' => $student->school_id, 'status' => $status]);
    }

    public function test_by_month_counts_attended_and_missed_per_event_month_and_zero_fills_six_months(): void
    {
        $organization = Organization::factory()->create();
        $student = User::factory()->student()->create(['organization_id' => $organization->id]);
        $now = Carbon::now();
        $this->mark($this->eventIn($organization, $student, $now), $student, 'present');
        $this->mark($this->eventIn($organization, $student, $now, 'completed', 11), $student, 'late');
        $this->mark($this->eventIn($organization, $student, $now, 'completed', 12), $student, 'absent');
        $this->mark($this->eventIn($organization, $student, $now->copy()->subMonthsNoOverflow(2)), $student, 'absent');
        $this->mark($this->eventIn($organization, $student, $now->copy()->subMonthsNoOverflow(5), 'ongoing'), $student, 'present');

        Sanctum::actingAs($student);
        $response = $this->getJson('/api/attendance/personal-summary?graphs=1&per_page=1')->assertOk();

        $this->assertSame(
            [
                ['period' => MonthWindow::keys()[0], 'attended' => 1, 'missed' => 0],
                ['period' => MonthWindow::keys()[1], 'attended' => 0, 'missed' => 0],
                ['period' => MonthWindow::keys()[2], 'attended' => 0, 'missed' => 0],
                ['period' => MonthWindow::keys()[3], 'attended' => 0, 'missed' => 1],
                ['period' => MonthWindow::keys()[4], 'attended' => 0, 'missed' => 0],
                ['period' => MonthWindow::keys()[5], 'attended' => 2, 'missed' => 1],
            ],
            $response->json('graphs.by_month'),
        );
        $this->assertSame(MonthWindow::current(), $response->json('graphs.by_month.5.period'));
    }

    public function test_other_students_foreign_organizations_planning_events_excused_and_old_events_are_excluded(): void
    {
        $organization = Organization::factory()->create();
        $student = User::factory()->student()->create(['organization_id' => $organization->id]);
        $other = User::factory()->student()->create(['organization_id' => $organization->id]);
        $now = Carbon::now();
        $own = $this->eventIn($organization, $student, $now);
        $this->mark($own, $student, 'present');
        $this->mark($own, $other, 'present');
        $this->mark($this->eventIn(Organization::factory()->create(), $student, $now), $student, 'present');
        $this->mark($this->eventIn($organization, $student, $now, 'planning'), $student, 'present');
        $this->mark($this->eventIn($organization, $student, $now, 'completed', 13), $student, 'excused');
        $this->mark($this->eventIn($organization, $student, $now->copy()->subMonthsNoOverflow(7)), $student, 'present');

        Sanctum::actingAs($student);
        $byMonth = $this->getJson('/api/attendance/personal-summary?graphs=1')->assertOk()->json('graphs.by_month');

        $this->assertCount(6, $byMonth);
        $this->assertSame(['attended' => 1, 'missed' => 0], ['attended' => $byMonth[5]['attended'], 'missed' => $byMonth[5]['missed']]);
        $this->assertSame(1, array_sum(array_column($byMonth, 'attended')));
        $this->assertSame(0, array_sum(array_column($byMonth, 'missed')));
    }

    public function test_the_summary_and_records_are_the_same_with_and_without_the_flag(): void
    {
        $organization = Organization::factory()->create();
        $student = User::factory()->student()->create(['organization_id' => $organization->id]);
        $this->mark($this->eventIn($organization, $student, Carbon::now()), $student, 'present');
        $this->mark($this->eventIn($organization, $student, Carbon::now(), 'completed', 12), $student, 'absent');

        Sanctum::actingAs($student);
        $plain = $this->getJson('/api/attendance/personal-summary')->assertOk();
        $flagged = $this->getJson('/api/attendance/personal-summary?graphs=1')->assertOk();

        $plain->assertJsonPath('summary.attended', 1)->assertJsonPath('summary.missed', 1)->assertJsonPath('summary.rate', 50);
        $this->assertSame($plain->json('summary'), $flagged->json('summary'));
        $this->assertSame($plain->json('records'), $flagged->json('records'));
        $this->assertSame($plain->json('pagination'), $flagged->json('pagination'));
    }

    public function test_graphs_are_absent_without_the_flag(): void
    {
        $student = User::factory()->student()->create();
        Sanctum::actingAs($student);

        $this->getJson('/api/attendance/personal-summary')->assertOk()->assertJsonMissingPath('graphs');
        $this->getJson('/api/attendance/personal-summary?graphs=0')->assertOk()->assertJsonMissingPath('graphs');
    }

    public function test_an_invalid_graphs_flag_is_rejected(): void
    {
        Sanctum::actingAs(User::factory()->student()->create());
        $this->getJson('/api/attendance/personal-summary?graphs=maybe')->assertUnprocessable();
    }

    public function test_only_students_can_read_the_graphs(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson('/api/attendance/personal-summary?graphs=1')->assertForbidden();
    }
}
