import { useEffect, useState } from 'react';
import { ColumnChart, Donut, FORECAST_COLORS, Meter } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import PanelLink from '../../../components/dashboard/PanelLink';
import { compactPeso, peso } from '../../../lib/format';
import { getForecastAccuracy } from '../../../services/financeService';
import { formatDisplayText } from '../../../utils/displayText.js';
import {
  BUDGET_PATH,
  FINANCE_TITLES,
  FORECASTING_PATH,
  SIX_MONTH_CAPTION,
  budgetSummary,
  categoryLabel,
  forecastEvidence,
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

const FORECAST_SERIES = [
  { key: 'predicted', label: 'Predicted', color: FORECAST_COLORS.predicted },
  { key: 'actual', label: 'Actual', color: FORECAST_COLORS.actual },
];

const MAX_FORECAST_MONTHS = 6;
const FORECAST_CAPTIONS = {
  saved: 'Your saved forecasts beside what the books show. Finished months only.',
  backtest: 'Forecasts rebuilt from the earlier months beside what the books show. Finished months only.',
};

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

  const { rows, source } = forecastEvidence(state.block);
  const latest = rows.slice(-MAX_FORECAST_MONTHS);
  const pair = (title, predictedKey, actualKey) => (
    <ColumnChart
      title={title}
      columns={latest.map((row) => ({ label: monthLabel(row.period), values: { predicted: row[predictedKey], actual: row[actualKey] } }))}
      series={FORECAST_SERIES}
      valueFormat={peso}
      axisFormat={compactPeso}
    />
  );

  return (
    <ChartPanel
      title={FINANCE_TITLES.forecast}
      caption={source ? FORECAST_CAPTIONS[source] : undefined}
      status={state.status}
      empty={source ? null : 'Not enough finished months to compare yet.'}
      emptyAction={<PanelLink to={FORECASTING_PATH}>Open Forecast</PanelLink>}
      summary={forecastSummary(rows, source ?? undefined)}
      onRetry={() => setAttempt((value) => value + 1)}
      className="sm:col-span-2"
    >
      <div className="hidden gap-6 sm:grid lg:grid-cols-2">
        {pair('Income', 'predicted_income', 'actual_income')}
        {pair('Expenses', 'predicted_expense', 'actual_expense')}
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
      <PanelLink to={FORECASTING_PATH} className="mt-2">Open Forecast</PanelLink>
    </ChartPanel>
  );
}

// The money panels of the Visualization view, shared by the Admin and a finance officer, in the order of the money story:
// what moved each month, what the budgets used, whether the forecast held, then where income comes from. `budget`
// (allocated, spent) is the Admin's approved-budget total, shown by the Budget used tile; an officer's response has
// none. Every budget is one meter, and the panel links to the page that sets predicted beside actual. The parent grid
// packs densely, so the two narrow panels (budgets, income) sit side by side around the full-width forecast.
export default function FinanceGraphs({ finance, budget, loading = false }) {
  const status = loading ? 'loading' : 'ready';
  const byMonth = finance?.by_month ?? [];
  const categories = finance?.income_by_category ?? [];
  const budgets = finance?.budgets ?? [];
  const hasBudget = budgets.length > 0 || Number(budget?.allocated) > 0;

  return (
    <>
      <ChartPanel
        title={FINANCE_TITLES.money}
        caption={SIX_MONTH_CAPTION}
        status={status}
        empty={hasAnyAmount(byMonth, ['income', 'expense']) ? null : 'No money was recorded in the last 6 months.'}
        summary={moneySummary(byMonth)}
        className="sm:col-span-2"
      >
        <ColumnChart columns={monthColumns(byMonth, ['income', 'expense'])} series={MONEY_SERIES} valueFormat={peso} axisFormat={compactPeso} showValues />
      </ChartPanel>

      <ChartPanel
        title={FINANCE_TITLES.budget}
        status={status}
        empty={hasBudget ? null : 'No approved budget yet. A budget counts once it is approved.'}
        summary={budgetSummary(budget, budgets)}
      >
        <div className="space-y-2">
          {budgets.length > 0 && (
            <ul className="space-y-4">
              {budgets.map((entry) => (
                <li key={entry.id}><Meter label={formatDisplayText(entry.title)} value={entry.spent} limit={entry.allocated} format={peso} /></li>
              ))}
            </ul>
          )}
          <PanelLink to={BUDGET_PATH}>See predicted vs actual</PanelLink>
        </div>
      </ChartPanel>

      <ForecastPanel />

      <ChartPanel
        title={FINANCE_TITLES.income}
        status={status}
        empty={categories.some((entry) => Number(entry.total) > 0) ? null : 'No income was recorded in the last 6 months.'}
        summary={incomeSummary(categories)}
      >
        <Donut segments={categories.map((entry) => ({ label: categoryLabel(entry.category), value: entry.total }))} valueFormat={peso} centerFormat={centerPeso} centerLabel="Income" />
      </ChartPanel>
    </>
  );
}
