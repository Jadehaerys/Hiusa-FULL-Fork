import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ColumnChart from './ColumnChart';

const peso = (value) => `P${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const SERIES = [{ key: 'income', label: 'Income', tone: 'success' }, { key: 'expense', label: 'Expense', tone: 'danger' }];
const COLUMNS = [
  { label: 'Oct', values: { income: 1200, expense: 400 } },
  { label: 'Nov', values: { income: 800, expense: 900 } },
  { label: 'Dec', values: { income: 0, expense: 0 } },
];

describe('ColumnChart', () => {
  it('lists every period and series in a table for screen readers', () => {
    render(<ColumnChart title="Income and expense by month" columns={COLUMNS} series={SERIES} valueFormat={peso} />);

    const table = screen.getByRole('table', { hidden: true });
    expect(table).toHaveClass('sr-only');
    expect(within(table).getByText('Oct')).toBeInTheDocument();
    expect(within(table).getByText('P1,200.00')).toBeInTheDocument();
    expect(within(table).getByText('P900.00')).toBeInTheDocument();
    expect(within(table).getAllByText('P0.00').length).toBeGreaterThan(0);
  });

  it('gives each period a focusable, labelled group that carries its numbers', () => {
    render(<ColumnChart title="Income and expense by month" columns={COLUMNS} series={SERIES} valueFormat={peso} />);

    const oct = screen.getByRole('img', { name: 'Oct: Income P1,200.00, Expense P400.00' });
    expect(oct).toHaveAttribute('tabindex', '0');
  });

  it('names each series in a text legend, not by colour alone', () => {
    render(<ColumnChart columns={COLUMNS} series={SERIES} line={{ label: 'Net', values: [800, -100, 0] }} />);

    const legend = screen.getByRole('list');
    expect(within(legend).getByText('Income')).toBeInTheDocument();
    expect(within(legend).getByText('Expense')).toBeInTheDocument();
    expect(within(legend).getByText('Net')).toBeInTheDocument();
  });

  it('draws the line over the same columns and shows a tooltip on focus', () => {
    const { container } = render(<ColumnChart columns={COLUMNS} series={SERIES} line={{ label: 'Running total', values: [800, 700, 700] }} valueFormat={peso} />);

    expect(container.querySelector('polyline')).not.toBeNull();
    fireEvent.focus(screen.getByRole('img', { name: /^Nov:/ }));
    const tooltip = container.querySelector('[data-chart-tooltip]');
    expect(tooltip).toHaveTextContent('Running total P700.00');
  });

  it('piles the series in one column when stacked', () => {
    const { container } = render(<ColumnChart columns={COLUMNS} series={SERIES} stacked />);
    expect(container.querySelector('.flex-col-reverse')).not.toBeNull();
  });

  it('uses a short label for the gridlines when given one', () => {
    render(<ColumnChart columns={COLUMNS} series={SERIES} valueFormat={peso} axisFormat={(value) => `${value / 1000}k`} />);
    expect(screen.getAllByText('1k').length).toBeGreaterThan(0);
  });

  it('shows a quiet empty line instead of a flat chart when nothing was recorded', () => {
    render(<ColumnChart title="Income and expense by month" columns={COLUMNS.slice(2)} series={SERIES} />);

    expect(screen.getByText('No data for this period yet')).toBeInTheDocument();
    expect(screen.queryByRole('table', { hidden: true })).not.toBeInTheDocument();
  });

  it('treats negative and non-numeric values as zero', () => {
    render(<ColumnChart columns={[{ label: 'Jan', values: { income: -5, expense: 'x' } }]} series={SERIES} />);
    expect(screen.getByText('No data for this period yet')).toBeInTheDocument();
  });
});
