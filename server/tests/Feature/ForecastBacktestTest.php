<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Transaction;
use App\Models\User;
use App\Services\Finance\ForecastModel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\Concerns\CreatesCollegeFixtures;
use Tests\TestCase;

/**
 * The expected numbers below are worked by hand from the ledgers in these helpers, not read back from the code.
 *
 * Ledger A, January to August 2026 (income / expense):
 *   1000/600, 1200/700, 1100/900, 1500/800, 1400/1000, 1600/900, 1800/1100, 1700/1200
 * A forecast made in month m is fitted on the months up to m - 1 and answers for m + 1, so April is predicted from
 * January and February (x = 0, 1; target x = 3):
 *   income  slope 200, intercept 1000 -> 1600 against 1500 actual, off by +100
 *   expense slope 100, intercept 600  -> 900  against 800 actual,  off by +100
 * and May from January to March (x = 0, 1, 2; target x = 4):
 *   income  mean 1100, slope 50,  intercept 1050     -> 1250   against 1400 actual, off by -150
 *   expense mean 733.33, slope 150, intercept 583.33 -> 1183.33 against 1000 actual, off by +183.33
 */
class ForecastBacktestTest extends TestCase
{
    use CreatesCollegeFixtures;
    use RefreshDatabase;

    private const LEDGER_A = [
        '2026-01' => [1000, 600], '2026-02' => [1200, 700], '2026-03' => [1100, 900], '2026-04' => [1500, 800],
        '2026-05' => [1400, 1000], '2026-06' => [1600, 900], '2026-07' => [1800, 1100], '2026-08' => [1700, 1200],
    ];

    // June has no income: a month whose actual is zero cannot give a percentage error. August is predicted below zero
    // (fit 1000, 1000, 1000, 0: slope -300, intercept 1150, x = 5 gives -350) and is held at zero.
    private const LEDGER_B = [
        '2026-03' => [1000, 500], '2026-04' => [1000, 500], '2026-05' => [1000, 500],
        '2026-06' => [0, 500], '2026-07' => [1000, 500], '2026-08' => [1000, 500],
    ];

    private const EXPECTED_A = [
        ['2026-04', 1600.00, 1500.00, 100.00, 900.00, 800.00, 100.00],
        ['2026-05', 1250.00, 1400.00, -150.00, 1183.33, 1000.00, 183.33],
        ['2026-06', 1690.00, 1600.00, 90.00, 1030.00, 900.00, 130.00],
        ['2026-07', 1680.00, 1800.00, -120.00, 1160.00, 1100.00, 60.00],
        ['2026-08', 1814.29, 1700.00, 114.29, 1112.38, 1200.00, -87.62],
    ];

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function ledger(Organization $organization, User $recorder, array $months): void
    {
        foreach ($months as $month => [$income, $expense]) {
            foreach (['income' => $income, 'expense' => $expense] as $type => $amount) {
                if ($amount > 0) {
                    Transaction::create([
                        'organization_id' => $organization->id,
                        'recorded_by' => $recorder->school_id,
                        'type' => $type,
                        'category' => 'General',
                        'description' => "{$month} {$type}",
                        'amount' => $amount,
                        'transaction_date' => "{$month}-10 12:00:00",
                    ]);
                }
            }
        }
    }

    private function adminWithLedger(array $months): User
    {
        $organization = Organization::factory()->create();
        $admin = User::factory()->admin()->create(['organization_id' => $organization->id]);
        $this->ledger($organization, $admin, $months);

        return $admin;
    }

    private function assertRows(array $expected, array $rows): void
    {
        $this->assertCount(count($expected), $rows);
        foreach ($expected as $index => [$period, $predictedIncome, $actualIncome, $incomeError, $predictedExpense, $actualExpense, $expenseError]) {
            $row = $rows[$index];
            $this->assertSame($period, $row['period']);
            foreach (['predicted_income' => $predictedIncome, 'actual_income' => $actualIncome, 'income_error' => $incomeError, 'predicted_expense' => $predictedExpense, 'actual_expense' => $actualExpense, 'expense_error' => $expenseError] as $key => $value) {
                $this->assertEqualsWithDelta($value, $row[$key], 0.005, "{$period} {$key}");
            }
        }
    }

