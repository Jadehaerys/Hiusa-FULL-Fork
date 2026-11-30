<?php

namespace App\Http\Controllers;

use App\Contracts\TextGenerator;
use App\Models\AcademicSemester;
use App\Models\AiOutput;
use App\Models\AuditLog;
use App\Models\Budget;
use App\Models\FinancialForecast;
use App\Models\Organization;
use App\Services\Ai\AiInstructions;
use App\Services\BudgetAdviceRules;
use App\Services\Finance\ForecastBacktest;
use App\Services\Finance\ForecastModel;
use App\Services\HiusaAiService;
use App\Support\SemesterScope;
use Illuminate\Http\Request;

class FinancialForecastController extends Controller
{
    public function __construct(
        private readonly HiusaAiService $aiService,
        private readonly TextGenerator $ai,
        private readonly ForecastModel $model,
    ) {}

    public function index(Request $request)
    {
        $paging = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $forecasts = FinancialForecast::with('generator:school_id,first_name,last_name')
            ->whereIn('organization_id', $this->readableOrganizationIds($request))
            ->orderBy('forecast_period', 'asc')
            ->orderBy('id')
            ->paginate($paging['per_page'] ?? 20);
        $organizations = Organization::whereIn('id', $forecasts->pluck('organization_id')->unique())->get(['id', 'name', 'acronym'])->keyBy('id');
        $forecasts->each(fn (FinancialForecast $forecast) => $forecast->setRelation('organization', $organizations->get($forecast->organization_id)));

        return response()->json($forecasts);
    }

    /** What the forecast said beside what happened, for each organization the person may read. Query plan is UNMEASURED: per organization one ledger read and one forecast read. */
    public function accuracy(Request $request, ForecastBacktest $backtest)
    {
        $currentMonthStart = now('Asia/Manila')->startOfMonth();
        $organizations = Organization::whereIn('id', $this->readableOrganizationIds($request))->orderBy('name')->orderBy('id')->get(['id', 'name', 'acronym']);

        $data = $organizations->map(function (Organization $organization) use ($backtest, $currentMonthStart) {
            $populated = $this->model->populatedMonths($organization->id, null, $currentMonthStart);
            $forecasts = FinancialForecast::where('organization_id', $organization->id)->get(['id', 'forecast_period', 'predicted_income', 'predicted_expense', 'model_details']);

            return [
                'organization' => $organization->only(['id', 'name', 'acronym']),
                'saved' => $backtest->savedAgainstActual($forecasts, $populated, $currentMonthStart),
                'backtest' => $backtest->run($populated, $currentMonthStart),
            ];
        })->values();

        return response()->json(['data' => $data]);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $data = $this->deriveForecastFields($data);
        $data['model_details'] = $this->manualModelDetails($data);

        $forecast = FinancialForecast::create([
            ...$data,
            'generated_by' => $request->user()->id,
            'organization_id' => $request->user()->organization_id,
        ]);

        return response()->json($forecast->load('generator:school_id,first_name,last_name'), 201);
    }

