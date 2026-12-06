import { useEffect, useState } from 'react';
import { ErrorState, SkeletonTable } from '../ui';
import ColumnChart from '../charts/ColumnChart';
import { FORECAST_COLORS } from '../charts/palette';
import { compactPeso, peso } from '../../lib/format';
import { getForecastAccuracy } from '../../services/financeService';
import { getApiErrorMessage } from '../../utils/apiError';
import { formatDisplayText } from '../../utils/displayText.js';

const MIN_MONTHS = 3;
const MAX_CHART_MONTHS = 6;
// The column labels are cut to the width of one column, so a crowded chart names its months without the year.
const FULL_LABELS_UP_TO = 4;

const NO_SAVED_TO_COMPARE = 'Accuracy shows after three finished months. Generate a forecast on the Forecast page, or keep recording in the ledger.';
const TOO_SHORT_WITH_SAVED = 'Accuracy scores need 3 finished months of ledger history.';

function monthName(period, style = 'short') {
  const [year, month] = String(period).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', { month: style, year: 'numeric', timeZone: 'UTC' });
}

function crowdedMonthName(period, withYear) {
  const [year, month] = String(period).split('-').map(Number);
  const name = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  return withYear ? `${name} ${String(year).slice(-2)}` : name;
}

function Miss({ error }) {
  const amount = Number(error) || 0;
  if (amount === 0) return <span>On the mark</span>;
  return <span>{peso(Math.abs(amount))} <span className="text-xs text-ink-muted">{amount > 0 ? 'too high' : 'too low'}</span></span>;
}

function missSentence(label, metrics) {
  const months = `${metrics.n} month${metrics.n === 1 ? '' : 's'}`;
  return `Average miss on ${label}: ${peso(metrics.mae)} over ${months}; repeating last month would have missed by ${peso(metrics.baseline_last_mae)}, and the average of the earlier months by ${peso(metrics.baseline_mean_mae)}.`;
}

function percentSentence(label, metrics) {
  if (metrics.mape === null) return null;
  const left = metrics.mape_excluded > 0 ? ` ${metrics.mape_excluded} month${metrics.mape_excluded === 1 ? '' : 's'} with no ${label} recorded ${metrics.mape_excluded === 1 ? 'is' : 'are'} left out of this share.` : '';
  return `On ${label}, the forecast was off by ${metrics.mape}% of the actual figure in a typical month.${left}`;
}

// Whether the forecast beat simply repeating last month, on income and on expenses. Null when either baseline is missing.
function beatsLastMonth(metrics) {
  const pairs = [metrics.income, metrics.expense];
  if (pairs.some((entry) => entry.mae == null || entry.baseline_last_mae == null)) return null;
  return pairs.every((entry) => Number(entry.mae) < Number(entry.baseline_last_mae));
}

function MissTile({ label, metrics }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-ink-muted-strong">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{metrics.mae == null ? 'Not measured' : peso(metrics.mae)}</dd>
      <dd className="mt-0.5 text-xs text-ink-muted">{metrics.mape == null ? 'No percentage available' : `${metrics.mape}% of the actual figure`}</dd>
    </div>
  );
}

function AccuracySummary({ metrics }) {
  const beats = beatsLastMonth(metrics);
  const verdict = beats === null ? { text: 'Not measured', style: 'text-ink-muted', note: 'No last-month comparison is available yet.' }
    : beats ? { text: 'Yes', style: 'text-success-strong', note: 'The forecast missed by less than repeating last month would have.' }
      : { text: 'No', style: 'text-warning-strong', note: 'Repeating last month would have been as close or closer.' };

  return (
    <div className="space-y-3">
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
        <MissTile label="Typical miss, income" metrics={metrics.income} />
        <MissTile label="Typical miss, expenses" metrics={metrics.expense} />
        <div>
          <dt className="text-xs font-semibold text-ink-muted-strong">Beats repeating last month?</dt>
          <dd className={`mt-0.5 text-sm font-semibold ${verdict.style}`}>{verdict.text}</dd>
          <dd className="mt-0.5 text-xs text-ink-muted">{verdict.note}</dd>
        </div>
      </dl>
      <details className="text-sm text-ink-muted">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-ink">How this is measured</summary>
        <div className="space-y-1 pb-1">
          <p>{missSentence('income', metrics.income)}</p>
          <p>{missSentence('expenses', metrics.expense)}</p>
          {percentSentence('income', metrics.income) && <p>{percentSentence('income', metrics.income)}</p>}
          {percentSentence('expenses', metrics.expense) && <p>{percentSentence('expenses', metrics.expense)}</p>}
        </div>
      </details>
    </div>
  );
}

