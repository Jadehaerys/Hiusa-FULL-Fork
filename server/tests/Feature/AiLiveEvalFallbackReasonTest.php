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
}