    public function generate(Request $request)
    {
        $data = $request->validate([
            'months' => ['nullable', 'integer', 'min:2', 'max:36'],
        ]);

        $months = $data['months'] ?? 12;
        $currentMonthStart = now('Asia/Manila')->startOfMonth();
        $targetPeriod = $currentMonthStart->copy()->addMonth()->format('Y-m');
        $populatedMonthly = $this->model->populatedMonths(
            $request->user()->organization_id,
            $currentMonthStart->copy()->subMonths($months),
            $currentMonthStart,
        );
        ['monthly' => $monthly, 'recorded_months' => $recordedMonths] = $this->model->series($populatedMonthly, $currentMonthStart);

        $analysis = ($recordedMonths >= 2 ? $this->pythonForecast($monthly->all(), $targetPeriod) : null) ?? $this->model->localForecast($monthly->all(), $targetPeriod);
        if ($recordedMonths < 2) {
            $analysis['is_reliable'] = false;
            $analysis['fit_quality'] = 'insufficient_data';
            $analysis['confidence_note'] = $recordedMonths === 0
                ? 'No transaction history is available. These zero amounts are placeholders, not a reliable forecast.'
                : 'Only one month has transactions, so there is no trend to project. Treat these amounts as placeholders, not a forecast.';
        }
        $analysis['confidence_note'] = trim(($analysis['confidence_note'] ?? '').' The current unfinished month is left out of the trend.');
        $nextPeriod = $this->model->periodStart($analysis['forecast_period']);
        $predictedIncome = $analysis['predicted_income'];
        $predictedExpense = $analysis['predicted_expense'];
        $predictedBalance = $analysis['predicted_balance'];
        // Budgets go through an ApprovalRequest per stage (Department Head, then
        // optionally SAO). A budget still pending its final stage has an earlier
        // stage's ApprovalRequest row already marked 'approved', so filtering by
        // ApprovalRequest::status counted budgets stuck at pending_sao as
        // available funds. submission_status is the single source of truth for
        // whether a budget has cleared every configured stage.
        $semester = AcademicSemester::active();
        $approvedBudgets = SemesterScope::budgets(Budget::query()
            ->where('organization_id', $request->user()->organization_id)
            ->where('submission_status', 'approved'), $semester);
        $currentAvailableBudget = (float) (clone $approvedBudgets)->sum('remaining_amount');
        $warningThreshold = (float) (clone $approvedBudgets)->sum('warning_threshold');
        $budgetAdvicePayload = [
            'predicted_income' => $predictedIncome,
            'predicted_expense' => $predictedExpense,
            'current_available_budget' => $currentAvailableBudget,
            'committed_expenses' => 0,
            'warning_threshold' => $warningThreshold,
            'safety_ratio' => 0.8,
        ];
        $advice = $this->aiService->budgetAdvice($budgetAdvicePayload);
        $adviceEngine = 'python-fastapi';

        if (! $this->validBudgetAdvice($advice)) {
            $advice = BudgetAdviceRules::evaluate($budgetAdvicePayload);
            $adviceEngine = 'php-fallback';
        }

        $advice['engine'] = $adviceEngine;
        $safeSpendingLimit = round((float) $advice['safe_spending_limit'], 2);
        $risk = (string) $advice['forecast_risk'];
        $summary = $this->financialSummary($nextPeriod->format('F Y'), $predictedIncome, $predictedExpense, $predictedBalance, $safeSpendingLimit, $risk, $currentAvailableBudget, round((float) ($advice['estimated_available_budget'] ?? 0), 2), $analysis['confidence_note'] ?? null, (bool) ($analysis['is_reliable'] ?? true));

        $aiOutput = AiOutput::create([
            'organization_id' => $request->user()->organization_id,
            'feature_type' => 'FINANCIAL_SUMMARY',
            'reference_type' => FinancialForecast::class,
            'reference_id' => null,
            'prompt_text' => "Forecast period: {$nextPeriod->format('F Y')}; predicted income: {$predictedIncome}; predicted expense: {$predictedExpense}; predicted balance: {$predictedBalance}; safe spending limit: {$safeSpendingLimit}; risk: {$risk}.",
            'output_text' => $summary['ai_generated'] ? $summary['text'] : '',
            'model_name' => $summary['model'],
            'context_version' => 'financial-forecast-v2',
            'structured_input' => ['monthly_records' => $monthly->all(), 'budget_advice_input' => $budgetAdvicePayload],
            'structured_output' => ['forecast' => $analysis, 'budget_advice' => $advice, 'deterministic_summary' => $summary['text']],
            'status' => $summary['ai_generated'] ? 'completed' : 'failed',
            'error_message' => $summary['ai_generated'] ? null : 'The AI explanation was unavailable; the deterministic forecast was still completed.',
            'decision_status' => $summary['ai_generated'] ? 'accepted' : 'rejected',
            'decided_by' => $summary['ai_generated'] ? $request->user()->id : null,
            'decided_at' => $summary['ai_generated'] ? now() : null,
            'requested_by' => $request->user()->id,
            'created_at' => now(),
        ]);

        $forecast = FinancialForecast::updateOrCreate(
            [
                'organization_id' => $request->user()->organization_id,
                'forecast_period' => $nextPeriod->format('Y-m'),
            ],
            [
                'predicted_income' => $predictedIncome,
                'predicted_expense' => $predictedExpense,
                'predicted_balance' => $predictedBalance,
                'safe_spending_limit' => $safeSpendingLimit,
                'confidence_note' => $summary['text'],
                'model_details' => [
                    'algorithm' => 'ordinary_least_squares',
                    'sample_months' => $monthly->count(),
                    'populated_months' => $recordedMonths,
                    'current_available_budget' => round($currentAvailableBudget, 2),
                    'estimated_available_budget' => round((float) $advice['estimated_available_budget'], 2),
                    'academic_semester_id' => $semester?->id,
                    'warning_threshold' => round($warningThreshold, 2),
                    'engine' => $analysis['engine'],
                    'income' => $analysis['income_model'],
                    'expense' => $analysis['expense_model'],
                    'raw_predicted_income' => $analysis['raw_predicted_income'] ?? $predictedIncome,
                    'raw_predicted_expense' => $analysis['raw_predicted_expense'] ?? $predictedExpense,
                    'income_clamped' => $analysis['income_clamped'] ?? false,
                    'expense_clamped' => $analysis['expense_clamped'] ?? false,
                    'fit_quality' => $analysis['fit_quality'] ?? null,
                    'is_reliable' => $analysis['is_reliable'] ?? null,
                    'confidence_note' => $analysis['confidence_note'] ?? null,
                    'risk' => $risk,
                    'budget_advice' => $advice,
                    'ai_output_id' => $aiOutput->id,
                    'explanation_status' => $summary['ai_generated'] ? 'generated' : 'unavailable',
                ],
                'generated_by' => $request->user()->id,
            ]
        );

        $aiOutput->update(['reference_id' => $forecast->id]);
        AuditLog::create([
            'organization_id' => $request->user()->organization_id,
            'user_id' => $request->user()->school_id,
            'module' => 'financial_forecasts',
            'action' => 'generated',
            'record_type' => FinancialForecast::class,
            'record_id' => $forecast->id,
            'new_values' => ['forecast_period' => $forecast->forecast_period, 'algorithm' => 'ordinary_least_squares', 'engine' => $analysis['engine'], 'risk' => $risk],
            'ip_address' => $request->ip(),
            'created_at' => now(),
        ]);

        return response()->json($forecast->fresh()->load('generator:school_id,first_name,last_name'), 201);
    }