    public function test_every_finished_month_is_predicted_from_earlier_months_and_scored_against_the_books(): void
    {
        Carbon::setTestNow('2026-09-15 10:00:00');
        Sanctum::actingAs($this->adminWithLedger(self::LEDGER_A));

        $block = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data.0.backtest');

        $this->assertRows(self::EXPECTED_A, $block['rows']);

        // Income misses 100, 150, 90, 120, 114.29: MAE 574.29 / 5, MAPE the mean of 6.67, 10.71, 5.63, 6.67, 6.72 percent,
        // WAPE 574.29 / 8000. Repeating the last fitted month misses 300, 200, 100, 400, 100 (240 on average); the mean
        // of the fitted months misses 400, 300, 400, 560, 400 (412 on average).
        $income = $block['metrics']['income'];
        $this->assertSame(5, $income['n']);
        $this->assertEqualsWithDelta(114.86, $income['mae'], 0.005);
        $this->assertEqualsWithDelta(7.28, $income['mape'], 0.005);
        $this->assertSame(5, $income['mape_months']);
        $this->assertSame(0, $income['mape_excluded']);
        $this->assertEqualsWithDelta(7.18, $income['wape'], 0.005);
        $this->assertEqualsWithDelta(240.0, $income['baseline_last_mae'], 0.005);
        $this->assertEqualsWithDelta(412.0, $income['baseline_mean_mae'], 0.005);

        $expense = $block['metrics']['expense'];
        $this->assertSame(5, $expense['n']);
        $this->assertEqualsWithDelta(112.19, $expense['mae'], 0.005);
        $this->assertEqualsWithDelta(11.61, $expense['mape'], 0.005);
        $this->assertEqualsWithDelta(11.22, $expense['wape'], 0.005);
        $this->assertEqualsWithDelta(140.0, $expense['baseline_last_mae'], 0.005);
        $this->assertEqualsWithDelta(250.0, $expense['baseline_mean_mae'], 0.005);

        $this->assertSame('2026-08', $block['latest_holdout']['period']);
        $this->assertEqualsWithDelta(1814.29, $block['latest_holdout']['predicted_income'], 0.005);
        $this->assertEqualsWithDelta(1700.0, $block['latest_holdout']['actual_income'], 0.005);
    }

    public function test_the_unfinished_current_month_is_never_scored(): void
    {
        Carbon::setTestNow('2026-08-15 10:00:00');
        Sanctum::actingAs($this->adminWithLedger(self::LEDGER_A));

        $block = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data.0.backtest');

        $this->assertSame(['2026-04', '2026-05', '2026-06', '2026-07'], array_column($block['rows'], 'period'));
        $this->assertSame('2026-07', $block['latest_holdout']['period']);
    }

    public function test_the_backtest_row_equals_what_the_forecast_endpoint_answered_for_that_month(): void
    {
        $admin = $this->adminWithLedger(self::LEDGER_A);
        Sanctum::actingAs($admin);

        // The endpoint called during month t - 1 fits the months up to t - 2 and answers for t. The php fallback is
        // the only engine in tests (the AI service is disabled), the same code the backtest uses.
        $answered = [];
        foreach (['2026-04', '2026-06', '2026-08'] as $period) {
            Carbon::setTestNow(Carbon::parse("{$period}-01", 'Asia/Manila')->subMonth()->setTime(9, 0));
            $forecast = $this->postJson('/api/forecasts/generate')->assertCreated();
            $this->assertSame($period, $forecast->json('forecast_period'));
            $this->assertSame('php-fallback', $forecast->json('model_details.engine'));
            $answered[$period] = $forecast->json();
        }

        Carbon::setTestNow('2026-09-15 10:00:00');
        $data = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data.0');
        $rows = collect($data['backtest']['rows'])->keyBy('period');

        foreach ($answered as $period => $forecast) {
            $this->assertEqualsWithDelta((float) $forecast['predicted_income'], $rows[$period]['predicted_income'], 0.0001, "{$period} income");
            $this->assertEqualsWithDelta((float) $forecast['predicted_expense'], $rows[$period]['predicted_expense'], 0.0001, "{$period} expense");
        }

        $saved = collect($data['saved'])->keyBy('period');
        $this->assertSame(['2026-04', '2026-06', '2026-08'], $saved->keys()->all());
        $this->assertEqualsWithDelta(1690.0, $saved['2026-06']['predicted_income'], 0.005);
        $this->assertEqualsWithDelta(1600.0, $saved['2026-06']['actual_income'], 0.005);
        $this->assertEqualsWithDelta(90.0, $saved['2026-06']['income_error'], 0.005);
        $this->assertEqualsWithDelta(130.0, $saved['2026-06']['expense_error'], 0.005);
        $this->assertSame('php-fallback', $saved['2026-06']['engine']);
    }

