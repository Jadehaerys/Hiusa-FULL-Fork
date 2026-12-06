import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ForecastAccuracy from './ForecastAccuracy';
import { getForecastAccuracy } from '../../services/financeService';

vi.mock('../../services/financeService', () => ({ getForecastAccuracy: vi.fn() }));

const row = (period, predictedIncome, actualIncome, predictedExpense, actualExpense) => ({
  period,
  predicted_income: predictedIncome,
  actual_income: actualIncome,
  income_error: predictedIncome - actualIncome,
  predicted_expense: predictedExpense,
  actual_expense: actualExpense,
  expense_error: predictedExpense - actualExpense,
});

const rows = [
  row('2026-05', 1250, 1400, 1180, 1000),
  row('2026-06', 1690, 1600, 1030, 900),
  row('2026-07', 1680, 1800, 1160, 1100),
  row('2026-08', 1814.29, 1700, 1112.38, 1200),
];

const metrics = (overrides = {}) => ({
  n: 4, mae: 118.57, mape: 7.1, mape_months: 4, mape_excluded: 0, wape: 7, baseline_last_mae: 240, baseline_mean_mae: 412, ...overrides,
});

const block = (id, name, overrides = {}) => ({
  organization: { id, name, acronym: null },
  saved: [],
  backtest: {
    rows,
    metrics: { income: metrics(), expense: metrics({ mae: 112.19, mape: 11.6, baseline_last_mae: 140, baseline_mean_mae: 250 }) },
    latest_holdout: rows[3],
    ...overrides,
  },
});

const respond = (...blocks) => getForecastAccuracy.mockResolvedValue({ data: { data: blocks } });

