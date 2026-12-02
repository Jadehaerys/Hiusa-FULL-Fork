<?php

namespace App\Services\Ai\Evaluation;

use App\Contracts\TextGenerator;
use App\Services\Ai\ClaudeMessagesService;
use App\Services\Ai\Concerns\GuardsGeneratedText;
use Illuminate\Http\Client\Events\ResponseReceived;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;

/**
 * Wraps one provider (Claude, Groq or the template-only stand-in) for the live evaluation and keeps what each call
 * was given and what came back. There is deliberately no fallback behind it: an evaluation must show what that one
 * provider itself did, and a call it could not answer is recorded as answered by the template.
 */
class RecordingTextGenerator implements TextGenerator
{
    use GuardsGeneratedText;

    /** @var list<array<string, mixed>> */
    public array $calls = [];

    /** The model identifier the Groq HTTP response itself carried for the call in progress, not the configured one. */
    private ?string $responseModel = null;

    /** @var list<array{status: int, body_status: ?string, incomplete_reason: ?string}> Every Groq HTTP response of the call in progress. */
    private array $responses = [];

    /**
     * Every warning or worse the application logged while this recorder was alive, scalar context only. The drafters
     * log why they refused a model text (the first number the facts do not carry, an incomplete answer, a failed
     * request) after the call has returned, so the reason for a template answer is read from here per case.
     *
     * @var list<array{message: string, context: array<string, mixed>}>
     */
    public array $warnings = [];

    public function __construct(private readonly TextGenerator $inner, private readonly string $engine = 'claude')
    {
        if ($engine === 'groq') {
            Event::listen(ResponseReceived::class, function (ResponseReceived $event): void {
                $model = $event->response->json('model');
                if (is_string($model) && $model !== '') {
                    $this->responseModel = $model;
                }
                $bodyStatus = $event->response->json('status');
                $reason = $event->response->json('incomplete_details.reason');
                $this->responses[] = [
                    'status' => $event->response->status(),
                    'body_status' => is_string($bodyStatus) ? $bodyStatus : null,
                    'incomplete_reason' => is_string($reason) ? $reason : null,
                ];
            });
        }
        Event::listen(MessageLogged::class, function (MessageLogged $event): void {
            if (in_array($event->level, ['warning', 'error', 'critical', 'alert', 'emergency'], true)) {
                $this->warnings[] = ['message' => (string) $event->message, 'context' => array_filter($event->context, fn ($value) => is_scalar($value) || $value === null)];
            }
        });
    }

    public function generate(string $instructions, string $input, int $maxOutputTokens = 400, float $temperature = 0.2): ?array
    {
        $started = microtime(true);
        $this->responseModel = null;
        $this->responses = [];
        $result = $this->inner->generate($instructions, $input, $maxOutputTokens, $temperature);

        $this->calls[] = $this->record('generate', $instructions, $input, $maxOutputTokens, $result, $started, $result['text'] ?? null);

        return $result;
    }

