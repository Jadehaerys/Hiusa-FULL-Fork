<?php

namespace App\Services\Finance;

use App\Models\Transaction;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * The monthly series and the PHP trend fit behind a financial forecast. The forecast endpoint and the accuracy
 * backtest both go through this class, so a backtested month is predicted by the very code that predicts the next one.
 *
 * Cash advance movements are money lent and returned, so they stay out of the series. Quiet months count as zeros
 * and the series ends at the last complete month. One grouped read per call: the months are summed in the database,
 * so an organization with a long ledger returns a dozen rows, not every entry.
 */
class ForecastModel
{
    public const DEFAULT_MONTHS = 12;

    // Mirrors ai-service/app/engines/financial_forecasting.py thresholds - keep in sync.
    private const MIN_SAMPLE_MONTHS_FOR_FIT_ASSESSMENT = 4;

    private const STRONG_FIT_R_SQUARED = 0.7;

    private const MODERATE_FIT_R_SQUARED = 0.4;

    /** Income and expense totals per month that has entries, between $from (inclusive, or the start of the ledger) and $until (exclusive). */
    public function populatedMonths(int $organizationId, ?Carbon $from, Carbon $until): Collection
    {
        $query = Transaction::query()
            ->where('organization_id', $organizationId)
            ->excludingCashAdvances()
            ->where('transaction_date', '<', $until->copy()->startOfDay()->format('Y-m-d H:i:s'));

        if ($from) {
            $query->where('transaction_date', '>=', $from->copy()->startOfDay()->format('Y-m-d H:i:s'));
        }

        // The first seven characters of a stored date are its year and month on every database the app runs on.
        return $query
            ->selectRaw('SUBSTR(transaction_date, 1, 7) as period')
            ->selectRaw("COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income")
            ->selectRaw("COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense")
            ->groupBy('period')
            ->orderBy('period')
            ->toBase()
            ->get()
            ->map(fn ($month) => [
                'period' => $month->period,
                'income' => (float) $month->income,
                'expense' => (float) $month->expense,
            ])
            ->values();
    }

    /**
     * The series a forecast made during the month starting at $currentMonthStart is fitted on: from the first month
     * with entries to the last complete month, quiet months as zeros.
     *
     * @return array{monthly: Collection, recorded_months: int}
     */
    public function series(Collection $populatedMonthly, Carbon $currentMonthStart): array
    {
        $recordedMonths = $populatedMonthly->count();
        $lastCompleteMonth = $currentMonthStart->copy()->subMonth();
        if ($recordedMonths === 0) {
            $populatedMonthly = collect([[
                'period' => $lastCompleteMonth->format('Y-m'),
                'income' => 0.0,
                'expense' => 0.0,
            ]]);
        }

        // The series ends at the last complete month, so quiet months after the last entry count as zeros.
        $firstPeriod = $this->periodStart($populatedMonthly->first()['period']);
        $lastPeriod = $lastCompleteMonth->copy()->startOfMonth();
        $monthlyByPeriod = $populatedMonthly->keyBy('period');
        $monthly = collect();

        for ($period = $firstPeriod->copy(); $period->lte($lastPeriod); $period->addMonth()) {
            $key = $period->format('Y-m');
            $monthly->push($monthlyByPeriod->get($key, [
                'period' => $key,
                'income' => 0.0,
                'expense' => 0.0,
            ]));
        }

        return ['monthly' => $monthly, 'recorded_months' => $recordedMonths];
    }

