import { peso } from '../../../lib/format';
import { TONE } from '../../../components/charts/palette';
import kpiChange from '../../../components/dashboard/kpiChange';
import { formatDisplayText } from '../../../utils/displayText.js';

export const FINANCE_TITLES = {
  money: 'How much came in and went out each month in the last 6 months?',
  budget: 'How much of the approved budget is used?',
  income: 'Where does the money come from?',
  forecast: 'Is the forecast close to what happened?',
};

export const MIN_FORECAST_MONTHS = 3;

export function monthLabel(period) {
  const [year, month] = String(period).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}

export const monthColumns = (rows = [], fields = []) => rows.map((row) => ({
  label: monthLabel(row.period),
  values: Object.fromEntries(fields.map((field) => [field, Number(row[field]) || 0])),
}));

export const sumOf = (rows = [], field) => rows.reduce((sum, row) => sum + (Number(row[field]) || 0), 0);

export const thisMonth = (rows = [], field) => rows.length > 0 ? Number(rows[rows.length - 1][field]) || 0 : null;

export const lastMonth = (rows = [], field) => rows.length > 1 ? Number(rows[rows.length - 2][field]) || 0 : null;

export const netOf = (row) => (row ? (Number(row.income) || 0) - (Number(row.expense) || 0) : null);

export const hasAnyAmount = (rows = [], fields = []) => rows.some((row) => fields.some((field) => Number(row[field]) > 0));

export const percentUsed = (spent, allocated) => (Number(allocated) > 0 ? Math.round((Number(spent) / Number(allocated)) * 100) : null);

export function moneySummary(rows = []) {
  const now = rows[rows.length - 1];
  return `This month so far: income ${peso(now?.income)} and expenses ${peso(now?.expense)}. Over the last 6 months: income ${peso(sumOf(rows, 'income'))} and expenses ${peso(sumOf(rows, 'expense'))}.`;
}

export function budgetSummary(budget, budgets = []) {
  const used = budget ? percentUsed(budget.spent, budget.allocated) : null;
  const overall = used === null ? '' : `${peso(budget.spent)} of ${peso(budget.allocated)} approved is used, ${used}%. `;
  const each = budgets.map((entry) => `${formatDisplayText(entry.title)} ${peso(entry.spent)} of ${peso(entry.allocated)}`).join('; ');
  return `${overall}${each ? `By budget: ${each}.` : ''}`.trim();
}

export const categoryLabel = (category) => formatDisplayText(category) || 'Uncategorized';

export function incomeSummary(categories = []) {
  const total = categories.reduce((sum, entry) => sum + (Number(entry.total) || 0), 0);
  return `Income of ${peso(total)} over the last 6 months: ${categories.map((entry) => `${categoryLabel(entry.category)} ${peso(entry.total)}`).join(', ')}.`;
}

export function forecastSummary(rows = []) {
  const last = rows[rows.length - 1];
  if (!last) return '';
  return `Over the last ${rows.length} finished months the forecast and the books are compared. In ${monthLabel(last.period)} income was predicted at ${peso(last.predicted_income)} against ${peso(last.actual_income)} recorded, and expenses at ${peso(last.predicted_expense)} against ${peso(last.actual_expense)}.`;
}

export function taskStateSummary(byStatus = {}) {
  return `Pending ${byStatus.pending ?? 0}, in progress ${byStatus.in_progress ?? 0}, completed ${byStatus.completed ?? 0}, overdue ${byStatus.overdue ?? 0}.`;
}

export function countSummary(rows = [], field, noun) {
  const now = rows[rows.length - 1];
  const was = (count) => `${count} ${noun}${count === 1 ? '' : 's'}`;
  return `This month so far: ${was(Number(now?.[field]) || 0)}. Over the last 6 months: ${was(sumOf(rows, field))}.`;
}

export function forecastSeries(rows) {
  const line = (key, label, color, field, variant) => ({
    key,
    label,
    color,
    variant,
    points: rows.map((row) => ({ x: row.period, y: Number(row[field]) || 0 })),
  });
  return [
    line('predicted-income', 'Predicted income', TONE.success.fill, 'predicted_income', 'forecast'),
    line('predicted-expense', 'Predicted expenses', TONE.danger.fill, 'predicted_expense', 'forecast'),
    line('actual-income', 'Actual income', TONE.success.fill, 'actual_income', 'actual'),
    line('actual-expense', 'Actual expenses', TONE.danger.fill, 'actual_expense', 'actual'),
  ];
}

// The balance is a stock, not a flow: it is compared with what it closed at last month (today's balance less this
// month's net), never with last month's net flow, which flips sign and gives a meaningless percent. The size is always
// an amount; the percent is added only when last month closed above zero.
export function balanceChange(balance, rows = []) {
  const net = netOf(rows[rows.length - 1]);
  const period = 'vs end of last month';
  if (net === null || balance === null || balance === undefined || balance === '' || !Number.isFinite(Number(balance))) {
    return { context: 'No earlier figure to compare' };
  }
  if (net === 0) return { context: `No change ${period}` };

  const closing = Number(balance) - net;
  const percent = closing > 0 ? ` (${Math.round((Math.abs(net) / closing) * 100)}%)` : '';
  return {
    delta: `${net > 0 ? '+' : '-'}${peso(Math.abs(net))}${percent}`,
    deltaDirection: net > 0 ? 'up' : 'down',
    deltaTone: net > 0 ? 'positive' : 'negative',
    period,
  };
}

export function balanceKpi(balance, rows = []) {
  return {
    key: 'balance',
    label: 'Balance',
    value: peso(balance),
    change: balanceChange(balance, rows),
  };
}

export function adminKpis(data) {
  const rows = data.graphs?.finance?.by_month ?? [];
  const budget = data.budget;
  const used = percentUsed(budget?.spent, budget?.allocated);

  return [
    balanceKpi(data.balance, rows),
    {
      key: 'income',
      label: 'Income this month',
      value: peso(thisMonth(rows, 'income')),
      change: kpiChange(thisMonth(rows, 'income'), lastMonth(rows, 'income'), { format: peso }),
    },
    {
      key: 'expense',
      label: 'Expenses this month',
      value: peso(thisMonth(rows, 'expense')),
      change: kpiChange(thisMonth(rows, 'expense'), lastMonth(rows, 'expense'), { higherIsBetter: false, format: peso }),
    },
    {
      key: 'budget',
      label: 'Budget used',
      value: used === null ? 'None' : `${used}%`,
      context: used === null ? 'No approved budget yet' : `${peso(budget.spent)} of ${peso(budget.allocated)} approved`,
    },
  ];
}
