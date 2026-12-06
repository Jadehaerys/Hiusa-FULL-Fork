import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BudgetForecastChart, { BUDGET_COLORS, BUDGET_LABELS, budgetForecastRows } from './BudgetForecastChart';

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

const LIST = 'Predicted allocation, allocated and spent by budget';
const rowsOf = () => within(screen.getByRole('list', { name: LIST })).getAllByRole('listitem');
const figure = (row, label) => within(row).getByText(label).nextSibling;

describe('BudgetForecastChart', () => {
  it('names the chart and says where each figure comes from, once', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);

    expect(screen.getByRole('heading', { name: 'Predicted vs actual allocation by budget' })).toBeInTheDocument();
    expect(screen.getAllByText('Predicted comes from the forecast advice. Allocated and Spent come from the books.')).toHaveLength(1);
    expect(screen.queryByText(/How do the predicted allocations compare/)).not.toBeInTheDocument();
  });

  it('keeps one palette: Predicted navy, Allocated blue, Spent slate, never amber', () => {
    expect(BUDGET_COLORS).toEqual({ predicted: '#0F2F62', allocated: '#0B8ED0', spent: '#64748B' });
    expect(BUDGET_LABELS).toEqual({ predicted: 'Predicted allocation', allocated: 'Allocated (actual)', spent: 'Spent' });

    const { container } = render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);
    const colors = [...container.querySelectorAll('li .h-full')].map((bar) => bar.style.backgroundColor);
    expect(colors).toEqual(['rgb(15, 47, 98)', 'rgb(11, 142, 208)', 'rgb(100, 116, 139)']);
  });

  it('is a row list with no chart table, three values per row, at every width', () => {
    const { container } = render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

    expect(screen.queryByRole('table', { hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('.overflow-x-auto')).toBeNull();
    expect(container.querySelector('[style*="min-width"]')).toBeNull();
    const list = screen.getByRole('list', { name: LIST });
    expect(list).not.toHaveClass('sm:hidden');
    expect(list).toHaveClass('sm:grid-cols-2', 'gap-x-8', 'gap-y-5');

    const [first, second] = rowsOf();
    expect(figure(first, 'Predicted allocation')).toHaveTextContent('₱8,500.00');
    expect(figure(first, 'Allocated (actual)')).toHaveTextContent('₱10,000.00');
    expect(figure(first, 'Spent')).toHaveTextContent('₱4,000.00');
    expect(figure(second, 'Predicted allocation')).toHaveTextContent('No forecast yet');
    expect(figure(second, 'Allocated (actual)')).toHaveTextContent('₱5,000.00');
    expect(figure(second, 'Spent')).toHaveTextContent('₱1,250.00');
  });

  it('scales each row to its own widest figure', () => {
    const big = approved({ id: 3, title: 'Big fund', allocated_amount: 1000000, spent_amount: 500000, remaining_amount: 500000 });
    const { container } = render(<BudgetForecastChart budgets={[big, WITH_ADVICE]} />);

    const widths = (row) => [...row.querySelectorAll('.h-full')].map((bar) => bar.style.width);
    const [bigRow, smallRow] = rowsOf();
    expect(widths(bigRow)).toEqual(['100%', '50%']);
    expect(widths(smallRow)).toEqual(['85%', '100%', '40%']);
    expect(container.querySelectorAll('li dd')).toHaveLength(6);
  });

  it('leaves Predicted out of the bars for a budget without advice and says so', () => {
    render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

    const second = rowsOf()[1];
    expect(within(second).getAllByText('No forecast yet')).toHaveLength(1);
    expect(second.querySelectorAll('.h-full')).toHaveLength(2);
    expect(screen.getByText('No forecast yet for 1 budget.')).toBeInTheDocument();
  });

  it('does not count advice that is out of date as a prediction', () => {
    render(<BudgetForecastChart budgets={[approved({ id: 3, title: 'Outreach', recommended_allocation: 9000, advice_stale: true })]} />);

    expect(screen.queryByText('₱9,000.00')).not.toBeInTheDocument();
    expect(figure(rowsOf()[0], 'Predicted allocation')).toHaveTextContent('Out of date');
    expect(screen.getByText(/Out of date, left out of the predicted allocation: Outreach\./)).toBeInTheDocument();
    expect(screen.queryByText(/No forecast yet for/)).not.toBeInTheDocument();
  });

  it('gives seven budgets no horizontal scroll', () => {
    const seven = Array.from({ length: 7 }, (_, index) => approved({ id: 20 + index, title: `Fund ${index + 1}`, recommended_allocation: 5000 }));
    const { container } = render(<BudgetForecastChart budgets={seven} />);

    expect(rowsOf()).toHaveLength(7);
    expect(container.querySelector('.overflow-x-auto')).toBeNull();
    expect(container.querySelector('[style*="min-width"]')).toBeNull();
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
    expect(screen.queryByRole('list', { name: LIST })).not.toBeInTheDocument();
  });

  it('shows the loading state', () => {
    render(<BudgetForecastChart budgets={[]} status="loading" />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading Predicted vs actual allocation by budget');
    expect(screen.queryByText(/No budgets to compare yet/)).not.toBeInTheDocument();
  });

  it('shows the error state with a way to retry', () => {
    const onRetry = vi.fn();
    render(<BudgetForecastChart budgets={[]} status="error" onRetry={onRetry} />);

    expect(screen.getByText('Predicted vs actual allocation by budget could not load')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /try again|retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  describe('open forecasting', () => {
    it('offers the action once, under the chart, when some budgets have no forecast and the prop is given', () => {
      const onOpenForecasting = vi.fn();
      render(<BudgetForecastChart budgets={[WITHOUT_ADVICE, approved({ id: 4, title: 'Outreach' }), WITH_ADVICE]} onOpenForecasting={onOpenForecasting} />);

      expect(screen.getAllByText('No forecast yet for 2 budgets.')).toHaveLength(1);
      const button = screen.getByRole('button', { name: 'Open Forecast' });
      expect(screen.getAllByRole('button', { name: 'Open Forecast' })).toHaveLength(1);
      fireEvent.click(button);
      expect(onOpenForecasting).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('list', { name: LIST }).compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('says it in words only when the prop is not given', () => {
      render(<BudgetForecastChart budgets={[WITHOUT_ADVICE, WITH_ADVICE]} />);

      expect(screen.getByText('No forecast yet for 1 budget.')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Open Forecast' })).not.toBeInTheDocument();
    });

    it('has no note and no button when every budget has a forecast', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE]} onOpenForecasting={() => {}} />);

      expect(screen.queryByText(/No forecast yet for/)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Open Forecast' })).not.toBeInTheDocument();
    });
  });

  describe('focus picker', () => {
    const choose = (name) => fireEvent.change(screen.getByLabelText('Budget to show'), { target: { value: name } });
    const EVENT_BUDGET = approved({ id: 5, title: 'Booth', event: { id: 3, title: 'Foundation Day' }, recommended_allocation: 9000 });

    it('starts on All budgets and lists every budget by name', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

      const picker = screen.getByLabelText('Budget to show');
      expect(picker).toHaveValue('all');
      expect([...picker.options].map((option) => option.textContent)).toEqual(['All budgets', 'Intramurals', 'Seminar']);
      expect(rowsOf()).toHaveLength(2);
    });

    it('groups the picker into Event budgets and General budgets and names an event budget after its event', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, EVENT_BUDGET]} />);

      const picker = screen.getByLabelText('Budget to show');
      const groups = [...picker.querySelectorAll('optgroup')];
      expect(groups.map((group) => group.label)).toEqual(['Event budgets', 'General budgets']);
      expect([...groups[0].querySelectorAll('option')].map((option) => option.textContent)).toEqual(['Foundation Day - Booth']);
      expect([...groups[1].querySelectorAll('option')].map((option) => option.textContent)).toEqual(['Intramurals']);

      const booth = rowsOf().find((row) => within(row).queryByText('Booth'));
      expect(booth.querySelector('p')).toHaveTextContent('Foundation Day');
      expect(booth.querySelector('p').className).toContain('text-xs');
      expect(booth.querySelectorAll('p')[1]).toHaveTextContent('Booth');
    });

    it('draws only the groups that have a budget', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);

      expect([...screen.getByLabelText('Budget to show').querySelectorAll('optgroup')].map((group) => group.label)).toEqual(['General budgets']);
    });

    it('names the organization when budgets of two organizations share a title', () => {
      const one = approved({ id: 6, title: 'Operations', organization_id: 1, organization: { id: 1, name: 'Computing Society' } });
      const two = approved({ id: 7, title: 'Operations', organization_id: 2, organization: { id: 2, name: 'Business Circle' } });
      render(<BudgetForecastChart budgets={[one, two]} />);

      expect([...screen.getByLabelText('Budget to show').options].map((option) => option.textContent)).toEqual(['All budgets', 'Operations (Computing Society)', 'Operations (Business Circle)']);
      expect(rowsOf().map((row) => row.textContent.slice(0, 40))[0]).toContain('Computing Society');
    });

    it('leaves the organization off when only one organization is listed, and adds (2) only to a duplicate in one group', () => {
      const a = approved({ id: 6, title: 'Operations', organization_id: 1, organization: { id: 1, name: 'Computing Society' } });
      const b = approved({ id: 7, title: 'Operations', organization_id: 1, organization: { id: 1, name: 'Computing Society' } });
      const event = approved({ id: 8, title: 'Operations', organization_id: 1, event: { id: 3, title: 'Fest' } });

      expect(budgetForecastRows([a, b, event]).map((row) => row.label)).toEqual(['Operations', 'Operations (2)', 'Fest - Operations']);
    });

    it('narrows the rows to the one budget picked and states one sentence about it', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('2');

      expect(rowsOf()).toHaveLength(1);
      expect(screen.getByRole('list', { name: LIST })).not.toHaveClass('sm:grid-cols-2');
      expect(screen.getByText('Spent is 25% of the allocation.')).toBeInTheDocument();
      expect(screen.getByText('No forecast yet for 1 budget.')).toBeInTheDocument();
    });

    it('says the allocation is above the prediction when it is', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('1');

      expect(screen.getByText('Spent is 40% of the allocation. The allocation is ₱1,500.00 above the prediction.')).toBeInTheDocument();
    });

    it('says the allocation is below the prediction, and equal when it matches', () => {
      render(<BudgetForecastChart budgets={[approved({ id: 1, title: 'A', recommended_allocation: 12000 }), approved({ id: 2, title: 'B', recommended_allocation: 10000 })]} />);
      choose('1');
      expect(screen.getByText('Spent is 40% of the allocation. The allocation is ₱2,000.00 below the prediction.')).toBeInTheDocument();
      choose('2');
      expect(screen.getByText('Spent is 40% of the allocation. The allocation matches the prediction.')).toBeInTheDocument();
    });

    it('says how far over the allocation a budget is, never a percentage that reads as under', () => {
      const over = approved({ id: 1, title: 'Over', allocated_amount: 2000, spent_amount: 2500, remaining_amount: -500, recommended_allocation: 2000 });
      render(<BudgetForecastChart budgets={[over, WITHOUT_ADVICE]} />);
      choose('1');

      expect(screen.getByText('Spent is ₱500.00 over the allocation. The allocation matches the prediction.')).toBeInTheDocument();
    });

    it('says when spent equals the allocation', () => {
      const equal = approved({ id: 1, title: 'Equal', allocated_amount: 2000, spent_amount: 2000, remaining_amount: 0 });
      render(<BudgetForecastChart budgets={[equal, WITHOUT_ADVICE]} />);
      choose('1');

      expect(screen.getByText('Spent equals the allocation.')).toBeInTheDocument();
    });

    it('goes back to every budget when All budgets is picked again', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('1');
      expect(rowsOf()).toHaveLength(1);
      choose('all');

      expect(rowsOf()).toHaveLength(2);
    });

    it('shows All budgets again if the budget focused on is no longer in the list', () => {
      const { rerender } = render(<BudgetForecastChart budgets={[WITH_ADVICE, WITHOUT_ADVICE]} />);
      choose('1');
      rerender(<BudgetForecastChart budgets={[WITHOUT_ADVICE]} />);

      expect(rowsOf()).toHaveLength(1);
      expect(rowsOf()[0]).toHaveTextContent('Seminar');
    });

    it('has no picker when there is only one budget to compare', () => {
      render(<BudgetForecastChart budgets={[WITH_ADVICE]} />);
      expect(screen.queryByLabelText('Budget to show')).not.toBeInTheDocument();
    });
  });
});
