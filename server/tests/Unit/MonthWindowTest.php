<?php

namespace Tests\Unit;

use App\Support\MonthWindow;
use Illuminate\Support\Carbon;
use PHPUnit\Framework\TestCase;

class MonthWindowTest extends TestCase
{
    public function test_it_lists_the_last_months_oldest_first_across_a_year_end(): void
    {
        $this->assertSame(
            ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01'],
            MonthWindow::keys(6, Carbon::parse('2027-01-31 10:00:00')),
        );
    }

    public function test_the_window_starts_on_the_first_of_its_oldest_month_and_ends_with_the_current_month(): void
    {
        $now = Carbon::parse('2026-12-31 23:00:00');

        $this->assertSame('2026-07-01 00:00:00', MonthWindow::start(6, $now)->format('Y-m-d H:i:s'));
        $this->assertSame('2026-12-31 23:59:59', MonthWindow::end($now)->format('Y-m-d H:i:s'));
        $this->assertSame('2026-12', MonthWindow::current($now));
        $this->assertSame('2026-11', MonthWindow::previous($now));
    }

    public function test_the_previous_month_of_the_31st_is_not_skipped(): void
    {
        $this->assertSame('2026-02', MonthWindow::previous(Carbon::parse('2026-03-31')));
        $this->assertSame(['2026-01', '2026-02', '2026-03'], MonthWindow::keys(3, Carbon::parse('2026-03-31')));
    }

    public function test_fill_zero_fills_quiet_months_and_drops_rows_outside_the_window(): void
    {
        $filled = MonthWindow::fill([
            (object) ['period' => '2026-11', 'income' => '1200.5', 'expense' => '300'],
            ['period' => '2026-12', 'income' => 50, 'expense' => 0],
            ['period' => '2025-01', 'income' => 999, 'expense' => 999],
        ], ['income', 'expense'], 3, Carbon::parse('2027-01-15'));

        $this->assertSame([
            ['period' => '2026-11', 'income' => 1200.5, 'expense' => 300.0],
            ['period' => '2026-12', 'income' => 50.0, 'expense' => 0.0],
            ['period' => '2027-01', 'income' => 0.0, 'expense' => 0.0],
        ], $filled);
    }

    public function test_fill_can_return_whole_counts(): void
    {
        $filled = MonthWindow::fill([['period' => '2026-12', 'events' => '4']], ['events'], 2, Carbon::parse('2026-12-10'), counts: true);

        $this->assertSame([['period' => '2026-11', 'events' => 0], ['period' => '2026-12', 'events' => 4]], $filled);
    }
}
