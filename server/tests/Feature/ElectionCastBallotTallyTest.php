<?php

namespace Tests\Feature;

use App\Models\AccountProfile;
use App\Models\Candidate;
use App\Models\Election;
use App\Models\ElectionBallot;
use App\Models\ElectionPosition;
use App\Models\Organization;
use App\Models\User;
use App\Models\Vote;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Ballots cast one by one through the API are counted exactly, and a repeat attempt changes no total. */
class ElectionCastBallotTallyTest extends TestCase
{
    use RefreshDatabase;

    private Organization $organization;

    private Election $election;

    private ElectionPosition $president;

    private ElectionPosition $senators;

    /** @var array<int, Candidate> */
    private array $presidentCandidates = [];

    /** @var array<int, Candidate> */
    private array $senatorCandidates = [];

    protected function setUp(): void
    {
        parent::setUp();

        config(['performance.api_cache.enabled' => false]);

        $this->organization = Organization::factory()->create();
        $this->election = Election::factory()->create([
            'organization_id' => $this->organization->id,
            'status' => 'active',
            'start_time' => now()->subHour(),
            'end_time' => now()->addHour(),
            'approved_at' => now()->subDay(),
            'finalized_at' => now()->subDay(),
            'results_visible' => true,
        ]);
        $this->president = ElectionPosition::create(['election_id' => $this->election->id, 'title' => 'President', 'max_winners' => 1]);
        $this->senators = ElectionPosition::create(['election_id' => $this->election->id, 'title' => 'Senator', 'max_winners' => 2]);
        foreach (range(1, 2) as $index) {
            $this->presidentCandidates[$index] = $this->candidateFor($this->president);
        }
        foreach (range(1, 3) as $index) {
            $this->senatorCandidates[$index] = $this->candidateFor($this->senators);
        }
    }

    private function member(): User
    {
        $member = User::factory()->create([
            'role' => 'STUDENT',
            'position_title' => null,
            'organization_id' => $this->organization->id,
            'account_status' => 'active',
        ]);
        // On the roll: the profile existed before the ballot was finalized.
        AccountProfile::where('user_school_id', $member->school_id)->update(['created_at' => now()->subDays(3)]);

        return $member;
    }

    private function candidateFor(ElectionPosition $position): Candidate
    {
        return Candidate::create([
            'election_id' => $this->election->id,
            'position_id' => $position->id,
            'user_id' => $this->member()->school_id,
        ]);
    }

    /** @param  array<int, Candidate>  $presidentPicks
     *  @param  array<int, Candidate>  $senatorPicks */
    private function ballot(array $presidentPicks, array $senatorPicks): array
    {
        $ids = fn (array $candidates) => array_map(fn (Candidate $candidate) => $candidate->id, $candidates);

        return ['selections' => [
            ['position_id' => $this->president->id, 'candidate_ids' => $ids($presidentPicks)],
            ['position_id' => $this->senators->id, 'candidate_ids' => $ids($senatorPicks)],
        ]];
    }

    private function cast(User $voter, array $ballot)
    {
        $this->app['auth']->forgetGuards();
        Sanctum::actingAs($voter);

        return $this->postJson("/api/elections/{$this->election->id}/vote", $ballot);
    }

    /** @return array<int, array<string, mixed>> the results rows keyed by position title */
    private function resultsByPosition(): array
    {
        $this->election->update(['status' => 'closed']);
        $this->app['auth']->forgetGuards();
        Sanctum::actingAs($this->member());

        $rows = $this->getJson("/api/elections/{$this->election->id}/results")->assertOk()->json();

        return collect($rows)->keyBy(fn (array $row) => $row['position']['title'])->all();
    }

    public function test_six_cast_ballots_are_counted_exactly_and_a_repeat_changes_no_total(): void
    {
        [1 => $p1, 2 => $p2] = $this->presidentCandidates;
        [1 => $s1, 2 => $s2, 3 => $s3] = $this->senatorCandidates;
        $voters = array_map(fn () => $this->member(), range(1, 6));

        // President: 4 for the first candidate, 2 for the second. Senator (two seats): 5, 3 and 1 votes, one ballot blank there.
        $ballots = [
            $this->ballot([$p1], [$s1, $s2]),
            $this->ballot([$p1], [$s1, $s2]),
            $this->ballot([$p1], [$s1, $s3]),
            $this->ballot([$p1], [$s1, $s2]),
            $this->ballot([$p2], [$s1]),
            $this->ballot([$p2], []),
        ];
        foreach ($voters as $index => $voter) {
            $this->cast($voter, $ballots[$index])->assertOk()->assertJsonPath('success', true);
        }
        $this->assertSame(6, ElectionBallot::where('election_id', $this->election->id)->count());
        $this->assertSame(6 + 9, Vote::where('election_id', $this->election->id)->count());

        // Every voter tries again, for a different candidate. Each is refused and nothing is added.
        foreach ($voters as $voter) {
            $this->cast($voter, $this->ballot([$p2], [$s3]))
                ->assertUnprocessable()
                ->assertJsonPath('message', 'You have already voted in this election.');
        }
        $this->assertSame(6, ElectionBallot::where('election_id', $this->election->id)->count());
        $this->assertSame(15, Vote::where('election_id', $this->election->id)->count());

        $results = $this->resultsByPosition();

        $president = collect($results['President']['candidates'])->pluck('votes', 'id')->all();
        $this->assertSame([$p1->id => 4, $p2->id => 2], $president);
        $this->assertSame(6, $results['President']['totalVotes']);
        $this->assertSame([$p1->id], $results['President']['winner_ids']);
        $this->assertFalse($results['President']['tie']);

        $senator = collect($results['Senator']['candidates'])->pluck('votes', 'id')->all();
        $this->assertSame([$s1->id => 5, $s2->id => 3, $s3->id => 1], $senator);
        $this->assertSame(9, $results['Senator']['totalVotes']);
        $this->assertEqualsCanonicalizing([$s1->id, $s2->id], $results['Senator']['winner_ids']);
    }
}
