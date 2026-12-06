import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FinanceGraphs from './FinanceGraphs';

const mocks = vi.hoisted(() => ({ getForecastAccuracy: vi.fn() }));
vi.mock('../../../services/financeService', () => ({ getForecastAccuracy: mocks.getForecastAccuracy }));

const periods = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];

const finance = {
  by_month: periods.map((period, index) => ({ period, income: index === 5 ? 1500 : 1000, expense: 400 })),
  income_by_category: [{ category: 'dues', total: 4000 }],
  budgets: [{ id: 1, title: 'Foundation Day', allocated: 4000, spent: 3300 }],
};

const accuracy = (rows, n, saved = []) => ({ data: { data: [{ organization: { id: 1, name: 'Org' }, saved, backtest: { rows, metrics: { income: { n }, expense: { n } }, latest_holdout: null } }] } });
const row = (period, predicted, actual) => ({ period, predicted_income: predicted, predicted_expense: predicted / 2, actual_income: actual, actual_expense: actual / 2 });
const finished = [row('2026-08', 800, 900), row('2026-09', 900, 1000), row('2026-10', 950, 1000), row('2026-11', 980, 1000)];

const MONEY_TITLE = 'How much came in and went out each month?';
const BUDGET_TITLE = 'How much of the approved budget is used?';
const INCOME_TITLE = 'Where does the money come from?';
const FORECAST_TITLE = 'Predicted vs actual, month by month';
const forecastPanel = () => screen.getByRole('region', { name: FORECAST_TITLE });
const renderGraphs = (props) => render(<MemoryRouter><FinanceGraphs {...props} /></MemoryRouter>);

