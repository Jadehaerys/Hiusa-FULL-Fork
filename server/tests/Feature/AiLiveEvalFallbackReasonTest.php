<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/** The held-out run says, per case, why a case was answered by the template: nothing asked, HTTP status, cut-off answer or a guard. */
class AiLiveEvalFallbackReasonTest extends TestCase
{
    /** @return array<string, mixed> */
    private function reviewCase(string $id, bool $withMarks = true): array
    {
        return [
            'id' => $id, 'flow' => 'event', 'decision' => 'returned',
            'subject' => ['organization' => 'Computer Science Society', 'title' => 'Programming Contest', 'dates' => 'December 5, 2026'],
            'round' => 1,
            'marks' => $withMarks ? [['requirement' => 'Activity Proposal', 'description' => 'Signed proposal', 'mark' => 'needs_changes', 'note' => 'The budget page is missing']] : [],
            'reviewer_notes' => $withMarks ? 'Budget page missing' : '', 'prior_remarks' => '', 'changes_since_return' => [],
            'expect' => ['must_mention' => [], 'must_not_contain' => []],
        ];
    }

    public function test_every_template_case_records_why_and_a_model_answer_records_none(): void
    {
        config()->set('services.anthropic.key', '');
        config()->set('services.groq.key', 'groq-test-key');
        config()->set('services.groq.url', 'https://groq.test/v1/responses');
        Http::fake(['groq.test/*' => Http::sequence()
            ->push('slow down', 429)
            ->push(['id' => 'resp_2', 'model' => 'groq-model-under-test', 'status' => 'incomplete', 'incomplete_details' => ['reason' => 'max_output_tokens'], 'output_text' => 'Partial'])
            ->push(['id' => 'resp_3', 'model' => 'groq-model-under-test', 'output_text' => 'Needs correction: 1400 pieces are missing from the Activity Proposal.'])
            ->push(['id' => 'resp_4', 'model' => 'groq-model-under-test', 'output_text' => 'Needs correction: the budget page is missing from the Activity Proposal.']),
        ]);

        $dir = sys_get_temp_dir().'/hiusa-fallback-reason-'.bin2hex(random_bytes(4));
        mkdir($dir);
        $file = "{$dir}/review-notes.test.json";
        $record = "{$dir}/heldout-review_note-test.json";
        file_put_contents($file, json_encode(['feature' => 'review_note', 'cases' => [
            $this->reviewCase('rn-http'), $this->reviewCase('rn-cut'), $this->reviewCase('rn-guard'), $this->reviewCase('rn-none', false), $this->reviewCase('rn-ok'),
        ]]));

        $this->artisan('ai:live-eval', ['--engine' => 'groq', '--heldout' => $file, '--out' => $dir])->assertSuccessful();

        $cases = array_column(json_decode((string) file_get_contents($record), true)['cases'], null, 'id');
        unlink($file);
        unlink($record);
        rmdir($dir);

        $http = $cases['rn-http'];
        $this->assertSame('template', $http['engine']);
        $this->assertSame('http_error', $http['fallback_reason']['kind']);
        $this->assertSame([429], $http['fallback_reason']['http_statuses']);
        $this->assertStringContainsString('429', $http['fallback_reason']['detail']);
        $this->assertSame('unavailable', $http['fallback_reason']['drafter_rejection']);

        $cut = $cases['rn-cut']['fallback_reason'];
        $this->assertSame('incomplete', $cut['kind']);
        $this->assertStringContainsString('max_output_tokens', $cut['detail']);
        $this->assertSame([200], $cut['http_statuses']);

        $guard = $cases['rn-guard']['fallback_reason'];
        $this->assertSame('guard_rejected', $guard['kind']);
        $this->assertSame('numbers', $guard['drafter_rejection']);
        $this->assertEquals(1400.0, $guard['offending_value']);
        $this->assertStringContainsString('1400', $guard['rejected_text']);

        $none = $cases['rn-none']['fallback_reason'];
        $this->assertSame('no_model_call', $none['kind']);
        $this->assertSame(0, $none['calls']);
        $this->assertSame('none', $none['drafter_rejection']);

        $ok = $cases['rn-ok'];
        $this->assertSame('groq', $ok['engine']);
        $this->assertNull($ok['fallback_reason'], 'a case a model answered carries no fallback reason');
    }

