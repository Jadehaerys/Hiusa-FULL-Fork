import { useState } from 'react';
import ChartPanel from '../dashboard/ChartPanel';
import { Button, Field, Select } from '../ui';
import { FORECAST_COLORS, SPENT_COLOR } from '../charts/palette';
import { peso } from '../../lib/format';
import { formatDisplayText } from '../../utils/displayText.js';
import { budgetFigures } from './BudgetFigures';

// Predicted is Dashboard Navy, Allocated (the actual allocation, what the books say) Primary Blue and Spent slate. Amber is
// left to Warning. The rows and the figures name each bar in words, so the colour is never the only cue.
export const BUDGET_COLORS = { predicted: FORECAST_COLORS.predicted, allocated: FORECAST_COLORS.actual, spent: SPENT_COLOR };
export const BUDGET_LABELS = { predicted: 'Predicted allocation', allocated: 'Allocated (actual)', spent: 'Spent' };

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
// recommendation counts only while its advice is current, the same rule the budget card applies. An event budget carries
// its event's title; when budgets of more than one organization are listed, a budget that carries its organization names
// it, so two budgets with the same title stay apart. A "(2)" is added only to a true duplicate inside one group.
export function budgetForecastRows(budgets = []) {
  const shown = budgets.filter((budget) => {
    const figures = budgetFigures(budget);
    return figures.released || figures.hasEntries;
  });
  const organizations = new Set(shown.map((budget) => budget.organization?.id ?? budget.organization_id).filter((id) => id != null));
  const seen = new Map();
  return shown.map((budget) => {
    const figures = budgetFigures(budget);
    const title = formatDisplayText(budget.title) || 'Untitled budget';
    const eventTitle = budget.event ? formatDisplayText(budget.event.title) || null : null;
    const organizationName = organizations.size > 1 && budget.organization ? formatDisplayText(budget.organization.name) || null : null;
    const group = eventTitle ? 'event' : 'general';
    const base = `${eventTitle ? `${eventTitle} - ${title}` : title}${organizationName ? ` (${organizationName})` : ''}`;
    const count = (seen.get(`${group}|${base}`) ?? 0) + 1;
    seen.set(`${group}|${base}`, count);
    const suffix = count > 1 ? ` (${count})` : '';
    return {
      id: budget.id,
      group,
      label: `${base}${suffix}`,
      title: `${title}${suffix}`,
      eventTitle,
      organizationName,
      ...budgetAdvice(budget),
      allocated: Math.max(0, figures.allocated),
      spent: Math.max(0, figures.spent),
    };
  });
}

// One true sentence about the single budget in focus. Every clause is checked against the figures, so it never claims
// more than the numbers say; the forecast clause is left out when there is no current prediction (the note below says so).
function focusSentence(row) {
  const cents = (value) => Math.round(value * 100) / 100;
  let spentPart;
  if (row.allocated <= 0) spentPart = row.spent > 0 ? `Spent is ${peso(row.spent)} and nothing is allocated.` : 'Nothing is allocated or spent yet.';
  else if (row.spent > row.allocated) spentPart = `Spent is ${peso(cents(row.spent - row.allocated))} over the allocation.`;
  else if (row.spent === row.allocated) spentPart = 'Spent equals the allocation.';
  else spentPart = `Spent is ${Math.min(99, Math.round((row.spent / row.allocated) * 100))}% of the allocation.`;

  if (row.predicted == null) return spentPart;
  const gap = cents(row.allocated - row.predicted);
  if (gap > 0) return `${spentPart} The allocation is ${peso(gap)} above the prediction.`;
  if (gap < 0) return `${spentPart} The allocation is ${peso(-gap)} below the prediction.`;
  return `${spentPart} The allocation matches the prediction.`;
}

function BudgetRow({ row }) {
  const widest = Math.max(row.predicted ?? 0, row.allocated, row.spent);
  const context = [row.eventTitle, row.organizationName].filter(Boolean).join(' - ');
  return (
    <li className="min-w-0">
      {context && <p className="break-words text-xs text-ink-muted">{context}</p>}
      <p className="break-words text-sm font-semibold text-ink">{row.title}</p>
      <dl className="mt-1.5 space-y-2">
        {Object.keys(BUDGET_LABELS).map((key) => {
          const value = row[key];
          return (
            <div key={key}>
              <div className="flex items-baseline justify-between gap-3 text-xs">
                <dt className="font-semibold text-ink">{BUDGET_LABELS[key]}</dt>
                <dd className="min-w-0 text-right font-medium tabular-nums text-ink">{value == null ? (row.stale ? 'Out of date' : 'No forecast yet') : peso(value)}</dd>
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
}

// The Budgets tab's chart: for each budget, the forecast's recommended allocation next to what was allocated and spent.
// It reads the budgets the page already holds, so it adds no request of its own. Each budget is a row whose bars scale
// to its own largest figure, so one big fund never flattens the others, and every bar carries its value as text. When
// `onOpenForecasting` is given, a budget without a forecast gets one action to go and make it.
export default function BudgetForecastChart({ budgets, status = 'ready', onRetry, onOpenForecasting, className = '' }) {
  const [focus, setFocus] = useState('all');
  const allRows = budgetForecastRows(budgets);
  const focused = focus === 'all' ? null : allRows.find((row) => String(row.id) === focus);
  const rows = focused ? [focused] : allRows;
  const missing = rows.filter((row) => row.predicted == null && !row.stale);
  const stale = rows.filter((row) => row.stale);
  const eventRows = allRows.filter((row) => row.group === 'event');
  const generalRows = allRows.filter((row) => row.group === 'general');
  const option = (row) => <option key={row.id} value={String(row.id)}>{row.label}</option>;

  return (
    <ChartPanel
      title="Predicted vs actual allocation by budget"
      caption="Predicted comes from the forecast advice. Allocated and Spent come from the books."
      status={status}
      empty={allRows.length === 0 ? 'No budgets to compare yet. A budget shows here once it is approved.' : null}
      onRetry={onRetry}
      className={className}
    >
      {allRows.length > 1 && (
        <Field label="Budget to show" className="max-w-sm [&>div>div:first-child]:min-h-11">
          <Select value={focused ? String(focused.id) : 'all'} onChange={(event) => setFocus(event.target.value)}>
            <option value="all">All budgets</option>
            {eventRows.length > 0 && <optgroup label="Event budgets">{eventRows.map(option)}</optgroup>}
            {generalRows.length > 0 && <optgroup label="General budgets">{generalRows.map(option)}</optgroup>}
          </Select>
        </Field>
      )}
      {focused && <p className="mt-3 text-sm text-ink">{focusSentence(focused)}</p>}
      <ul
        aria-label="Predicted allocation, allocated and spent by budget"
        className={`mt-4 grid gap-x-8 gap-y-5 ${rows.length > 1 ? 'sm:grid-cols-2' : ''}`}
      >
        {rows.map((row) => <BudgetRow key={row.id} row={row} />)}
      </ul>
      {(missing.length > 0 || stale.length > 0) && (
        <div className="mt-4 space-y-2 text-xs text-ink-muted">
          {missing.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p>No forecast yet for {missing.length} {missing.length === 1 ? 'budget' : 'budgets'}.</p>
              {onOpenForecasting && <Button type="button" size="sm" variant="secondary" onClick={onOpenForecasting}>Open Forecast</Button>}
            </div>
          )}
          {stale.length > 0 && <p>Out of date, left out of the predicted allocation: {stale.map((row) => row.label).join(', ')}. Use Get advice on the budget to refresh it.</p>}
        </div>
      )}
    </ChartPanel>
  );
}
