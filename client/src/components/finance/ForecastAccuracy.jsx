import { useEffect, useState } from 'react';
import { ErrorState, SkeletonTable } from '../ui';
import TrendChart from '../charts/TrendChart';
import ColumnChart from '../charts/ColumnChart';
import { TONE } from '../charts/palette';
import { compactPeso, peso } from '../../lib/format';
import { getForecastAccuracy } from '../../services/financeService';
import { getApiErrorMessage } from '../../utils/apiError';
import { formatDisplayText } from '../../utils/displayText.js';

const MIN_MONTHS = 3;
const PREDICTED = '#0F2F62';
const ACTUAL = '#0B8ED0';
const SAVED_COLUMN_WIDTH = 72;

const NOTHING_TO_COMPARE = [
  'Not enough finished months to measure accuracy yet.',
  "This fills in once a saved forecast's month is over (generate one in Forecasting and let that month end), or once the ledger has recorded transactions in about 5 different months before this one.",
];

function monthName(period, style = 'short') {
  const [year, month] = String(period).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', { month: style, year: 'numeric', timeZone: 'UTC' });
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

function chartSeries(rows) {
  const line = (key, label, color, field, variant) => ({
    key,
    label,
    color,
    variant,
    points: rows.map((row) => ({ x: row.period, y: Number(row[field]) || 0 })),
  });
  // The forecast lines come first so the chart does not join them to the end of an actual line.
  return [
    line('predicted-income', 'Predicted income', TONE.success.fill, 'predicted_income', 'forecast'),
    line('predicted-expense', 'Predicted expenses', TONE.danger.fill, 'predicted_expense', 'forecast'),
    line('actual-income', 'Actual income', TONE.success.fill, 'actual_income', 'actual'),
    line('actual-expense', 'Actual expenses', TONE.danger.fill, 'actual_expense', 'actual'),
  ];
}

// The forecasts this organization saved whose month is over, each beside what that month turned out to hold.
function SavedAgainstActual({ saved }) {
  const columns = (predictedKey, actualKey) => saved.map((row) => ({
    label: monthName(row.period),
    values: { predicted: row[predictedKey], actual: row[actualKey] },
  }));
  const series = [{ key: 'predicted', label: 'Predicted', color: PREDICTED }, { key: 'actual', label: 'Actual', color: ACTUAL }];
  const chart = (title, predictedKey, actualKey) => (
    <div className="overflow-x-auto">
      <div style={{ minWidth: `${saved.length * SAVED_COLUMN_WIDTH + 72}px` }}>
        <ColumnChart title={title} columns={columns(predictedKey, actualKey)} series={series} valueFormat={peso} axisFormat={compactPeso} />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-ink">Saved forecasts against the books</h3>
        <p className="mt-0.5 text-xs text-ink-muted">Each forecast saved for a month that is now over, beside the income and expenses recorded for that month.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {chart('Income, predicted and actual', 'predicted_income', 'actual_income')}
        {chart('Expenses, predicted and actual', 'predicted_expense', 'actual_expense')}
      </div>
    </div>
  );
}

function AccuracyBlock({ block, name }) {
  const { rows, metrics, latest_holdout: latest } = block.backtest;
  const saved = block.saved ?? [];
  const measured = metrics.income.n >= MIN_MONTHS;

  return (
    <div className="space-y-4">
      {name && <h3 className="text-sm font-semibold text-ink">{formatDisplayText(name)}</h3>}
      {saved.length > 0 && <SavedAgainstActual saved={saved} />}
      {!measured ? (
        <div className="space-y-1 text-sm text-ink-muted">
          <p>{NOTHING_TO_COMPARE[0]}</p>
          {saved.length === 0 && <p>{NOTHING_TO_COMPARE[1]}</p>}
        </div>
      ) : (
        <>
          {latest && (
            <p className="text-sm text-ink">
              For {monthName(latest.period, 'long')}, a forecast made from the earlier months said income {peso(latest.predicted_income)} and expenses {peso(latest.predicted_expense)}. The books show {peso(latest.actual_income)} and {peso(latest.actual_expense)}.
            </p>
          )}
          <div className="space-y-1 text-sm text-ink-muted">
            <p>{missSentence('income', metrics.income)}</p>
            <p>{missSentence('expenses', metrics.expense)}</p>
            {percentSentence('income', metrics.income) && <p>{percentSentence('income', metrics.income)}</p>}
            {percentSentence('expenses', metrics.expense) && <p>{percentSentence('expenses', metrics.expense)}</p>}
          </div>
          {/* The chart's axis text is unreadable at phone width, and the table below lists the same figures. */}
          <div className="hidden sm:block">
            <TrendChart title="Predicted and actual by month" series={chartSeries(rows)} yFormat={peso} xFormat={(period) => monthName(period)} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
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
          </div>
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
      <h2 className="text-base font-semibold text-ink">How close the forecast comes</h2>
      <p className="mt-1 text-sm text-ink-muted">Every finished month, predicted from the months before it the way the forecast is made, beside what the books show.</p>
      <div className="mt-4 space-y-6">
        {state.status === 'loading' && <SkeletonTable rows={3} columns={4} className="border-0" />}
        {state.status === 'error' && (
          <ErrorState title="Forecast accuracy could not be loaded" description={state.message} onRetry={() => setAttempt((count) => count + 1)} retryLabel="Retry" className="py-2" />
        )}
        {state.status === 'ready' && state.blocks.length === 0 && <p className="text-sm text-ink-muted">Not enough finished months to measure accuracy yet.</p>}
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
