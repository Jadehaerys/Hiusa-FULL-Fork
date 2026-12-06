import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BudgetMiniGraph from './BudgetMiniGraph';

const approved = (overrides) => ({
  id: 1,
  title: 'Intramurals',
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

const bars = () => within(screen.getByRole('table', { hidden: true })).getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent));

describe('BudgetMiniGraph', () => {
  it('draws Predicted, Allocated and Spent with peso values while the advice is current', () => {
    render(<BudgetMiniGraph budget={approved({ recommended_allocation: 8500 })} />);

    expect(bars()).toEqual([['Predicted allocation', '₱8,500.00'], ['Allocated (actual)', '₱10,000.00'], ['Spent', '₱4,000.00']]);
    expect(screen.getByRole('region', { name: 'Predicted allocation, allocated and spent' })).toBeInTheDocument();
    expect(screen.queryByText('No forecast yet')).not.toBeInTheDocument();
  });

  it('colours Predicted navy, Allocated blue and Spent slate', () => {
    const { container } = render(<BudgetMiniGraph budget={approved({ recommended_allocation: 8500 })} />);

    expect([...container.querySelectorAll('li .h-full')].map((bar) => bar.style.backgroundColor)).toEqual(['rgb(15, 47, 98)', 'rgb(11, 142, 208)', 'rgb(100, 116, 139)']);
  });

  it('puts the three bars on one scale', () => {
    const { container } = render(<BudgetMiniGraph budget={approved({ recommended_allocation: 5000 })} />);

    expect([...container.querySelectorAll('li .h-full')].map((bar) => bar.style.width)).toEqual(['50%', '100%', '40%']);
  });

  it('shows Allocated and Spent and says "No forecast yet" when the budget has no advice', () => {
    render(<BudgetMiniGraph budget={approved()} />);

    expect(bars()).toEqual([['Allocated (actual)', '₱10,000.00'], ['Spent', '₱4,000.00']]);
    expect(screen.getByText('No forecast yet')).toBeInTheDocument();
  });

  it('leaves out advice that is out of date and says so', () => {
    render(<BudgetMiniGraph budget={approved({ recommended_allocation: 9000, advice_stale: true })} />);

    expect(bars().map((row) => row[0])).toEqual(['Allocated (actual)', 'Spent']);
    expect(screen.getByText(/Forecast out of date/)).toBeInTheDocument();
    expect(screen.queryByText('No forecast yet')).not.toBeInTheDocument();
  });

  it('draws a spent amount above the allocation as the longest bar', () => {
    const { container } = render(<BudgetMiniGraph budget={approved({ allocated_amount: 2000, spent_amount: 5000, remaining_amount: -3000 })} />);

    expect([...container.querySelectorAll('li .h-full')].map((bar) => bar.style.width)).toEqual(['40%', '100%']);
  });

  it('shows only Allocated for a budget not yet released and with nothing spent', () => {
    render(<BudgetMiniGraph budget={{ id: 2, title: 'Draft', submission_status: 'pending_department_head', allocated_amount: 3000 }} />);

    expect(bars()).toEqual([['Allocated (actual)', '₱3,000.00']]);
    expect(screen.getByText('No forecast yet')).toBeInTheDocument();
  });
});
