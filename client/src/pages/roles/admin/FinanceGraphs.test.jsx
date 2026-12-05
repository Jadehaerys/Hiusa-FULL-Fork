import { fireEvent, render, screen, within } from '@testing-library/react';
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

const accuracy = (rows, n) => ({ data: { data: [{ organization: { id: 1, name: 'Org' }, backtest: { rows, metrics: { income: { n }, expense: { n } }, latest_holdout: null } }] } });
const row = (period, predicted, actual) => ({ period, predicted_income: predicted, predicted_expense: predicted / 2, actual_income: actual, actual_expense: actual / 2 });
const finished = [row('2026-08', 800, 900), row('2026-09', 900, 1000), row('2026-10', 950, 1000), row('2026-11', 980, 1000)];

const FORECAST_TITLE = 'Is the forecast close to what happened?';
const forecastPanel = () => screen.getByRole('region', { name: FORECAST_TITLE });

describe('FinanceGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(finished, 4));
  });

  it('draws the money panels from the finance block, one meter per budget and a total when the budget is given', async () => {
    render(<FinanceGraphs finance={finance} budget={{ allocated: 10000, spent: 2500, remaining: 7500 }} />);

    expect(screen.getByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱400.00' })).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'All approved budgets' })).toHaveAttribute('aria-valuemax', '10000');
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toHaveAttribute('aria-valuenow', '3300');
    expect(screen.getByRole('img', { name: 'Dues, ₱4,000.00, 100%' })).toBeInTheDocument();
    expect(screen.getByText('₱4K')).toBeInTheDocument();
    await screen.findAllByText('Predicted income');
  });

  it('draws only the per-budget meters when no total is given', async () => {
    render(<FinanceGraphs finance={finance} />);

    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toBeInTheDocument();
    expect(screen.queryByRole('meter', { name: 'All approved budgets' })).not.toBeInTheDocument();
    await screen.findAllByText('Predicted income');
  });

  it('shows the three money panels as loading while the block is still coming, without drawing numbers', async () => {
    render(<FinanceGraphs loading />);

    expect(screen.getByText('Loading How much came in and went out each month in the last 6 months?')).toBeInTheDocument();
    expect(screen.getByText('Loading How much of the approved budget is used?')).toBeInTheDocument();
    expect(screen.getByText('Loading Where does the money come from?')).toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
    await screen.findAllByText('Predicted income');
  });

  it('gives the forecast panel its own loading state', () => {
    mocks.getForecastAccuracy.mockReturnValue(new Promise(() => {}));
    render(<FinanceGraphs finance={finance} />);

    expect(screen.getByText(`Loading ${FORECAST_TITLE}`)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱400.00' })).toBeInTheDocument();
  });

  it('says there are not enough finished months when fewer than three can be compared', async () => {
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(finished.slice(0, 2), 2));
    render(<FinanceGraphs finance={finance} />);

    expect(await screen.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
    expect(within(forecastPanel()).queryByRole('table')).not.toBeInTheDocument();
  });

  it('says the same when the organization has no forecast block at all', async () => {
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
    render(<FinanceGraphs finance={finance} />);

    expect(await screen.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
  });

  it('keeps a forecast failure inside its own panel and retries only that request', async () => {
    mocks.getForecastAccuracy.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(accuracy(finished, 4));
    render(<FinanceGraphs finance={finance} />);

    const panel = within(forecastPanel());
    expect(await panel.findByText(`${FORECAST_TITLE} could not load`)).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toBeInTheDocument();

    fireEvent.click(panel.getByRole('button', { name: /try again/i }));

    expect(await panel.findAllByText('Predicted income')).not.toHaveLength(0);
    expect(mocks.getForecastAccuracy).toHaveBeenCalledTimes(2);
  });

  it('lists the last three finished months as a table for a phone', async () => {
    render(<FinanceGraphs finance={finance} />);
    const table = await within(forecastPanel()).findByRole('table', { name: 'Predicted and actual income and expenses for the last 3 finished months' });
    const body = within(table).getAllByRole('row').slice(1);

    expect(body).toHaveLength(3);
    expect(body[0]).toHaveTextContent('Sep');
    expect(body[2]).toHaveTextContent('Nov');
    expect(body[2]).toHaveTextContent('Actual ₱1,000.00');
    expect(body[2]).toHaveTextContent('Predicted ₱980.00');
    expect(table.parentElement).toHaveClass('sm:hidden');
    expect(within(forecastPanel()).getAllByText('Predicted income')[0].closest('.hidden')).toHaveClass('sm:block');
  });
});
