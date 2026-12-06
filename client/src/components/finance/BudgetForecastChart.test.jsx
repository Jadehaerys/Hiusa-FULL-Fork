import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BudgetForecastChart, { budgetForecastRows } from './BudgetForecastChart';

const approved = (overrides) => ({
  submission_status: 'approved',
  is_released: true,
  allocated_amount: 10000,
  spent_amount: 4000,
  income_amount: 0,
  remaining_amount: 6000,
  recommended_allocation: null,
  advice_stale: false,
  ...overrides,
});

const WITH_ADVICE = approved({ id: 1, title: 'Intramurals', recommended_allocation: 8500 });
const WITHOUT_ADVICE = approved({ id: 2, title: 'Seminar', allocated_amount: 5000, spent_amount: 1250, remaining_amount: 3750 });

describe('BudgetForecastChart', () => {
  it('draws predicted, allocated and spent for a budget with forecast advice', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);

    expect(screen.getByRole('heading', { name: 'Predicted vs actual by budget' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Intramurals: Predicted ₱8,500.00, Allocated ₱10,000.00, Spent ₱4,000.00' })).toBeInTheDocument();

    const table = screen.getByRole('table', { hidden: true });
    expect(within(table).getByText('Predicted')).toBeInTheDocument();
    expect(within(table).getByText('₱8,500.00')).toBeInTheDocument();
    expect(within(table).getByText('₱10,000.00')).toBeInTheDocument();
    expect(within(table).getByText('₱4,000.00')).toBeInTheDocument();

    const legend = screen.getAllByRole('list').find((list) => within(list).queryByText('Allocated') && within(list).queryByText('Spent') && within(list).queryByText('Predicted') && list.tagName === 'UL' && !list.getAttribute('aria-label'));
    expect(legend).toBeTruthy();
    expect(screen.queryByText(/No forecast yet/)).not.toBeInTheDocument();
  });

  it('reads the key numbers aloud in a summary', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);

    expect(screen.getByText(/1 budget compared\. Intramurals: predicted ₱8,500\.00, allocated ₱10,000\.00, spent ₱4,000\.00\./)).toHaveClass('sr-only');
  });

  it('leaves Predicted out for a budget without advice and says so', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

    expect(screen.getByRole('img', { name: 'Seminar: Predicted No forecast yet, Allocated ₱5,000.00, Spent ₱1,250.00' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Seminar: Predicted ₱/ })).not.toBeInTheDocument();
    expect(screen.getByText(/No forecast yet for Seminar\./)).toHaveClass('sr-only');
    expect(screen.getByText(/No forecast yet: Seminar\./)).toBeInTheDocument();
  });

  it('drops the Predicted series when no budget has advice', () => {
    render(<BudgetForecastChart budgets={[WITHOUT_ADVICE]} />);

    expect(screen.getByRole('img', { name: 'Seminar: Allocated ₱5,000.00, Spent ₱1,250.00' })).toBeInTheDocument();
    expect(within(screen.getByRole('table', { hidden: true })).queryByText('Predicted')).not.toBeInTheDocument();
  });

  it('does not count advice that is out of date as a prediction', () => {
    render(<BudgetForecastChart budgets={[approved({ id: 3, title: 'Outreach', recommended_allocation: 9000, advice_stale: true })]} />);

    expect(screen.queryByRole('img', { name: /Predicted ₱/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Out of date, left out of Predicted: Outreach\./)).toBeInTheDocument();
  });

  it('shows the tooltip with money to the centavo', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);

    fireEvent.focus(screen.getByRole('img', { name: /Intramurals/ }));
    const tip = document.querySelector('[data-chart-tooltip]');
    expect(tip).toHaveTextContent('Predicted ₱8,500.00');
    expect(tip).toHaveTextContent('Allocated ₱10,000.00');
    expect(tip).toHaveTextContent('Spent ₱4,000.00');
  });

  it('lists each budget in one column with text figures for a phone', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

    const list = screen.getByRole('list', { name: 'Predicted, allocated and spent by budget' });
    expect(list).toHaveClass('sm:hidden');
    const [first, second] = within(list).getAllByRole('listitem');
    expect(within(first).getByText('Predicted').nextSibling).toHaveTextContent('₱8,500.00');
    expect(within(second).getByText('Predicted').nextSibling).toHaveTextContent('No forecast yet');
    expect(within(second).getByText('Spent').nextSibling).toHaveTextContent('₱1,250.00');
  });

  it('keeps duplicate budget titles apart', () => {
    const rows = budgetForecastRows([approved({ id: 1, title: 'Fund' }), approved({ id: 2, title: 'Fund' })]);
    expect(rows.map((row) => row.label)).toEqual(['Fund', 'Fund (2)']);
  });

  it('leaves out a budget that is not approved and has nothing spent', () => {
    const pending = { id: 9, title: 'Draft', submission_status: 'submitted', allocated_amount: 3000 };
    expect(budgetForecastRows([pending, WITH_ADVICE]).map((row) => row.id)).toEqual([1]);
  });

  it('shows the empty state when there is no budget to compare', () => {
    render(<BudgetForecastChart budgets={[]} />);

    expect(screen.getByText(/No budgets to compare yet/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('shows the loading state', () => {
    render(<BudgetForecastChart budgets={[]} status="loading" />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading Predicted vs actual by budget');
    expect(screen.queryByText(/No budgets to compare yet/)).not.toBeInTheDocument();
  });

  it('shows the error state with a way to retry', () => {
    const onRetry = vi.fn();
    render(<BudgetForecastChart budgets={[]} status="error" onRetry={onRetry} />);

    expect(screen.getByText('Predicted vs actual by budget could not load')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /try again|retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  describe('focus picker', () => {
    const choose = (name) => fireEvent.change(screen.getByLabelText('Budget to show'), { target: { value: name } });

    it('starts on All budgets and lists every budget by name', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

      const picker = screen.getByLabelText('Budget to show');
      expect(picker).toHaveValue('all');
      expect([...picker.options].map((option) => option.textContent)).toEqual(['All budgets', 'Intramurals', 'Seminar']);
      expect(screen.getByRole('img', { name: /^Intramurals:/ })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /^Seminar:/ })).toBeInTheDocument();
    });

    it('narrows the chart, the phone list and the summary to the one budget picked', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('2');

      expect(screen.getByRole('img', { name: 'Seminar: Allocated ₱5,000.00, Spent ₱1,250.00' })).toBeInTheDocument();
      expect(screen.queryByRole('img', { name: /^Intramurals:/ })).not.toBeInTheDocument();
      expect(within(screen.getByRole('list', { name: 'Predicted, allocated and spent by budget' })).getAllByRole('listitem')).toHaveLength(1);
      expect(screen.getByText(/1 budget compared\. Seminar:/)).toHaveClass('sr-only');
      expect(screen.getByText(/No forecast yet: Seminar\./)).toBeInTheDocument();
    });

    it('goes back to every budget when All budgets is picked again', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('1');
      expect(screen.queryByRole('img', { name: /^Seminar:/ })).not.toBeInTheDocument();
      choose('all');

      expect(screen.getByRole('img', { name: /^Seminar:/ })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /^Intramurals:/ })).toBeInTheDocument();
    });

    it('shows All budgets again if the budget focused on is no longer in the list', () => {
      const { rerender } = render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('1');
      rerender(<BudgetForecastChart budgets={[WITHOUT_ADVICE]} />);

      expect(screen.getByRole('img', { name: /^Seminar:/ })).toBeInTheDocument();
    });

    it('has no picker when there is only one budget to compare', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);
      expect(screen.queryByLabelText('Budget to show')).not.toBeInTheDocument();
    });
  });
});
