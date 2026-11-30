<?php

namespace App\Console\Commands;

use App\Models\Organization;
use App\Models\Transaction;
use App\Services\Finance\ForecastBacktest;
use App\Services\Finance\ForecastModel;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class BacktestForecast extends Command
{
    protected $signature = 'forecast:backtest {--organization=* : Organization ids; every organization with ledger entries when left out} {--json= : Write the full result to this file} {--database= : Database connection to read, when not the default}';

    protected $description = 'Measure how close the forecast model would have come on finished months, per organization and pooled (read only)';

    public function handle(ForecastModel $model, ForecastBacktest $backtest): int
    {
        if ($this->option('database')) {
            DB::setDefaultConnection($this->option('database'));
        }

        $ids = array_map('intval', $this->option('organization'));
        $organizations = Organization::query()
            ->when($ids !== [], fn ($query) => $query->whereIn('id', $ids), fn ($query) => $query->whereIn('id', Transaction::query()->select('organization_id')->distinct()))
            ->orderBy('id')
            ->get(['id', 'name', 'acronym']);

        $missing = array_diff($ids, $organizations->pluck('id')->all());
        if ($missing !== []) {
            $this->error('No organization with id '.implode(', ', $missing).'.');

            return self::FAILURE;
        }

        $currentMonthStart = now('Asia/Manila')->startOfMonth();
        $results = $organizations->map(fn (Organization $organization) => [
            'organization' => $organization->only(['id', 'name', 'acronym']),
            ...$backtest->run($model->populatedMonths($organization->id, null, $currentMonthStart), $currentMonthStart),
        ])->all();

        $pooled = [
            'income' => ForecastBacktest::pool(array_column(array_column($results, 'metrics'), 'income')),
            'expense' => ForecastBacktest::pool(array_column(array_column($results, 'metrics'), 'expense')),
        ];

        $tableRows = [];
        foreach ($results as $result) {
            foreach (['income', 'expense'] as $kind) {
                $tableRows[] = $this->tableRow($result['organization']['acronym'] ?: $result['organization']['name'], $kind, $result['metrics'][$kind]);
            }
        }
        foreach (['income', 'expense'] as $kind) {
            $tableRows[] = $this->tableRow('All (pooled)', $kind, $pooled[$kind]);
        }
        $this->table(['Organization', 'Side', 'Months', 'MAE', 'MAPE %', 'MAPE months', 'WAPE %', 'Repeat last month MAE', 'Repeat mean MAE'], $tableRows);

        if ($this->option('json')) {
            file_put_contents($this->option('json'), json_encode([
                'generated_at' => now()->toIso8601String(),
                'organizations' => $results,
                'pooled' => $pooled,
            ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION));
            $this->info('Wrote '.$this->option('json'));
        }

        return self::SUCCESS;
    }

    private function tableRow(string $scope, string $kind, array $metrics): array
    {
        $show = fn ($value) => $value === null ? 'n/a' : (string) $value;

        return [$scope, $kind, $metrics['n'], $show($metrics['mae']), $show($metrics['mape']), $metrics['mape_months'], $show($metrics['wape']), $show($metrics['baseline_last_mae']), $show($metrics['baseline_mean_mae'])];
    }
}