    public function test_mape_leaves_out_months_with_nothing_actually_recorded_and_says_so(): void
    {
        Carbon::setTestNow('2026-09-15 10:00:00');
        Sanctum::actingAs($this->adminWithLedger(self::LEDGER_B));

        $block = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data.0.backtest');

        $this->assertRows([
            ['2026-06', 1000.0, 0.0, 1000.0, 500.0, 500.0, 0.0],
            ['2026-07', 1000.0, 1000.0, 0.0, 500.0, 500.0, 0.0],
            ['2026-08', 0.0, 1000.0, -1000.0, 500.0, 500.0, 0.0],
        ], $block['rows']);

        $income = $block['metrics']['income'];
        $this->assertSame(3, $income['n']);
        $this->assertSame(2, $income['mape_months']);
        $this->assertSame(1, $income['mape_excluded']);
        // July is exact and August is out by all of 1000: 0 and 100 percent give 50, not the 33.3 that counting June would give.
        $this->assertEqualsWithDelta(50.0, $income['mape'], 0.005);
        $this->assertEqualsWithDelta(666.67, $income['mae'], 0.005);
        $this->assertEqualsWithDelta(100.0, $income['wape'], 0.005);

        $this->assertSame(0.0, (float) $block['metrics']['expense']['mae']);
        $this->assertSame(0, $block['metrics']['expense']['mape_excluded']);
    }

    public function test_a_ledger_with_fewer_than_two_earlier_months_has_nothing_to_measure(): void
    {
        Carbon::setTestNow('2026-09-15 10:00:00');
        Sanctum::actingAs($this->adminWithLedger(['2026-07' => [1000, 500], '2026-08' => [1100, 600]]));

        $block = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data.0.backtest');

        $this->assertSame([], $block['rows']);
        $this->assertSame(0, $block['metrics']['income']['n']);
        $this->assertNull($block['metrics']['income']['mae']);
        $this->assertNull($block['latest_holdout']);
    }

    public function test_a_department_head_reads_each_organization_of_the_college_and_no_other(): void
    {
        Carbon::setTestNow('2026-09-15 10:00:00');
        $computing = $this->makeCollege('CCS');
        $business = $this->makeCollege('CBE');
        $first = $this->makeCollegeStudentOrganization($computing, ['name' => 'Alpha Society']);
        $second = $this->makeCollegeStudentOrganization($computing, ['name' => 'Beta Society']);
        $other = $this->makeCollegeStudentOrganization($business);
        $head = $this->makeCollegeHead($computing);
        foreach ([$first, $second, $other] as $organization) {
            $this->ledger($organization, User::factory()->admin()->create(['organization_id' => $organization->id]), self::LEDGER_A);
        }

        Sanctum::actingAs($head);
        $all = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data');
        $this->assertSame([$first->id, $second->id], array_column(array_column($all, 'organization'), 'id'));
        $this->assertCount(5, $all[0]['backtest']['rows']);

        $one = $this->getJson('/api/forecasts/accuracy?organization_id='.$second->id)->assertOk()->json('data');
        $this->assertSame([$second->id], array_column(array_column($one, 'organization'), 'id'));

        $this->getJson('/api/forecasts/accuracy?organization_id='.$other->id)->assertUnprocessable();

        Sanctum::actingAs(User::factory()->admin()->create(['organization_id' => $first->id]));
        $own = $this->getJson('/api/forecasts/accuracy')->assertOk()->json('data');
        $this->assertSame([$first->id], array_column(array_column($own, 'organization'), 'id'));
    }

    public function test_a_member_without_finance_access_is_refused(): void
    {
        $organization = Organization::factory()->create();
        Sanctum::actingAs(User::factory()->create(['organization_id' => $organization->id, 'role' => 'STUDENT']));

        $this->getJson('/api/forecasts/accuracy')->assertForbidden();
    }