describe('ForecastAccuracy', () => {
  beforeEach(() => {
    getForecastAccuracy.mockReset();
  });

  it('shows a skeleton while the figures load', () => {
    getForecastAccuracy.mockReturnValue(new Promise(() => {}));
    render(<ForecastAccuracy />);

    expect(screen.getByRole('status', { name: 'Loading table' })).toBeInTheDocument();
  });

  it('lists each finished month with predicted, actual and how far off, newest first', async () => {
    respond(block(1, 'Computing Society'));
    render(<ForecastAccuracy />);

    const table = await screen.findByRole('table', { name: /income and expenses for each finished month/ });
    const bodyRows = within(table).getAllByRole('row').slice(1);
    expect(bodyRows).toHaveLength(4);
    const newest = within(bodyRows[0]).getAllByRole('cell').map((cell) => cell.textContent);
    expect(within(bodyRows[0]).getByRole('rowheader')).toHaveTextContent('Aug 2026');
    expect(newest).toEqual(['₱1,814.29', '₱1,700.00', '₱114.29 too high', '₱1,112.38', '₱1,200.00', '₱87.62 too low']);
    expect(within(bodyRows[3]).getByRole('rowheader')).toHaveTextContent('May 2026');
    expect(within(table).getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Period', 'Predicted income', 'Actual income', 'Off by (income)', 'Predicted expense', 'Actual expense', 'Off by (expense)',
    ]);
  });

  it('states the hold-out for the latest finished month and the average miss against the naive baselines', async () => {
    respond(block(1, 'Computing Society'));
    render(<ForecastAccuracy />);

    expect(await screen.findByText(/For August 2026, a forecast made from the earlier months said income ₱1,814.29 and expenses ₱1,112.38\. The books show ₱1,700.00 and ₱1,200.00\./)).toBeInTheDocument();
    expect(screen.getByText('Average miss on expenses: ₱112.19 over 4 months; repeating last month would have missed by ₱140.00, and the average of the earlier months by ₱250.00.')).toBeInTheDocument();
    expect(screen.getByText(/Average miss on income: ₱118.57 over 4 months; repeating last month would have missed by ₱240.00/)).toBeInTheDocument();
    expect(screen.getByText(/On income, the forecast was off by 7.1% of the actual figure/)).toBeInTheDocument();
  });

  it('says when months with nothing recorded were left out of the percentage', async () => {
    respond(block(1, 'Computing Society', {
      metrics: { income: metrics({ mape_months: 3, mape_excluded: 1 }), expense: metrics() },
    }));
    render(<ForecastAccuracy />);

    expect(await screen.findByText(/1 month with no income recorded is left out of this share\./)).toBeInTheDocument();
  });

  it('draws the chart with predicted and actual lines', async () => {
    respond(block(1, 'Computing Society'));
    const { container } = render(<ForecastAccuracy />);

    await screen.findByRole('table', { name: /income and expenses for each finished month/ });
    expect(container.querySelectorAll('path[data-variant="forecast"]')).toHaveLength(2);
    expect(container.querySelectorAll('path[data-variant="actual"]')).toHaveLength(2);
  });

  it('can shrink inside a grid so the wide table scrolls instead of widening the card past a phone screen', () => {
    respond(block(1, 'Computing Society'));
    render(<ForecastAccuracy />);

    expect(screen.getByRole('region', { name: 'Forecast accuracy' })).toHaveClass('min-w-0');
  });

  it('says there is not enough history when fewer than three months can be measured', async () => {
    respond(block(1, 'Computing Society', {
      rows: rows.slice(0, 2),
      metrics: { income: metrics({ n: 2 }), expense: metrics({ n: 2 }) },
    }));
    render(<ForecastAccuracy />);

    expect(await screen.findByText('Not enough finished months to measure accuracy yet.')).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: /income and expenses for each finished month/ })).not.toBeInTheDocument();
  });

  it('shows the error and reads again when Retry is chosen', async () => {
    getForecastAccuracy.mockRejectedValueOnce({ userMessage: 'The server did not answer.' });
    render(<ForecastAccuracy />);

    expect(await screen.findByText('The server did not answer.')).toBeInTheDocument();

    respond(block(1, 'Computing Society'));
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('table', { name: /income and expenses for each finished month/ })).toBeInTheDocument();
    expect(getForecastAccuracy).toHaveBeenCalledTimes(2);
  });

  it('gives a Department Head one block per organization and asks for one when filtered', async () => {
    respond(block(1, 'Computing Society'), block(2, 'Business Circle'));
    const { rerender } = render(<ForecastAccuracy />);

    expect(await screen.findByRole('heading', { name: 'Computing Society' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Business Circle' })).toBeInTheDocument();
    expect(screen.getAllByRole('table', { name: /income and expenses for each finished month/ })).toHaveLength(2);
    expect(getForecastAccuracy).toHaveBeenLastCalledWith({});

    respond(block(2, 'Business Circle'));
    rerender(<ForecastAccuracy organizationId="2" />);

    await waitFor(() => expect(getForecastAccuracy).toHaveBeenLastCalledWith({ organization_id: '2' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Computing Society' })).not.toBeInTheDocument());
    expect(screen.queryByRole('heading', { name: 'Business Circle' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('table', { name: /income and expenses for each finished month/ })).toHaveLength(1);
  });

  describe('saved forecasts against the books', () => {
    const SAVED = [
      { ...row('2026-10', 20500, 21000, 9800, 10200), engine: 'php-fallback' },
      { ...row('2026-11', 19800, 18000, 10500, 8500), engine: 'php-fallback' },
    ];
    const withSaved = (saved, overrides) => ({ ...block(1, 'Computing Society', overrides), saved });

    it('draws predicted and actual income and expenses for each saved forecast whose month is over', async () => {
      getForecastAccuracy.mockResolvedValue({ data: { data: [withSaved(SAVED)] } });
      render(<ForecastAccuracy />);

      expect(await screen.findByRole('heading', { name: 'Saved forecasts against the books' })).toBeInTheDocument();
      const income = screen.getByRole('region', { name: 'Income, predicted and actual' });
      expect(within(income).getByRole('img', { name: 'Oct 2026: Predicted ₱20,500.00, Actual ₱21,000.00' })).toBeInTheDocument();
      const expenses = screen.getByRole('region', { name: 'Expenses, predicted and actual' });
      expect(within(expenses).getByRole('img', { name: 'Nov 2026: Predicted ₱10,500.00, Actual ₱8,500.00' })).toBeInTheDocument();
    });

    it('shows the saved comparison even when too few months exist for the accuracy measure, and says no more than what is missing', async () => {
      getForecastAccuracy.mockResolvedValue({ data: { data: [withSaved(SAVED, { rows: [], metrics: { income: metrics({ n: 0 }), expense: metrics({ n: 0 }) }, latest_holdout: null })] } });
      render(<ForecastAccuracy />);

      expect(await screen.findByRole('heading', { name: 'Saved forecasts against the books' })).toBeInTheDocument();
      expect(screen.getByText('Not enough finished months to measure accuracy yet.')).toBeInTheDocument();
      expect(screen.queryByText(/This fills in once/)).not.toBeInTheDocument();
    });

    it('names what is missing when there is nothing at all to compare', async () => {
      getForecastAccuracy.mockResolvedValue({ data: { data: [withSaved([], { rows: [], metrics: { income: metrics({ n: 0 }), expense: metrics({ n: 0 }) }, latest_holdout: null })] } });
      render(<ForecastAccuracy />);

      expect(await screen.findByText('Not enough finished months to measure accuracy yet.')).toBeInTheDocument();
      expect(screen.getByText(/saved forecast's month is over .* about 5 different months/)).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'Saved forecasts against the books' })).not.toBeInTheDocument();
    });
  });
});