describe('FinanceGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(finished, 4));
  });

  it('draws the money panels from the finance block with one meter per budget and no aggregate meter', async () => {
    renderGraphs({ finance, budget: { allocated: 10000, spent: 2500, remaining: 7500 } });

    expect(screen.getByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱400.00' })).toBeInTheDocument();
    expect(screen.queryByRole('meter', { name: 'All approved budgets' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('meter')).toHaveLength(1);
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toHaveAttribute('aria-valuenow', '3300');
    // One category holds all the income, so it is a sentence, not a full ring.
    expect(screen.getByText('Dues: all ₱4,000.00')).toBeInTheDocument();
    await screen.findByRole('region', { name: 'Income' });
  });

  it('says the six months once, in a caption, and prints the value above each month bar', async () => {
    renderGraphs({ finance });
    const money = screen.getByRole('region', { name: MONEY_TITLE });

    expect(within(money).getByText('Last 6 months. The latest month is so far.')).toBeInTheDocument();
    expect(money.querySelectorAll('span.text-\\[11px\\]')).toHaveLength(12);
    expect(screen.queryByRole('region', { name: /last 6 months/i })).not.toBeInTheDocument();
    await screen.findByRole('region', { name: 'Income' });
  });

  it('links the budget panel to the page that sets predicted beside actual', async () => {
    renderGraphs({ finance });

    expect(within(screen.getByRole('region', { name: BUDGET_TITLE })).getByRole('link', { name: 'See predicted vs actual' })).toHaveAttribute('href', '/dashboard/finance/budget-allocation');
    await screen.findByRole('region', { name: 'Income' });
  });

  it('orders the panels money by month, budgets, forecast, then income by category last', async () => {
    renderGraphs({ finance });
    await screen.findByRole('region', { name: 'Income' });

    const order = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(order).toEqual([MONEY_TITLE, BUDGET_TITLE, FORECAST_TITLE, INCOME_TITLE]);
  });

  it('shows the money panels as loading while the block is still coming, without drawing numbers', async () => {
    renderGraphs({ loading: true });

    expect(screen.getByText(`Loading ${MONEY_TITLE}`)).toBeInTheDocument();
    expect(screen.getByText(`Loading ${BUDGET_TITLE}`)).toBeInTheDocument();
    expect(screen.getByText(`Loading ${INCOME_TITLE}`)).toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    await screen.findByRole('region', { name: 'Income' });
  });

  it('shows empty panels, not endless skeletons, when the response is ready without a finance block', async () => {
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
    renderGraphs({});

    expect(screen.getByText('No money was recorded in the last 6 months.')).toBeInTheDocument();
    expect(screen.getByText('No approved budget yet. A budget counts once it is approved.')).toBeInTheDocument();
    expect(screen.getByText('No income was recorded in the last 6 months.')).toBeInTheDocument();
    expect(screen.queryByText(`Loading ${MONEY_TITLE}`)).not.toBeInTheDocument();
    expect(screen.queryByText(`Loading ${BUDGET_TITLE}`)).not.toBeInTheDocument();
    expect(screen.queryByText(`Loading ${INCOME_TITLE}`)).not.toBeInTheDocument();
    await screen.findByText('Not enough finished months to compare yet.');
  });

  it('gives the forecast panel its own loading state', () => {
    mocks.getForecastAccuracy.mockReturnValue(new Promise(() => {}));
    renderGraphs({ finance });

    expect(screen.getByText(`Loading ${FORECAST_TITLE}`)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱400.00' })).toBeInTheDocument();
  });

  it('draws predicted beside actual as two column charts from the month-by-month check, with no four-line chart', async () => {
    renderGraphs({ finance });
    const panel = within(forecastPanel());

    const income = await panel.findByRole('region', { name: 'Income' });
    const expenses = panel.getByRole('region', { name: 'Expenses' });
    expect(within(income).getByRole('img', { name: 'Nov: Predicted ₱980.00, Actual ₱1,000.00' })).toBeInTheDocument();
    expect(within(expenses).getByRole('img', { name: 'Nov: Predicted ₱490.00, Actual ₱500.00' })).toBeInTheDocument();
    const legend = within(within(income).getByRole('list'));
    expect(legend.getByText('Predicted').querySelector('i')).toHaveStyle({ backgroundColor: '#0F2F62' });
    expect(legend.getByText('Actual').querySelector('i')).toHaveStyle({ backgroundColor: '#0B8ED0' });
    expect(forecastPanel().querySelector('polyline')).toBeNull();
    expect(panel.queryByText('Predicted income')).not.toBeInTheDocument();
    expect(panel.getByText(/Forecasts rebuilt from the earlier months/)).toBeInTheDocument();
  });

  it('draws at most the latest six months', async () => {
    const eight = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08'].map((period) => row(period, 800, 900));
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(eight, 8));
    renderGraphs({ finance });

    const income = await within(forecastPanel()).findByRole('region', { name: 'Income' });
    expect(within(income).getAllByRole('img')).toHaveLength(6);
    expect(within(income).queryByRole('img', { name: /^Feb:/ })).not.toBeInTheDocument();
    expect(within(income).getByRole('img', { name: /^Mar:/ })).toBeInTheDocument();
  });

  it('draws the saved forecasts when the month-by-month check is too short, not the empty line', async () => {
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(finished.slice(0, 2), 2, [row('2026-10', 700, 1000), row('2026-11', 760, 1000)]));
    renderGraphs({ finance });
    const panel = within(forecastPanel());

    const income = await panel.findByRole('region', { name: 'Income' });
    expect(within(income).getByRole('img', { name: 'Oct: Predicted ₱700.00, Actual ₱1,000.00' })).toBeInTheDocument();
    expect(within(income).getAllByRole('img')).toHaveLength(2);
    expect(panel.getByText(/Your saved forecasts beside what the books show/)).toBeInTheDocument();
    expect(panel.queryByText('Not enough finished months to compare yet.')).not.toBeInTheDocument();
  });

  it('says there are not enough finished months, with a way to Forecast, when neither source has rows', async () => {
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(finished.slice(0, 2), 2));
    renderGraphs({ finance });
    const panel = within(forecastPanel());

    expect(await panel.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
    expect(panel.queryByRole('table')).not.toBeInTheDocument();
    expect(panel.queryByRole('region', { name: 'Income' })).not.toBeInTheDocument();
    expect(panel.getByRole('link', { name: 'Open Forecast' })).toHaveAttribute('href', '/dashboard/finance/financial-insights');
    expect(panel.getAllByRole('link', { name: 'Open Forecast' })).toHaveLength(1);
  });

  it('says the same when the organization has no forecast block at all', async () => {
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
    renderGraphs({ finance });

    expect(await screen.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
  });

  it('offers Open Forecast under the charts when there is something to compare', async () => {
    renderGraphs({ finance });

    expect(await within(forecastPanel()).findByRole('link', { name: 'Open Forecast' })).toHaveAttribute('href', '/dashboard/finance/financial-insights');
  });

  it('keeps a forecast failure inside its own panel and retries only that request', async () => {
    mocks.getForecastAccuracy.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(accuracy(finished, 4));
    renderGraphs({ finance });

    const panel = within(forecastPanel());
    expect(await panel.findByText(`${FORECAST_TITLE} could not load`)).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toBeInTheDocument();

    fireEvent.click(panel.getByRole('button', { name: /try again/i }));

    expect(await panel.findByRole('region', { name: 'Income' })).toBeInTheDocument();
    expect(mocks.getForecastAccuracy).toHaveBeenCalledTimes(2);
  });

  it('lists the last three finished months as a table for a phone', async () => {
    renderGraphs({ finance });
    const table = await within(forecastPanel()).findByRole('table', { name: 'Predicted and actual income and expenses for the last 3 finished months' });
    const body = within(table).getAllByRole('row').slice(1);

    expect(body).toHaveLength(3);
    expect(body[0]).toHaveTextContent('Sep');
    expect(body[2]).toHaveTextContent('Nov');
    expect(body[2]).toHaveTextContent('Actual ₱1,000.00');
    expect(body[2]).toHaveTextContent('Predicted ₱980.00');
    expect(table.parentElement).toHaveClass('sm:hidden');
    expect(within(forecastPanel()).getByRole('region', { name: 'Income' }).parentElement).toHaveClass('hidden', 'sm:grid');
  });
});
