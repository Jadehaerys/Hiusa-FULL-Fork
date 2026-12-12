import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminGraphs from './AdminGraphs';

const mocks = vi.hoisted(() => ({ getAdminDashboard: vi.fn(), getForecastAccuracy: vi.fn() }));
vi.mock('../../../services/adminDashboardService', () => ({ getAdminDashboard: mocks.getAdminDashboard }));
vi.mock('../../../services/financeService', () => ({ getForecastAccuracy: mocks.getForecastAccuracy }));

const periods = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];

const payload = {
  balance: 12500.5,
  budget: { allocated: 10000, spent: 2500, remaining: 7500 },
  graphs: {
    finance: {
      by_month: periods.map((period, index) => ({ period, income: index === 5 ? 1500 : 1000, expense: index === 5 ? 400 : 500 })),
      income_by_category: [{ category: 'dues', total: 4000 }, { category: 'Other', total: 500 }],
      budgets: [{ id: 1, title: 'Foundation Day', allocated: 4000, spent: 1000 }],
    },
  },
};

const emptyPayload = {
  balance: 0,
  budget: { allocated: 0, spent: 0, remaining: 0 },
  graphs: { finance: { by_month: periods.map((period) => ({ period, income: 0, expense: 0 })), income_by_category: [], budgets: [] } },
};

const accuracy = (rows, n) => ({ data: { data: [{ organization: { id: 1, name: 'Org' }, backtest: { rows, metrics: { income: { n }, expense: { n } }, latest_holdout: null } }] } });
const finished = [
  { period: '2026-09', predicted_income: 900, predicted_expense: 450, actual_income: 1000, actual_expense: 500 },
  { period: '2026-10', predicted_income: 950, predicted_expense: 480, actual_income: 1000, actual_expense: 500 },
  { period: '2026-11', predicted_income: 980, predicted_expense: 490, actual_income: 1000, actual_expense: 500 },
];

const renderGraphs = () => render(<MemoryRouter><AdminGraphs /></MemoryRouter>);

describe('AdminGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getAdminDashboard.mockResolvedValue({ data: payload });
    mocks.getForecastAccuracy.mockResolvedValue(accuracy(finished, 3));
  });

  it('asks for the graphs data once and shows loading skeletons while it waits', async () => {
    mocks.getAdminDashboard.mockReturnValue(new Promise(() => {}));
    renderGraphs();

    await waitFor(() => expect(mocks.getAdminDashboard).toHaveBeenCalledWith({ graphs: 1 }));
    expect(mocks.getAdminDashboard).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Loading How much came in and went out each month?')).toBeInTheDocument();
    expect(screen.getByText('Loading How much of the approved budget is used?')).toBeInTheDocument();
    expect(screen.getByText('Loading Where does the money come from?')).toBeInTheDocument();
  });

  it('shows the four tiles with how each moved against last month', async () => {
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Organization summary' }));
    await screen.findByText('₱12,500.50');

    expect(summary.getByText('Balance').parentElement).toHaveTextContent('+₱1,100.00 (10%)vs end of last month');
    expect(summary.getByText('Income so far this month').parentElement).toHaveTextContent('₱1,500.00+50%so far, vs all of last month');
    expect(summary.getByText('Expenses so far this month').parentElement).toHaveTextContent('₱400.00-20%so far, vs all of last month');
    expect(summary.getByText('Budget used').parentElement).toHaveTextContent('25%₱2,500.00 of ₱10,000.00 approved');
  });

  it('links the Budget used tile to the budget page', async () => {
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Organization summary' }));

    expect(summary.getByText('Budget used').closest('a')).toHaveAttribute('href', '/dashboard/finance/budget-allocation');
  });

  it('gives every tile a line under its figure, even when nothing can be compared', async () => {
    mocks.getAdminDashboard.mockResolvedValue({ data: emptyPayload });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Organization summary' }));
    await screen.findByText('No approved budget yet. A budget counts once it is approved.');

    ['Balance', 'Income so far this month', 'Expenses so far this month', 'Budget used'].forEach((label) => {
      const tile = summary.getByText(label).parentElement;
      expect(tile.children.length).toBeGreaterThan(2);
      expect(tile.lastElementChild.textContent.trim()).not.toBe('');
    });
  });

  it('draws the money, budget, income and forecast panels from the real figures', async () => {
    renderGraphs();

    expect(await screen.findByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱400.00' })).toBeInTheDocument();
    expect(screen.queryByRole('meter', { name: 'All approved budgets' })).not.toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toHaveAttribute('aria-valuenow', '1000');
    expect(screen.getByRole('img', { name: 'Dues, ₱4,000.00, 89%' })).toBeInTheDocument();
    expect(await within(screen.getByRole('region', { name: 'Predicted vs actual, month by month' })).findByRole('region', { name: 'Income' })).toBeInTheDocument();
    expect(screen.queryByText('No money was recorded in the last 6 months.')).not.toBeInTheDocument();
  });

  it('gives each panel a one-line reason when there is nothing to draw', async () => {
    mocks.getAdminDashboard.mockResolvedValue({ data: emptyPayload });
    mocks.getForecastAccuracy.mockResolvedValue(accuracy([], 0));
    renderGraphs();

    expect(await screen.findByText('No money was recorded in the last 6 months.')).toBeInTheDocument();
    expect(screen.getByText('No approved budget yet. A budget counts once it is approved.')).toBeInTheDocument();
    expect(screen.getByText('No income was recorded in the last 6 months.')).toBeInTheDocument();
    expect(await screen.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
    expect(screen.getByText('Budget used').parentElement).toHaveTextContent('NoneNo approved budget yet');
  });

  it('shows one error for the whole view and loads again on retry', async () => {
    mocks.getAdminDashboard.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: payload });
    renderGraphs();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Your visualizations could not load');
    expect(screen.getAllByRole('alert')).toHaveLength(1);

    fireEvent.click(within(alert).getByRole('button', { name: /try again/i }));

    expect(await screen.findByText('₱12,500.50')).toBeInTheDocument();
    expect(mocks.getAdminDashboard).toHaveBeenCalledTimes(2);
  });
});
