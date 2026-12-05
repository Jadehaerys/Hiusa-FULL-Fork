<?php

namespace App\Support;

use Illuminate\Support\Carbon;

/**
 * The months a dashboard graph draws: the last N calendar months ending with the current one, in the app's timezone,
 * oldest first. A query groups by `SUBSTR(<date column>, 1, 7)` (the first seven characters of a stored date are its
 * year and month on every database the app runs on) between start() and end(); fill() then lays the rows over every
 * month of the window so a quiet month is a zero, never a gap or a missing bar.
 */
final class MonthWindow
{
    public const DEFAULT_MONTHS = 6;

    /** @return list<string> `Y-m` keys, oldest first, the last one being the month of $now. */
    public static function keys(int $months = self::DEFAULT_MONTHS, ?Carbon $now = null): array
    {
        $last = ($now ?? Carbon::now())->copy()->startOfMonth();

        return array_map(fn (int $back) => $last->copy()->subMonthsNoOverflow($back)->format('Y-m'), range(max(1, $months) - 1, 0));
    }

    /** The first moment of the oldest month in the window. */
    public static function start(int $months = self::DEFAULT_MONTHS, ?Carbon $now = null): Carbon
    {
        return ($now ?? Carbon::now())->copy()->startOfMonth()->subMonthsNoOverflow(max(1, $months) - 1);
    }

    /** The last moment of the month of $now. */
    public static function end(?Carbon $now = null): Carbon
    {
        return ($now ?? Carbon::now())->copy()->endOfMonth();
    }

    public static function current(?Carbon $now = null): string
    {
        return ($now ?? Carbon::now())->format('Y-m');
    }

    public static function previous(?Carbon $now = null): string
    {
        return ($now ?? Carbon::now())->copy()->startOfMonth()->subMonthNoOverflow()->format('Y-m');
    }

    /**
     * Lay grouped rows over every month of the window. Each row carries `period` (`Y-m`) and the named fields; a month
     * with no row, and any row outside the window, is dealt with by zero-filling and dropping.
     *
     * @param  iterable<array<string, mixed>|object>  $rows
     * @param  list<string>  $fields
     * @return list<array<string, int|float|string>>
     */
    public static function fill(iterable $rows, array $fields, int $months = self::DEFAULT_MONTHS, ?Carbon $now = null, bool $counts = false): array
    {
        $byPeriod = [];
        foreach ($rows as $row) {
            $row = (array) $row;
            $byPeriod[(string) $row['period']] = $row;
        }

        return array_map(function (string $period) use ($byPeriod, $fields, $counts) {
            $filled = ['period' => $period];
            foreach ($fields as $field) {
                $value = (float) ($byPeriod[$period][$field] ?? 0);
                $filled[$field] = $counts ? (int) $value : round($value, 2);
            }

            return $filled;
        }, self::keys($months, $now));
    }
}