    public function generateStructured(string $instructions, array $input, string $schemaName, array $schema, int $maxOutputTokens = 1800, float $temperature = 0.2): ?array
    {
        $started = microtime(true);
        $this->responseModel = null;
        $this->responses = [];
        $result = $this->inner->generateStructured($instructions, $input, $schemaName, $schema, $maxOutputTokens, $temperature);
        $encoded = (string) json_encode($input, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $this->calls[] = $this->record('generateStructured', $instructions, $encoded, $maxOutputTokens, $result, $started, $result['text'] ?? null) + ['schema_name' => $schemaName];

        return $result;
    }

    public function converse(string $instructions, array $messages, int $maxOutputTokens = 1400, ?callable $onEvent = null): ?array
    {
        $started = microtime(true);
        $this->responseModel = null;
        $this->responses = [];
        $result = $this->inner->converse($instructions, $messages, $maxOutputTokens, $onEvent);
        $encoded = (string) json_encode($messages, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $this->calls[] = $this->record('converse', $instructions, $encoded, $maxOutputTokens, $result, $started, $result['text'] ?? null)
            + ['reasoning' => $result['reasoning'] ?? null];

        return $result;
    }

    /**
     * Why one held-out case was answered by the template, from the calls and warnings recorded since the case began
     * (the two counts taken before it ran). $rejection is the drafter's own word when it keeps one and $offender the
     * value the runner found the guard objecting to in the model's text. A numeric guard logs its own value, which
     * wins over both: it is the first guard to fail whenever it logs. The kinds are
     * template_engine, no_model_call, http_error, incomplete, unreachable, no_output_text, invalid_structured_output,
     * no_answer (the provider returned nothing and logged no cause) and guard_rejected (the model answered and the
     * drafter refused the text; a numeric guard also names the offending value).
     *
     * @return array<string, mixed>
     */
    public function fallbackReason(int $callsFrom, int $warningsFrom, ?string $rejection = null, ?string $offender = null): array
    {
        $calls = array_slice($this->calls, $callsFrom);
        $warnings = array_slice($this->warnings, $warningsFrom);
        $statuses = [];
        foreach ($calls as $call) {
            array_push($statuses, ...array_column($call['http_responses'], 'status'));
        }
        $base = ['calls' => count($calls), 'http_statuses' => $statuses, 'drafter_rejection' => $rejection, 'logged' => array_column($warnings, 'message')];
        $find = fn (string $needle) => collect($warnings)->first(fn (array $warning) => str_contains($warning['message'], $needle));

        if ($this->engine === 'template') {
            return ['kind' => 'template_engine', 'detail' => 'the template engine was chosen, so no model is asked'] + $base;
        }
        if ($calls === []) {
            return ['kind' => 'no_model_call', 'detail' => $rejection === 'none' ? 'the drafter had nothing to ground a sentence in and asked no model' : 'no model call was made for this case'] + $base;
        }

        $last = end($calls);
        if ($last['engine_answered'] !== 'template') {
            $guard = $find('introduced a numeric value');
            $value = $guard['context']['unexpected_value'] ?? $offender;
            $why = $guard !== null ? 'numbers' : ($rejection ?? 'a guard that logs no value');

            return [
                'kind' => 'guard_rejected',
                'detail' => "the model answered and the drafter refused the text: {$why}".($value !== null ? " (offending value {$value})" : ''),
                'offending_value' => $value,
                'rejected_text' => $last['output'] === null ? null : mb_substr($last['output'], 0, 600),
            ] + $base;
        }

        $http = $last['http_responses'] === [] ? null : end($last['http_responses']);
        if ($http !== null && ($http['status'] < 200 || $http['status'] >= 300)) {
            return ['kind' => 'http_error', 'detail' => "Groq answered HTTP {$http['status']}"] + $base;
        }
        if ($http !== null && $http['body_status'] === 'incomplete') {
            return ['kind' => 'incomplete', 'detail' => 'the answer was cut off: '.($http['incomplete_reason'] ?? 'no reason given')] + $base;
        }
        if ($unavailable = $find('is unavailable')) {
            return ['kind' => 'unreachable', 'detail' => (string) ($unavailable['context']['message'] ?? 'the provider could not be reached')] + $base;
        }
        if ($find('returned no output text')) {
            return ['kind' => 'no_output_text', 'detail' => 'the response carried no output text'] + $base;
        }
        if ($find('did not contain a valid JSON object')) {
            return ['kind' => 'invalid_structured_output', 'detail' => 'the structured response was not a JSON object'] + $base;
        }

        return ['kind' => 'no_answer', 'detail' => 'the provider returned nothing and no cause was logged'] + $base;
    }

    /** @return array<string, mixed> */
    private function record(string $operation, string $instructions, string $input, int $maxOutputTokens, ?array $result, float $started, ?string $output): array
    {
        return [
            'operation' => $operation,
            'served_by_claude' => $result !== null && $this->engine === 'claude',
            'engine_answered' => $result !== null ? $this->engine : 'template',
            'model' => $result['model'] ?? null,
            // Only an identifier the provider sent back: for Groq the service falls back to the configured name when the response has none.
            'model_in_response' => $result === null ? null : ($this->engine === 'claude' ? ($result['model'] ?? null) : $this->responseModel),
            'http_responses' => $this->responses,
            'stop_reason' => $this->inner instanceof ClaudeMessagesService ? $this->inner->lastStopReason() : null,
            'latency_ms' => (int) round((microtime(true) - $started) * 1000),
            'max_output_tokens' => $maxOutputTokens,
            'instructions' => $instructions,
            'input' => $input,
            'output' => $output,
            'output_characters' => $output === null ? 0 : mb_strlen($output),
        ];
    }
}