    public function test_the_command_refuses_an_organization_that_does_not_exist(): void
    {
        $this->artisan('forecast:backtest', ['--organization' => [987654]])
            ->expectsOutputToContain('No organization with id 987654.')
            ->assertFailed();
    }

    public function test_the_command_prints_per_organization_and_pooled_figures_and_writes_the_full_result(): void
    {
        Carbon::setTestNow('2026-09-15 10:00:00');
        $first = Organization::factory()->create(['acronym' => 'AAA']);
        $second = Organization::factory()->create(['acronym' => 'BBB']);
        $this->ledger($first, User::factory()->admin()->create(['organization_id' => $first->id]), self::LEDGER_A);
        $this->ledger($second, User::factory()->admin()->create(['organization_id' => $second->id]), self::LEDGER_B);
        $path = sys_get_temp_dir().DIRECTORY_SEPARATOR.'forecast-backtest-'.uniqid().'.json';

        try {
            $this->artisan('forecast:backtest', ['--json' => $path])
                ->expectsTable(
                    ['Organization', 'Side', 'Months', 'MAE', 'MAPE %', 'MAPE months', 'WAPE %', 'Repeat last month MAE', 'Repeat mean MAE'],
                    [
                        ['AAA', 'income', 5, '114.86', '7.28', 5, '7.18', '240', '412'],
                        ['AAA', 'expense', 5, '112.19', '11.61', 5, '11.22', '140', '250'],
                        ['BBB', 'income', 3, '666.67', '50', 2, '100', '666.67', '416.67'],
                        ['BBB', 'expense', 3, '0', '0', 3, '0', '0', '0'],
                        // Pooled income MAE is (574.29 + 2000) / 8, not the 390.76 that averaging 114.86 and 666.67 gives.
                        ['All (pooled)', 'income', 8, '321.79', '19.49', 7, '25.74', '400', '413.75'],
                        ['All (pooled)', 'expense', 8, '70.12', '7.25', 8, '8.63', '87.5', '156.25'],
                    ],
                )
                ->assertSuccessful();

            $written = json_decode(file_get_contents($path), true);
            $this->assertSame([$first->id, $second->id], array_column(array_column($written['organizations'], 'organization'), 'id'));
            $this->assertCount(5, $written['organizations'][0]['rows']);
            $this->assertSame('2026-08', $written['organizations'][1]['latest_holdout']['period']);
            $this->assertEqualsWithDelta(321.79, $written['pooled']['income']['mae'], 0.005);
            $this->assertSame(8, $written['pooled']['expense']['n']);
        } finally {
            @unlink($path);
        }
    }

    public function test_the_months_are_summed_in_one_grouped_read_with_exact_date_bounds(): void
    {
        $organization = Organization::factory()->create();
        $recorder = User::factory()->admin()->create(['organization_id' => $organization->id]);
        $entry = fn (string $type, string $amount, string $date) => Transaction::create([
            'organization_id' => $organization->id, 'recorded_by' => $recorder->school_id, 'type' => $type,
            'category' => 'General', 'description' => 'x', 'amount' => $amount, 'transaction_date' => $date,
        ]);
        $entry('income', '100.10', '2026-08-31 23:59:59');
        $entry('income', '200.20', '2026-09-01 00:00:00');
        $entry('expense', '50.05', '2026-09-30 12:00:00');
        $entry('income', '300.30', '2026-10-31 23:59:59');
        $entry('expense', '70.07', '2026-10-31 23:59:59');
        $entry('income', '999.00', '2026-11-01 00:00:00');

        DB::enableQueryLog();
        $months = (new ForecastModel)->populatedMonths($organization->id, Carbon::parse('2026-09-01'), Carbon::parse('2026-11-01'));
        $log = DB::getQueryLog();

        $this->assertSame([
            ['period' => '2026-09', 'income' => 200.20, 'expense' => 50.05],
            ['period' => '2026-10', 'income' => 300.30, 'expense' => 70.07],
        ], $months->all());
        $this->assertCount(1, $log);
        $this->assertStringContainsStringIgnoringCase('group by', $log[0]['query']);
    }
}