// Predicted and actual side by side for the latest months, one chart for income and one for expenses. Used for the saved
// forecasts and for the month-by-month check, which carry the same four figures per month.
function PredictedActualCharts({ rows, titles }) {
  const latest = [...rows].sort((a, b) => String(a.period).localeCompare(String(b.period))).slice(-MAX_CHART_MONTHS);
  const crossesYear = new Set(latest.map((row) => String(row.period).slice(0, 4))).size > 1;
  const monthLabel = (period) => (latest.length <= FULL_LABELS_UP_TO ? monthName(period) : crowdedMonthName(period, crossesYear));
  const series = [
    { key: 'predicted', label: 'Predicted', color: FORECAST_COLORS.predicted },
    { key: 'actual', label: 'Actual', color: FORECAST_COLORS.actual },
  ];
  const chart = (title, predictedKey, actualKey) => (
    <ColumnChart
      title={title}
      columns={latest.map((row) => ({ label: monthLabel(row.period), values: { predicted: row[predictedKey], actual: row[actualKey] } }))}
      series={series}
      valueFormat={peso}
      axisFormat={compactPeso}
    />
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {chart(titles.income, 'predicted_income', 'actual_income')}
      {chart(titles.expense, 'predicted_expense', 'actual_expense')}
    </div>
  );
}