    public function update(Request $request, $id)
    {
        $forecast = FinancialForecast::where('organization_id', $request->user()->organization_id)->find($id);

        if (! $forecast) {
            return response()->json(['message' => 'Forecast not found.'], 404);
        }

        $data = $request->validate($this->rules(true));
        $data = $this->deriveForecastFields($data, $forecast);
        $data['model_details'] = $this->manualModelDetails([...$forecast->only(['predicted_income', 'predicted_expense']), ...$data]);
        $forecast->update($data);

        return response()->json($forecast->fresh()->load('generator:school_id,first_name,last_name'));
    }

    public function destroy(Request $request, $id)
    {
        $forecast = FinancialForecast::where('organization_id', $request->user()->organization_id)->find($id);

        if (! $forecast) {
            return response()->json(['message' => 'Forecast not found.'], 404);
        }

        $forecast->delete();

        return response()->json(['message' => 'Forecast deleted successfully.']);
    }

    private function rules(bool $partial = false): array
    {
        $required = $partial ? ['sometimes', 'required'] : ['required'];

        return [
            'forecast_period' => [...$required, 'date_format:Y-m'],
            'predicted_income' => [...$required, 'numeric', 'min:0'],
            'predicted_expense' => [...$required, 'numeric', 'min:0'],
            'predicted_balance' => ['nullable', 'numeric'],
            'safe_spending_limit' => ['nullable', 'numeric', 'min:0'],
            'confidence_note' => ['nullable', 'string'],
        ];
    }

    private function manualModelDetails(array $data): array
    {
        $rules = BudgetAdviceRules::evaluate([
            'predicted_income' => (float) $data['predicted_income'],
            'predicted_expense' => (float) $data['predicted_expense'],
            'current_available_budget' => 0,
            'warning_threshold' => 0,
        ]);

        return ['engine' => 'manual', 'risk' => $rules['forecast_risk']];
    }

    private function deriveForecastFields(array $data, ?FinancialForecast $forecast = null): array
    {
        $income = array_key_exists('predicted_income', $data) ? (float) $data['predicted_income'] : (float) ($forecast?->predicted_income ?? 0);
        $expense = array_key_exists('predicted_expense', $data) ? (float) $data['predicted_expense'] : (float) ($forecast?->predicted_expense ?? 0);

        if (! array_key_exists('predicted_balance', $data)) {
            $data['predicted_balance'] = round($income - $expense, 2);
        }

        if (! array_key_exists('safe_spending_limit', $data)) {
            $data['safe_spending_limit'] = round(max(0, ($income - $expense) * 0.8), 2);
        }

        return $data;
    }

