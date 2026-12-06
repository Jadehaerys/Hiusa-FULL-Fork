import { useState } from 'react';
import { ColumnChart } from '../charts';
import ChartPanel from '../dashboard/ChartPanel';
import { Field, Select } from '../ui';
import { compactPeso, peso } from '../../lib/format';
import { formatDisplayText } from '../../utils/displayText.js';
import { budgetFigures } from './BudgetFigures';

export const BUDGET_FORECAST_TITLE = 'How do the predicted allocations compare with what was allocated and spent?';

// Predicted is Dashboard Navy, Allocated Primary Blue and Spent Warning, whatever the budget's standing; the legend and
// the figures name them in words, so the colour is never the only cue.
export const BUDGET_COLORS = { predicted: '#0F2F62', allocated: '#0B8ED0', spent: '#F59E0B' };
const COLUMN_WIDTH = 96;

// What the forecast advice says for one budget. The recommendation counts only while its advice is current; this is the
// rule the budget card and the chart share. `predicted` is null when there is nothing current to show, and `stale` says
// the advice exists but is out of date.
export function budgetAdvice(budget) {
  const advised = budget.recommended_allocation != null && budget.advice_stale !== true;
  return {
    predicted: advised ? Math.max(0, Number(budget.recommended_allocation) || 0) : null,
    stale: budget.recommended_allocation != null && budget.advice_stale === true,
  };
}

// One row per budget the cards show: what the forecast advice recommended, what was allocated and what has been spent.
// A budget not released and with no entries has nothing spent to compare, so it is left out until it is approved. The
// recommendation counts only while its advice is current, the same rule the budget card applies.
export function budgetForecastRows(budgets = []) {
  const seen = new Map();
  return budgets.flatMap((budget) => {
    const figures = budgetFigures(budget);
    if (!figures.released && !figures.hasEntries) return [];
    const base = formatDisplayText(budget.title) || 'Untitled budget';
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return [{
      id: budget.id,
      label: count > 1 ? `${base} (${count})` : base,
      ...budgetAdvice(budget),
      allocated: Math.max(0, figures.allocated),
      spent: Math.max(0, figures.spent),
    }];
  });
}

function summaryOf(rows) {
  const lines = rows.map((row) => `${row.label}: ${row.predicted == null ? (row.stale ? 'forecast advice out of date' : 'no forecast yet') : `predicted ${peso(row.predicted)}`}, allocated ${peso(row.allocated)}, spent ${peso(row.spent)}${row.spent > row.allocated ? ' (over the allocation)' : ''}.`);
  const missing = rows.filter((row) => row.predicted == null && !row.stale);
  const stale = rows.filter((row) => row.stale);
  return [
    `${rows.length} ${rows.length === 1 ? 'budget' : 'budgets'} compared.`,
    ...lines,
    missing.length > 0 ? `No forecast yet for ${missing.map((row) => row.label).join(', ')}.` : '',
    stale.length > 0 ? `Forecast advice out of date for ${stale.map((row) => row.label).join(', ')}.` : '',
  ].filter(Boolean).join(' ');
}

function MobileList({ rows }) {
  const bars = [['predicted', 'Predicted'], ['allocated', 'Allocated'], ['spent', 'Spent']];
  return (
    <ul className="space-y-4 sm:hidden" aria-label="Predicted, allocated and spent by budget">
      {rows.map((row) => {
        const widest = Math.max(row.predicted ?? 0, row.allocated, row.spent);
        return (
          <li key={row.id}>
            <p className="break-words text-sm font-semibold text-ink">{row.label}</p>
            <dl className="mt-1.5 space-y-2">
              {bars.map(([key, label]) => {
                const value = row[key];
                return (
                  <div key={key}>
                    <div className="flex items-baseline justify-between gap-3 text-xs">
                      <dt className="font-semibold text-ink">{label}</dt>
                      <dd className="min-w-0 text-right font-medium tabular-nums text-ink">{value == null ? 'No forecast yet' : peso(value)}</dd>
                    </div>
                    {value != null && (
                      <div className="mt-1 h-2 w-full rounded-sm bg-subtle" aria-hidden="true">
                        <div className="h-full rounded-sm" style={{ width: `${widest > 0 ? (value / widest) * 100 : 0}%`, backgroundColor: BUDGET_COLORS[key] }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </dl>
          </li>
        );
      })}
    </ul>
  );
}

// The Budgets tab's chart: for each budget, the forecast's recommended allocation next to what was allocated and spent.
// It reads the budgets the page already holds, so it adds no request of its own.
export default function BudgetForecastChart({ budgets, status = 'ready', onRetry, className = '' }) {
  const [focus, setFocus] = useState('all');
  const allRows = budgetForecastRows(budgets);
  const focused = focus === 'all' ? null : allRows.find((row) => String(row.id) === focus);
  const rows = focused ? [focused] : allRows;
  const withForecast = rows.some((row) => row.predicted != null);
  const missing = rows.filter((row) => row.predicted == null && !row.stale);
  const stale = rows.filter((row) => row.stale);

  const series = [
    ...(withForecast ? [{ key: 'predicted', label: 'Predicted', color: BUDGET_COLORS.predicted }] : []),
    { key: 'allocated', label: 'Allocated', color: BUDGET_COLORS.allocated },
    { key: 'spent', label: 'Spent', color: BUDGET_COLORS.spent },
  ];
  const columns = rows.map((row) => ({
    label: row.label,
    values: { predicted: row.predicted, allocated: row.allocated, spent: row.spent },
  }));

  return (
    <ChartPanel
      title="Predicted vs actual by budget"
      status={status}
      empty={allRows.length === 0 ? 'No budgets to compare yet. A budget shows here once it is approved.' : null}
      summary={summaryOf(rows)}
      onRetry={onRetry}
      className={className}
    >
      <p className="text-xs text-ink-muted">{BUDGET_FORECAST_TITLE}</p>
      {allRows.length > 1 && (
        <Field label="Budget to show" className="mt-3 max-w-sm [&>div>div:first-child]:min-h-11">
          <Select value={focused ? String(focused.id) : 'all'} onChange={(event) => setFocus(event.target.value)}>
            <option value="all">All budgets</option>
            {allRows.map((row) => <option key={row.id} value={String(row.id)}>{row.label}</option>)}
          </Select>
        </Field>
      )}
      <div className="mt-3 hidden overflow-x-auto pt-2 sm:block">
        <div style={{ minWidth: `${rows.length * COLUMN_WIDTH + 72}px` }}>
          <ColumnChart columns={columns} series={series} valueFormat={peso} axisFormat={compactPeso} missingLabel="No forecast yet" />
        </div>
      </div>
      <div className="mt-3">
        <MobileList rows={rows} />
      </div>
      {(missing.length > 0 || stale.length > 0) && (
        <div className="mt-3 space-y-1 text-xs text-ink-muted">
          {missing.length > 0 && <p>No forecast yet: {missing.map((row) => row.label).join(', ')}. Generate a forecast in Forecasting to see a predicted allocation.</p>}
          {stale.length > 0 && <p>Out of date, left out of Predicted: {stale.map((row) => row.label).join(', ')}. Use Get advice on the budget to refresh it.</p>}
        </div>
      )}
    </ChartPanel>
  );
}
