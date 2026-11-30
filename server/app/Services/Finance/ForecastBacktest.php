<?php

namespace App\Services\Finance;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * How well the forecast would have done on months that are over. For every finished month t the trend is fitted the way
 * the forecast endpoint fits it, from the ledger as it stood in the month before t, and its answer for t is set against
 * what the books show for t.
 *
 * That endpoint skips the unfinished current month, so a forecast made in month m is fitted on the months up to m - 1
 * and answers for m + 1. The backtest keeps that gap: t is predicted from the months up to t - 2, each window cut with
 * the same 12 month reach the endpoint uses. A month is measured only when its window holds at least two months with
 * entries, the same bar below which the endpoint calls its own answer a placeholder.
 *
 * The two naive baselines see the same window: "last month" is the last month of the fitted series, and "mean" is the
 * mean of the whole fitted series. Errors are predicted minus actual. MAPE leaves out months whose actual is zero, and
 * says how many it left out; WAPE is the summed absolute error over the summed absolute actuals.
 */
class ForecastBacktest
{
    public const MIN_RECORDED_MONTHS = 2;

    public function __construct(private readonly ForecastModel $model) {}

    /**
     * @param  Collection  $populated  the organization's months with entries before $currentMonthStart, as ForecastModel::populatedMonths returns them
     * @return array{rows: array<int, array<string, mixed>>, metrics: array{income: array, expense: array}, latest_holdout: ?array}
     */
    public function run(Collection $populated, Carbon $currentMonthStart): array
    {
        $rows = [];
        if ($populated->isNotEmpty()) {
            $byPeriod = $populated->keyBy('period');
            $lastFinished = $currentMonthStart->copy()->subMonth();

            for ($target = $this->model->periodStart($populated->first()['period']); $target->lte($lastFinished); $target->addMonth()) {
                $row = $this->rowFor($target->copy(), $populated, $byPeriod);
                if ($row) {
                    $rows[] = $row;
                }
            }
        }

        $last = $rows === [] ? null : $rows[array_key_last($rows)];

        return [
            'rows' => $rows,
            'metrics' => [
                'income' => self::metricsFromSums(self::sums($rows, 'income')),
                'expense' => self::metricsFromSums(self::sums($rows, 'expense')),
            ],
            'latest_holdout' => $last && $last['period'] === $currentMonthStart->copy()->subMonth()->format('Y-m') ? $last : null,
        ];
    }

    /**
     * Stored forecasts whose month is over, each beside what that month turned out to hold.
     *
     * @param  iterable  $forecasts  FinancialForecast rows of one organization
     * @return array<int, array<string, mixed>>
     */
    public function savedAgainstActual(iterable $forecasts, Collection $populated, Carbon $currentMonthStart): array
    {
        $byPeriod = $populated->keyBy('period');
        $thisMonth = $currentMonthStart->format('Y-m');
        $saved = [];

        foreach ($forecasts as $forecast) {
            $period = (string) $forecast->forecast_period;
            // Older rows carry free text such as "Q4 2024"; only a Y-m period names a month that can be measured.
            if (! preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $period) || $period >= $thisMonth) {
                continue;
            }

            $saved[] = $this->comparison(
                $period,
                (float) $forecast->predicted_income,
                (float) $forecast->predicted_expense,
                (float) ($byPeriod->get($period)['income'] ?? 0),
                (float) ($byPeriod->get($period)['expense'] ?? 0),
            ) + ['engine' => $forecast->model_details['engine'] ?? null];
        }

        usort($saved, fn (array $a, array $b) => strcmp($a['period'], $b['period']));

        return $saved;
    }

    /** Several organizations' metrics for one side, pooled by adding up their absolute errors rather than averaging their averages. */
    public static function pool(array $metricsList): array
    {
        $total = self::emptySums();
        foreach ($metricsList as $metrics) {
            foreach ($total as $key => $value) {
                $total[$key] = $value + $metrics['sums'][$key];
            }
        }

        return self::metricsFromSums($total);
    }

    private function rowFor(Carbon $target, Collection $populated, Collection $byPeriod): ?array
    {
        $generatedIn = $target->copy()->subMonth();
        $reachStart = $generatedIn->copy()->subMonths(ForecastModel::DEFAULT_MONTHS)->format('Y-m');
        $window = $populated->filter(fn (array $month) => $month['period'] >= $reachStart && $month['period'] < $generatedIn->format('Y-m'))->values();
        if ($window->count() < self::MIN_RECORDED_MONTHS) {
            return null;
        }

        ['monthly' => $monthly] = $this->model->series($window, $generatedIn);
        $forecast = $this->model->localForecast($monthly->all(), $target->format('Y-m'));
        $period = $target->format('Y-m');

        return $this->comparison(
            $period,
            (float) $forecast['predicted_income'],
            (float) $forecast['predicted_expense'],
            (float) ($byPeriod->get($period)['income'] ?? 0),
            (float) ($byPeriod->get($period)['expense'] ?? 0),
        ) + ['baseline' => [
            'last_income' => round((float) $monthly->last()['income'], 2),
            'mean_income' => round((float) $monthly->avg('income'), 2),
            'last_expense' => round((float) $monthly->last()['expense'], 2),
            'mean_expense' => round((float) $monthly->avg('expense'), 2),
        ]];
    }

    private function comparison(string $period, float $predictedIncome, float $predictedExpense, float $actualIncome, float $actualExpense): array
    {
        return [
            'period' => $period,
            'predicted_income' => round($predictedIncome, 2),
            'actual_income' => round($actualIncome, 2),
            'income_error' => round($predictedIncome - $actualIncome, 2),
            'predicted_expense' => round($predictedExpense, 2),
            'actual_expense' => round($actualExpense, 2),
            'expense_error' => round($predictedExpense - $actualExpense, 2),
        ];
    }

    private static function emptySums(): array
    {
        return ['n' => 0, 'abs_error' => 0.0, 'abs_actual' => 0.0, 'pct_error' => 0.0, 'pct_n' => 0, 'last_abs_error' => 0.0, 'mean_abs_error' => 0.0];
    }

    private static function sums(array $rows, string $kind): array
    {
        $sums = self::emptySums();
        foreach ($rows as $row) {
            $actual = $row["actual_{$kind}"];
            $error = abs($row["{$kind}_error"]);
            $sums['n']++;
            $sums['abs_error'] += $error;
            $sums['abs_actual'] += abs($actual);
            if ($actual != 0) {
                $sums['pct_error'] += $error / abs($actual);
                $sums['pct_n']++;
            }
            $sums['last_abs_error'] += abs($row['baseline']["last_{$kind}"] - $actual);
            $sums['mean_abs_error'] += abs($row['baseline']["mean_{$kind}"] - $actual);
        }

        return $sums;
    }

    private static function metricsFromSums(array $sums): array
    {
        $n = $sums['n'];

        return [
            'n' => $n,
            'mae' => $n ? round($sums['abs_error'] / $n, 2) : null,
            'mape' => $sums['pct_n'] ? round($sums['pct_error'] / $sums['pct_n'] * 100, 2) : null,
            'mape_months' => $sums['pct_n'],
            'mape_excluded' => $n - $sums['pct_n'],
            'wape' => $sums['abs_actual'] > 0 ? round($sums['abs_error'] / $sums['abs_actual'] * 100, 2) : null,
            'baseline_last_mae' => $n ? round($sums['last_abs_error'] / $n, 2) : null,
            'baseline_mean_mae' => $n ? round($sums['mean_abs_error'] / $n, 2) : null,
            'sums' => $sums,
        ];
    }
}