// Below lg the seven columns cannot sit side by side, so each month is a short block of the same figures.
function MonthlyList({ rows }) {
  return (
    <ul aria-label="Predicted and actual income and expenses for each finished month" className="divide-y divide-line-soft border-t border-line lg:hidden">
      {[...rows].reverse().map((row) => (
        <li key={row.period} className="py-3">
          <p className="text-sm font-semibold text-ink">{monthName(row.period)}</p>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {[
              ['Income, actual', row.actual_income], ['Income, predicted', row.predicted_income],
              ['Expenses, actual', row.actual_expense], ['Expenses, predicted', row.predicted_expense],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-ink-muted">{label}</dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{peso(value)}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

function MonthlyTable({ rows }) {
  return (
    <table className="hidden w-full text-sm lg:table">
      <caption className="sr-only">Predicted and actual income and expenses for each finished month</caption>
      <thead>
        <tr className="border-b border-line text-xs font-semibold text-ink-muted">
          <th scope="col" className="py-2 pr-3 text-left">Period</th>
          <th scope="col" className="py-2 pr-3 text-right">Predicted income</th>
          <th scope="col" className="py-2 pr-3 text-right">Actual income</th>
          <th scope="col" className="py-2 pr-3 text-right">Off by <span className="sr-only">(income)</span></th>
          <th scope="col" className="py-2 pr-3 text-right">Predicted expense</th>
          <th scope="col" className="py-2 pr-3 text-right">Actual expense</th>
          <th scope="col" className="py-2 text-right">Off by <span className="sr-only">(expense)</span></th>
        </tr>
      </thead>
      <tbody>
        {[...rows].reverse().map((row) => (
          <tr key={row.period} className="border-b border-line-soft last:border-b-0">
            <th scope="row" className="py-2.5 pr-3 text-left font-normal text-ink">{monthName(row.period)}</th>
            <td className="py-2.5 pr-3 text-right tabular-nums text-ink">{peso(row.predicted_income)}</td>
            <td className="py-2.5 pr-3 text-right tabular-nums text-ink">{peso(row.actual_income)}</td>
            <td className="py-2.5 pr-3 text-right tabular-nums text-ink"><Miss error={row.income_error} /></td>
            <td className="py-2.5 pr-3 text-right tabular-nums text-ink">{peso(row.predicted_expense)}</td>
            <td className="py-2.5 pr-3 text-right tabular-nums text-ink">{peso(row.actual_expense)}</td>
            <td className="py-2.5 text-right tabular-nums text-ink"><Miss error={row.expense_error} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function AccuracyBlock({ block, name }) {
  const { rows, metrics, latest_holdout: latest } = block.backtest;
  const saved = block.saved ?? [];
  const measured = metrics.income.n >= MIN_MONTHS;

  return (
    <div className="space-y-4">
      {name && <h3 className="text-sm font-semibold text-ink">{formatDisplayText(name)}</h3>}
      {saved.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-ink">Saved forecasts against the books</h3>
          <PredictedActualCharts rows={saved} titles={{ income: 'Income, predicted and actual', expense: 'Expenses, predicted and actual' }} />
        </div>
      )}
      {!measured ? (
        <p className="text-sm text-ink-muted">{saved.length > 0 ? TOO_SHORT_WITH_SAVED : NO_SAVED_TO_COMPARE}</p>
      ) : (
        <>
          <AccuracySummary metrics={metrics} />
          {latest && (
            <p className="text-sm text-ink">
              For {monthName(latest.period, 'long')}, a forecast made from the earlier months said income {peso(latest.predicted_income)} and expenses {peso(latest.predicted_expense)}. The books show {peso(latest.actual_income)} and {peso(latest.actual_expense)}.
            </p>
          )}
          <PredictedActualCharts rows={rows} titles={{ income: 'Income by month, predicted and actual', expense: 'Expenses by month, predicted and actual' }} />
          <MonthlyList rows={rows} />
          <MonthlyTable rows={rows} />
        </>
      )}
    </div>
  );
}

// Each finished month predicted from the months before it, beside what the books show. A Department Head gets one
// block per organization of the college, or the one picked in the page's organization filter.
export default function ForecastAccuracy({ organizationId = '', className = '' }) {
  const [state, setState] = useState({ status: 'loading', blocks: [], message: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading', blocks: [], message: '' });
    getForecastAccuracy(organizationId ? { organization_id: organizationId } : {})
      .then((response) => {
        if (!cancelled) setState({ status: 'ready', blocks: response.data?.data ?? [], message: '' });
      })
      .catch((err) => {
        if (!cancelled) setState({ status: 'error', blocks: [], message: getApiErrorMessage(err, 'The forecast accuracy could not be loaded.') });
      });
    return () => { cancelled = true; };
  }, [organizationId, attempt]);

  return (
    <section aria-label="Forecast accuracy" className={`min-w-0 rounded-card border border-line bg-surface p-4 sm:p-5 ${className}`}>
      <h2 className="text-base font-semibold text-ink">Predicted vs actual, month by month</h2>
      <p className="mt-1 text-sm text-ink-muted">Every finished month, predicted from the months before it the way the forecast is made, beside what the books show.</p>
      <div className="mt-4 space-y-6">
        {state.status === 'loading' && <SkeletonTable rows={3} columns={4} className="border-0" />}
        {state.status === 'error' && (
          <ErrorState title="Forecast accuracy could not be loaded" description={state.message} onRetry={() => setAttempt((count) => count + 1)} retryLabel="Retry" className="py-2" />
        )}
        {state.status === 'ready' && state.blocks.length === 0 && <p className="text-sm text-ink-muted">{NO_SAVED_TO_COMPARE}</p>}
        {state.status === 'ready' && state.blocks.map((block) => (
          <AccuracyBlock
            key={block.organization.id}
            block={block}
            name={state.blocks.length > 1 ? (block.organization.acronym ? `${block.organization.name} (${block.organization.acronym})` : block.organization.name) : null}
          />
        ))}
      </div>
    </section>
  );
}
