<?php

namespace App\Services\Ai\Evaluation;

use App\Contracts\TextGenerator;
use App\Services\Ai\ClaudeMessagesService;
use App\Services\Ai\Concerns\GuardsGeneratedText;
use Illuminate\Http\Client\Events\ResponseReceived;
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

    public function __construct(private readonly TextGenerator $inner, private readonly string $engine = 'claude')
    {
        if ($engine === 'groq') {
            Event::listen(ResponseReceived::class, function (ResponseReceived $event): void {
                $model = $event->response->json('model');
                if (is_string($model) && $model !== '') {
                    $this->responseModel = $model;
                }
            });
        }
    }

    public function generate(string $instructions, string $input, int $maxOutputTokens = 400, float $temperature = 0.2): ?array
    {
        $started = microtime(true);
        $this->responseModel = null;
        $result = $this->inner->generate($instructions, $input, $maxOutputTokens, $temperature);

        $this->calls[] = $this->record('generate', $instructions, $input, $maxOutputTokens, $result, $started, $result['text'] ?? null);

        return $result;
    }

    public function generateStructured(string $instructions, array $input, string $schemaName, array $schema, int $maxOutputTokens = 1800, float $temperature = 0.2): ?array
    {
        $started = microtime(true);
        $this->responseModel = null;
        $result = $this->inner->generateStructured($instructions, $input, $schemaName, $schema, $maxOutputTokens, $temperature);
        $encoded = (string) json_encode($input, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $this->calls[] = $this->record('generateStructured', $instructions, $encoded, $maxOutputTokens, $result, $started, $result['text'] ?? null) + ['schema_name' => $schemaName];

        return $result;
    }

    public function converse(string $instructions, array $messages, int $maxOutputTokens = 1400, ?callable $onEvent = null): ?array
    {
        $started = microtime(true);
        $this->responseModel = null;
        $result = $this->inner->converse($instructions, $messages, $maxOutputTokens, $onEvent);
        $encoded = (string) json_encode($messages, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $this->calls[] = $this->record('converse', $instructions, $encoded, $maxOutputTokens, $result, $started, $result['text'] ?? null)
            + ['reasoning' => $result['reasoning'] ?? null];

        return $result;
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