    public function localForecast(array $monthly, string $targetPeriod): array
    {
        $firstPeriod = $this->periodStart($monthly[0]['period']);
        $points = collect($monthly)->map(fn (array $month) => [
            ...$month,
            'x' => $firstPeriod->diffInMonths($this->periodStart($month['period'])),
        ]);
        $nextPeriod = $this->periodStart($targetPeriod);
        $nextX = $firstPeriod->diffInMonths($nextPeriod);
        $incomeModel = $this->ols($points->pluck('x')->all(), $points->pluck('income')->all());
        $expenseModel = $this->ols($points->pluck('x')->all(), $points->pluck('expense')->all());
        $rawPredictedIncome = round($incomeModel['intercept'] + ($incomeModel['slope'] * $nextX), 2);
        $rawPredictedExpense = round($expenseModel['intercept'] + ($expenseModel['slope'] * $nextX), 2);
        $predictedIncome = max(0.0, $rawPredictedIncome);
        $predictedExpense = max(0.0, $rawPredictedExpense);
        $fitAssessment = $this->assessFitQuality(count($monthly), $incomeModel['r_squared'], $expenseModel['r_squared']);

        return [
            'forecast_period' => $nextPeriod->format('Y-m'),
            'sample_months' => count($monthly),
            'predicted_income' => $predictedIncome,
            'predicted_expense' => $predictedExpense,
            'predicted_balance' => round($predictedIncome - $predictedExpense, 2),
            'raw_predicted_income' => $rawPredictedIncome,
            'raw_predicted_expense' => $rawPredictedExpense,
            'income_clamped' => $rawPredictedIncome < 0,
            'expense_clamped' => $rawPredictedExpense < 0,
            'income_model' => $incomeModel,
            'expense_model' => $expenseModel,
            'engine' => 'php-fallback',
            ...$fitAssessment,
        ];
    }

    public function periodStart(string $period): Carbon
    {
        // Parsing only Y-m inherits today's day number in Carbon. On the 29th,
        // 30th, or 31st that can overflow shorter months before startOfMonth()
        // runs, shifting the forecast series. Pin the day explicitly.
        return Carbon::createFromFormat('Y-m-d', $period.'-01')->startOfDay();
    }

    private function ols(array $xValues, array $yValues): array
    {
        $count = count($xValues);
        $meanX = array_sum($xValues) / $count;
        $meanY = array_sum($yValues) / $count;
        $numerator = 0.0;
        $denominator = 0.0;

        foreach ($xValues as $index => $x) {
            $numerator += ($x - $meanX) * ($yValues[$index] - $meanY);
            $denominator += ($x - $meanX) ** 2;
        }

        $slope = $denominator > 0 ? $numerator / $denominator : 0.0;
        $intercept = $meanY - ($slope * $meanX);

        $residualSum = 0.0;
        $totalSum = 0.0;

        foreach ($xValues as $index => $x) {
            $residualSum += ($yValues[$index] - ($intercept + $slope * $x)) ** 2;
            $totalSum += ($yValues[$index] - $meanY) ** 2;
        }

        $rSquared = ($totalSum === 0.0 && $residualSum === 0.0)
            ? 1.0
            : ($totalSum > 0 ? 1 - ($residualSum / $totalSum) : 0.0);

        return [
            'slope' => round($slope, 6),
            'intercept' => round($intercept, 6),
            'r_squared' => round(max(0.0, min(1.0, $rSquared)), 6),
        ];
    }

    private function assessFitQuality(int $sampleMonths, float $incomeRSquared, float $expenseRSquared): array
    {
        if ($sampleMonths < self::MIN_SAMPLE_MONTHS_FOR_FIT_ASSESSMENT) {
            return [
                'fit_quality' => 'insufficient_data',
                'is_reliable' => false,
                'confidence_note' => "Only {$sampleMonths} month(s) of history were used. At least ".self::MIN_SAMPLE_MONTHS_FOR_FIT_ASSESSMENT.' months are needed before R'."\u{b2}".' is a meaningful signal, so treat this forecast as a rough estimate.',
            ];
        }

        $weakestFit = min($incomeRSquared, $expenseRSquared);
        $summary = "Based on {$sampleMonths} months of history with income R"."\u{b2} ".number_format($incomeRSquared, 3).' and expense R'."\u{b2} ".number_format($expenseRSquared, 3);

        if ($weakestFit >= self::STRONG_FIT_R_SQUARED) {
            return [
                'fit_quality' => 'strong',
                'is_reliable' => true,
                'confidence_note' => "{$summary}, the linear trend fits the data well.",
            ];
        }

        if ($weakestFit >= self::MODERATE_FIT_R_SQUARED) {
            return [
                'fit_quality' => 'moderate',
                'is_reliable' => true,
                'confidence_note' => "{$summary}, the trend is a fair but not tight fit; treat the projection as a general direction.",
            ];
        }

        return [
            'fit_quality' => 'weak',
            'is_reliable' => false,
            'confidence_note' => "{$summary}, actual figures vary widely from the linear trend; treat this projection with caution.",
        ];
    }
}