    private function pythonForecast(array $monthly, string $targetPeriod): ?array
    {
        $result = $this->aiService->financialForecast($monthly, $targetPeriod);

        // An engine that predates target_period answers for the month after the history, not the requested month.
        if (! is_array($result)
            || ($result['forecast_period'] ?? null) !== $targetPeriod
            || ! isset($result['income_model'], $result['expense_model'])
            || ! is_numeric($result['predicted_income'] ?? null)
            || ! is_numeric($result['predicted_expense'] ?? null)
            || ! is_numeric($result['predicted_balance'] ?? null)) {
            return null;
        }

        return [
            ...$result,
            'predicted_income' => round(max(0, (float) $result['predicted_income']), 2),
            'predicted_expense' => round(max(0, (float) $result['predicted_expense']), 2),
            'predicted_balance' => round((float) $result['predicted_balance'], 2),
            'engine' => 'python-fastapi',
        ];
    }

    private function validBudgetAdvice(?array $advice): bool
    {
        return is_array($advice)
            && is_numeric($advice['safe_spending_limit'] ?? null)
            && in_array($advice['forecast_risk'] ?? null, ['stable', 'overspending', 'deficit'], true);
    }

    private function financialSummary(string $period, float $income, float $expense, float $balance, float $safeLimit, string $risk, float $currentFunds, float $estimatedAvailable, ?string $reliabilityNote = null, bool $isReliable = true): array
    {
        $facts = compact('period', 'income', 'expense', 'balance', 'safeLimit', 'risk', 'currentFunds', 'estimatedAvailable');
        if (! $isReliable && $reliabilityNote) {
            // The warning is part of what the model is shown, so the numbers in it are allowed in the answer.
            $facts['reliability_warning'] = $reliabilityNote;
        }
        $fundsSentence = ' With PHP '.number_format($currentFunds, 2).' in approved budgets, the estimated available budget is PHP '.number_format($estimatedAvailable, 2).'.';
        $fallback = $risk === 'deficit'
            ? "The {$period} forecast indicates a possible deficit. Reduce discretionary expenses and secure additional income before committing new funds.{$fundsSentence} The safe spending limit is PHP ".number_format($safeLimit, 2).'.'
            : "The {$period} forecast is ".($risk === 'overspending' ? 'that spending may outrun income' : $risk).'. Expected income is PHP '.number_format($income, 2).', and expected expenses are PHP '.number_format($expense, 2).".{$fundsSentence} The safe spending limit is PHP ".number_format($safeLimit, 2).'.';
        if (! $isReliable && $reliabilityNote) {
            $fallback .= " {$reliabilityNote}";
        }

        $generated = $this->ai->generate(
            AiInstructions::forecastSummary(),
            "Period: {$period}\nExpected income: PHP ".number_format($income, 2)."\nExpected expenses: PHP ".number_format($expense, 2)."\nBalance: PHP ".number_format($balance, 2)."\nApproved budgets on hand: PHP ".number_format($currentFunds, 2)."\nEstimated available budget (approved budgets plus forecast balance): PHP ".number_format($estimatedAvailable, 2)."\nSafe spending limit: PHP ".number_format($safeLimit, 2)."\nRisk: {$risk}".(! $isReliable && $reliabilityNote ? "\nReliability warning: {$reliabilityNote}" : ''),
            220,
            0.2,
        );
        if ($generated && (! $this->ai->preservesNumericFacts($generated['text'], $facts) || str_contains($generated['text'], '$') || stripos($generated['text'], 'USD') !== false || stripos($generated['text'], 'dollar') !== false)) {
            $generated = null;
        }
        if ($generated && ! $isReliable && $reliabilityNote && stripos($generated['text'], 'weak') === false && stripos($generated['text'], 'caution') === false && stripos($generated['text'], 'unreliable') === false) {
            $generated['text'] = rtrim($generated['text'])." {$reliabilityNote}";
        }

        return $generated
            ? [...$generated, 'ai_generated' => true]
            : ['text' => $fallback, 'model' => null, 'ai_generated' => false];
    }
}
