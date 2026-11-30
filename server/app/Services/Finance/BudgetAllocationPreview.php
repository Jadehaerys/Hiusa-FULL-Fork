<?php

namespace App\Services\Finance;

use App\Models\AcademicSemester;
use App\Models\Budget;
use App\Models\FinancialForecast;
use App\Services\BudgetAdviceRules;
use App\Support\LedgerScope;
use App\Support\SemesterScope;
use Illuminate\Http\Request;

/**
 * What the budget advisory rules recommend before a budget is proposed. Deterministic: the OLS forecast, the funds not
 * yet allocated and what is already waiting for approval go through BudgetAdviceRules, and every input is returned so
 * the recommendation can be explained. The same array is saved on the budget when it is proposed.
 */
final class BudgetAllocationPreview
{
    private const SAFETY_RATIO = 0.8;

    private const WARNING_THRESHOLD = 0.0;

    private const PENDING_STATUSES = ['pending_department_head', 'pending_sao'];

    public static function for(Request $request, int $organizationId, float $proposedAmount, ?int $exceptBudgetId = null): array
    {
        $forecast = FinancialForecast::currentFor($organizationId);

        $ledgerNet = LedgerScope::totals(
            LedgerScope::query($request, [$organizationId])->excludingCashAdvances()
        )['net_balance'];

        // The ledger half above follows the semester picked in the top bar, so the released half reads the same one.
        $approved = SemesterScope::budgets(
            Budget::where('organization_id', $organizationId)
                ->where('submission_status', 'approved')
                ->when($exceptBudgetId, fn ($budgets) => $budgets->where('id', '!=', $exceptBudgetId)),
            AcademicSemester::selected($request)
        )->get();
        $released = round(collect(Budget::figuresFor($approved))->sum(fn (array $figures) => (float) $figures['remaining_amount']), 2);

        $committed = round((float) Budget::where('organization_id', $organizationId)
            ->whereIn('submission_status', self::PENDING_STATUSES)
            ->when($exceptBudgetId, fn ($budgets) => $budgets->where('id', '!=', $exceptBudgetId))
            ->sum('allocated_amount'), 2);

        $inputs = [
            'predicted_income' => round((float) ($forecast?->predicted_income ?? 0), 2),
            'predicted_expense' => round((float) ($forecast?->predicted_expense ?? 0), 2),
            'current_available_budget' => round($ledgerNet - $released, 2),
            'committed_expenses' => $committed,
            'warning_threshold' => self::WARNING_THRESHOLD,
            'safety_ratio' => self::SAFETY_RATIO,
        ];
        $advice = BudgetAdviceRules::evaluate($inputs);
        $proposed = round($proposedAmount, 2);
        $gap = round($proposed - $advice['recommended_allocation'], 2);

        return [
            'proposed_amount' => $proposed,
            'recommended_allocation' => $advice['recommended_allocation'],
            'safe_spending_limit' => $advice['safe_spending_limit'],
            'reserve_amount' => $advice['reserve_amount'],
            'forecast_risk' => $advice['forecast_risk'],
            'risk_level' => $advice['overspending_risk'],
            'gap' => $gap,
            'within_recommendation' => $gap <= 0,
            'forecast_period' => $forecast?->forecast_period,
            'forecast_status' => $forecast ? 'used' : 'missing',
            'inputs' => [
                ...$inputs,
                'ledger_net_balance' => $ledgerNet,
                'released_remaining' => $released,
            ],
        ];
    }
}