    public function test_a_refused_review_note_names_the_word_the_guard_objected_to(): void
    {
        config()->set('services.anthropic.key', '');
        config()->set('services.groq.key', 'groq-test-key');
        config()->set('services.groq.url', 'https://groq.test/v1/responses');
        Http::fake(['groq.test/*' => Http::response(['id' => 'resp_1', 'model' => 'groq-model-under-test', 'output_text' => 'The Programming Contest has been returned. The Activity Proposal is accepted but the budget page is missing.'])]);

        $dir = sys_get_temp_dir().'/hiusa-fallback-reason-'.bin2hex(random_bytes(4));
        mkdir($dir);
        $file = "{$dir}/review-notes.test.json";
        $record = "{$dir}/heldout-review_note-test.json";
        file_put_contents($file, json_encode(['feature' => 'review_note', 'cases' => [$this->reviewCase('rn-word')]]));

        $this->artisan('ai:live-eval', ['--engine' => 'groq', '--heldout' => $file, '--out' => $dir])->assertSuccessful();

        $case = json_decode((string) file_get_contents($record), true)['cases'][0];
        unlink($file);
        unlink($record);
        rmdir($dir);

        $this->assertSame('template', $case['engine'], (string) $case['error']);
        $this->assertSame('guard_rejected', $case['fallback_reason']['kind']);
        $this->assertSame('decision', $case['fallback_reason']['drafter_rejection']);
        $this->assertSame('accepted', $case['fallback_reason']['offending_value']);
    }

    public function test_a_refused_semester_narrative_names_the_section_that_ran_over(): void
    {
        config()->set('services.anthropic.key', '');
        config()->set('services.groq.key', 'groq-test-key');
        config()->set('services.groq.url', 'https://groq.test/v1/responses');
        $long = trim(str_repeat('The society held its events. ', 30));
        $sections = ['accomplishments' => 'The society held one event.', 'implementation' => $long, 'evaluation' => 'It went well.', 'next_semester_plan' => 'Plan more events.'];
        Http::fake(['groq.test/*' => Http::response(['id' => 'resp_1', 'model' => 'groq-model-under-test', 'output_text' => json_encode($sections)])]);

        $dir = sys_get_temp_dir().'/hiusa-fallback-reason-'.bin2hex(random_bytes(4));
        mkdir($dir);
        $file = "{$dir}/semester-narrative.test.json";
        $record = "{$dir}/heldout-semester_narrative-test.json";
        file_put_contents($file, json_encode(['feature' => 'semester_narrative', 'cases' => [[
            'id' => 'sn-long', 'organization' => 'Computer Science Society', 'semester' => '1st Semester 2026-2027',
            'events' => [['title' => 'Programming Contest', 'date' => '2026-09-12', 'status' => 'completed', 'attendance' => 120, 'budget_allocated' => 25000, 'budget_used' => 18400]],
            'expect' => ['titles' => ['Programming Contest']],
        ]]]));

        $this->artisan('ai:live-eval', ['--engine' => 'groq', '--heldout' => $file, '--out' => $dir])->assertSuccessful();

        $case = json_decode((string) file_get_contents($record), true)['cases'][0];
        unlink($file);
        unlink($record);
        rmdir($dir);

        $this->assertSame('template', $case['engine'], (string) $case['error']);
        $this->assertSame('guard_rejected', $case['fallback_reason']['kind']);
        $this->assertSame('length', $case['fallback_reason']['drafter_rejection']);
        $this->assertStringStartsWith('implementation: 150 words', $case['fallback_reason']['offending_value']);
    }
}
