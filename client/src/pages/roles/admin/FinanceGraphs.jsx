import { useEffect, useState } from 'react';
import { ColumnChart, Donut, Meter, TrendChart } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import { compactPeso, peso } from '../../../lib/format';
import { getForecastAccuracy } from '../../../services/financeService';
import { formatDisplayText } from '../../../utils/displayText.js';
import {
  FINANCE_TITLES,
  MIN_FORECAST_MONTHS,
  budgetSummary,
  categoryLabel,
  forecastSeries,
  forecastSummary,
  hasAnyAmount,
  incomeSummary,
  monthColumns,
  monthLabel,
  moneySummary,
} from './graphSupport';

const MONEY_SERIES = [
  { key: 'income', label: 'Income', tone: 'success' },
  { key: 'expense', label: 'Expense', tone: 'danger' },
];

// The ring's hole is about 88px wide; a full peso amount spills over it.
const centerPeso = (value) => compactPeso(value).replace(/\.00$/, '');

function ForecastPanel() {
  const [state, setState] = useState({ status: 'loading', block: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', block: null });
    getForecastAccuracy()
      .then((response) => { if (active) setState({ status: 'ready', block: response.data?.data?.[0] ?? null }); })
      .catch(() => { if (active) setState({ status: 'error', block: null }); });
    return () => { active = false; };
  }, [attempt]);

  const rows = state.block?.backtest?.rows ?? [];
  const enough = Number(state.block?.backtest?.metrics?.income?.n) >= MIN_FORECAST_MONTHS;

  return (
    <ChartPanel
      title={FINANCE_TITLES.forecast}
      status={state.status}
      empty={enough ? null : 'Not enough finished months to compare yet.'}
      summary={forecastSummary(rows)}
      onRetry={() => setAttempt((value) => value + 1)}
      className="sm:col-span-2"
    >
      <div className="hidden sm:block">
        <TrendChart series={forecastSeries(rows)} yFormat={peso} xFormat={monthLabel} />
      </div>
      <div className="sm:hidden">
        <table className="w-full text-sm">
          <caption className="sr-only">Predicted and actual income and expenses for the last 3 finished months</caption>
          <thead>
            <tr className="border-b border-line text-xs font-semibold text-ink-muted">
              <th scope="col" className="py-2 pr-2 text-left">Month</th>
              <th scope="col" className="py-2 pr-2 text-right">Income</th>
              <th scope="col" className="py-2 text-right">Expenses</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(-3).map((row) => (
              <tr key={row.period} className="border-b border-line-soft align-top last:border-b-0">
                <th scope="row" className="py-2.5 pr-2 text-left font-normal text-ink">{monthLabel(row.period)}</th>
                <td className="py-2.5 pr-2 text-right text-xs tabular-nums text-ink">
                  <span className="block">Actual {peso(row.actual_income)}</span>
                  <span className="block text-ink-muted">Predicted {peso(row.predicted_income)}</span>
                </td>
                <td className="py-2.5 text-right text-xs tabular-nums text-ink">
                  <span className="block">Actual {peso(row.actual_expense)}</span>
                  <span className="block text-ink-muted">Predicted {peso(row.predicted_expense)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartPanel>
  );
}

// The money panels of the Graphs view, shared by the Admin and a finance officer. `budget` (allocated, spent) is the
// Admin's approved-budget total; an officer's response has none, so only the per-budget bars are drawn there.
export default function FinanceGraphs({ finance, budget, loading = false }) {
  const status = loading || !finance ? 'loading' : 'ready';
  const byMonth = finance?.by_month ?? [];
  const categories = finance?.income_by_category ?? [];
  const budgets = finance?.budgets ?? [];
  const hasBudget = budgets.length > 0 || Number(budget?.allocated) > 0;

  return (
    <>
      <ChartPanel
        title={FINANCE_TITLES.money}
        status={status}
        empty={hasAnyAmount(byMonth, ['income', 'expense']) ? null : 'No money was recorded in the last 6 months.'}
        summary={moneySummary(byMonth)}
        className="sm:col-span-2"
      >
        <ColumnChart columns={monthColumns(byMonth, ['income', 'expense'])} series={MONEY_SERIES} valueFormat={peso} axisFormat={compactPeso} />
      </ChartPanel>

      <ChartPanel
        title={FINANCE_TITLES.budget}
        status={status}
        empty={hasBudget ? null : 'No approved budget yet. A budget counts once it is approved.'}
        summary={budgetSummary(budget, budgets)}
      >
        <div className="space-y-4">
          {budget && Number(budget.allocated) > 0 && <Meter label="All approved budgets" value={budget.spent} limit={budget.allocated} format={peso} />}
          {budgets.length > 0 && (
            <ul className="space-y-4">
              {budgets.map((entry) => (
                <li key={entry.id}><Meter label={formatDisplayText(entry.title)} value={entry.spent} limit={entry.allocated} format={peso} /></li>
              ))}
            </ul>
          )}
        </div>
      </ChartPanel>

      <ChartPanel
        title={FINANCE_TITLES.income}
        status={status}
        empty={categories.some((entry) => Number(entry.total) > 0) ? null : 'No income was recorded in the last 6 months.'}
        summary={incomeSummary(categories)}
      >
        <Donut segments={categories.map((entry) => ({ label: categoryLabel(entry.category), value: entry.total }))} valueFormat={peso} centerFormat={centerPeso} centerLabel="Income" />
      </ChartPanel>

      <ForecastPanel />
    </>
  );
}
