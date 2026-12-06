import { describe, expect, it } from 'vitest';
import {
  adminKpis,
  balanceChange,
  budgetSummary,
  categoryLabel,
  countSummary,
  FINANCE_TITLES,
  SIX_MONTH_CAPTION,
  forecastEvidence,
  forecastSummary,
  incomeSummary,
  moneySummary,
  monthColumns,
  monthLabel,
  percentUsed,
  taskStateSummary,
} from './graphSupport';

const rows = [
  { period: '2026-11', income: 1000, expense: 500 },
  { period: '2026-12', income: 1500, expense: 400 },
];

describe('graph support', () => {
  it('labels a period by its short month name and lays rows out as chart columns', () => {
    expect(monthLabel('2026-10')).toBe('Oct');
    expect(monthColumns(rows, ['income', 'expense'])).toEqual([
      { label: 'Nov', values: { income: 1000, expense: 500 } },
      { label: 'Dec', values: { income: 1500, expense: 400 } },
    ]);
  });

  it('computes the percent of a budget used, and nothing when none is approved', () => {
    expect(percentUsed(2500, 10000)).toBe(25);
    expect(percentUsed(0, 0)).toBeNull();
  });

  it('says the current month is so far in the money summary', () => {
    expect(moneySummary(rows)).toBe('This month so far: income ₱1,500.00 and expenses ₱400.00. Over the last 6 months: income ₱2,500.00 and expenses ₱900.00.');
  });

  it('summarises the budget total and each budget', () => {
    expect(budgetSummary({ allocated: 10000, spent: 2500 }, [{ title: 'Foundation day', allocated: 4000, spent: 1000 }]))
      .toBe('₱2,500.00 of ₱10,000.00 approved is used, 25%. By budget: Foundation day ₱1,000.00 of ₱4,000.00.');
    expect(budgetSummary({ allocated: 0, spent: 0 }, [])).toBe('');
  });

  it('summarises income by category and names a blank category', () => {
    expect(categoryLabel('')).toBe('Uncategorized');
    expect(incomeSummary([{ category: 'dues', total: 800 }, { category: 'Other', total: 200 }])).toBe('Income of ₱1,000.00 over the last 6 months: Dues ₱800.00, Other ₱200.00.');
  });

  it('summarises tasks and counts with a plural that agrees', () => {
    expect(taskStateSummary({ pending: 2, in_progress: 1, completed: 5, overdue: 0 })).toBe('Pending 2, in progress 1, completed 5, overdue 0.');
    expect(countSummary([{ period: '2026-11', events: 1 }, { period: '2026-12', events: 1 }], 'events', 'event')).toBe('This month so far: 1 event. Over the last 6 months: 2 events.');
  });

  it('summarises the forecast against the books for the latest finished month', () => {
    const forecast = [{ period: '2026-11', predicted_income: 900, predicted_expense: 450, actual_income: 1000, actual_expense: 500 }];
    expect(forecastSummary(forecast)).toContain('In Nov income was predicted at ₱900.00 against ₱1,000.00 recorded');
    expect(forecastSummary(forecast, 'saved')).toContain('the saved forecast and the books are compared');
    expect(forecastSummary([])).toBe('');
  });

  it('draws the month-by-month check when it has three finished months, and the saved forecasts when it does not', () => {
    const row = (period) => ({ period, predicted_income: 900, predicted_expense: 450, actual_income: 1000, actual_expense: 500 });
    const backtest = [row('2026-09'), row('2026-10'), row('2026-11')];
    const saved = [row('2026-11'), row('2026-10'), row('2026-10')];

    expect(forecastEvidence({ backtest: { rows: backtest, metrics: { income: { n: 3 } } }, saved })).toMatchObject({ source: 'backtest', rows: backtest });
    expect(forecastEvidence({ backtest: { rows: backtest.slice(0, 2), metrics: { income: { n: 2 } } }, saved }).source).toBe('saved');
    // One column per month, oldest first, even when a month was saved twice.
    expect(forecastEvidence({ backtest: { rows: [], metrics: { income: { n: 0 } } }, saved }).rows.map((entry) => entry.period)).toEqual(['2026-10', '2026-11']);
    expect(forecastEvidence({ backtest: { rows: [], metrics: { income: { n: 0 } } }, saved: [] })).toEqual({ source: null, rows: [] });
    expect(forecastEvidence(null)).toEqual({ source: null, rows: [] });
  });

  it('keeps the money titles short and says the six months once, in a caption', () => {
    Object.values(FINANCE_TITLES).forEach((title) => expect(title).not.toMatch(/last 6 months/i));
    expect(SIX_MONTH_CAPTION).toBe('Last 6 months. The latest month is so far.');
  });

  it('builds the four admin tiles with changes against last month', () => {
    const tiles = adminKpis({ balance: 12500.5, budget: { allocated: 10000, spent: 2500 }, graphs: { finance: { by_month: rows } } });

    expect(tiles.map((tile) => tile.label)).toEqual(['Balance', 'Income so far this month', 'Expenses so far this month', 'Budget used']);
    expect(tiles[0].change).toMatchObject({ delta: '+₱1,100.00 (10%)', deltaDirection: 'up', deltaTone: 'positive', period: 'vs end of last month' });
    expect(tiles[1].change).toMatchObject({ delta: '+50%', deltaTone: 'positive', period: 'so far, vs all of last month' });
    expect(tiles[2].change).toMatchObject({ delta: '-20%', deltaDirection: 'down', deltaTone: 'positive', period: 'so far, vs all of last month' });
    expect(tiles[3]).toMatchObject({ value: '25%', context: '₱2,500.00 of ₱10,000.00 approved', to: '/dashboard/finance/budget-allocation' });
    // Every tile carries a delta or a context line.
    tiles.forEach((tile) => expect(tile.change?.delta || tile.change?.context || tile.context).toBeTruthy());
    expect(adminKpis({ balance: 0, budget: { allocated: 0, spent: 0 }, graphs: { finance: { by_month: rows } } })[3]).toMatchObject({ value: 'None', context: 'No approved budget yet' });
  });

  it('compares the balance with last month\'s closing balance, never net flow with net flow', () => {
    // Last month's net was +500 and this month's is -100: net against net would read as a 120% fall.
    const flipped = [{ period: '2026-11', income: 1000, expense: 500 }, { period: '2026-12', income: 400, expense: 500 }];
    const fall = balanceChange(10000, flipped);
    expect(fall).toEqual({ delta: '-₱100.00 (1%)', deltaDirection: 'down', deltaTone: 'negative', period: 'vs end of last month' });

    // Last month closed at zero: an amount only, no percent.
    expect(balanceChange(2300, [{ period: '2026-12', income: 2300, expense: 0 }]).delta).toBe('+₱2,300.00');
    // Last month closed negative: still an amount only.
    expect(balanceChange(500, [{ period: '2026-12', income: 800, expense: 0 }]).delta).toBe('+₱800.00');
    expect(balanceChange(1000, [{ period: '2026-12', income: 500, expense: 500 }]).context).toBe('No change vs end of last month');
    expect(balanceChange(1000, []).context).toBe('No earlier figure to compare');
    expect(balanceChange(null, rows).context).toBe('No earlier figure to compare');
  });
});
