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

  it('keeps every gridline of a count chart a whole number', () => {
    const axisOf = (columns, integer) => {
      const { container, unmount } = render(<ColumnChart columns={columns} series={SERIES} stacked integer={integer} />);
      const labels = [...container.querySelectorAll('div[aria-hidden="true"].relative.min-w-14 > span')].map((node) => node.textContent);
      unmount();
      return labels;
    };
    const one = [{ label: 'Oct', values: { income: 1, expense: 0 } }];
    const three = [{ label: 'Oct', values: { income: 2, expense: 1 } }];

    expect(axisOf(one, false)).toEqual(['1', '0.5', '0']);
    expect(axisOf(one, true)).toEqual(['2', '1', '0']);
    expect(axisOf(three, true)).toEqual(['6', '3', '0']);
    expect(axisOf([{ label: 'Oct', values: { income: 40, expense: 5 } }], true)).toEqual(['50', '25', '0']);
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

  it('draws no bar for a null value and says "No forecast yet" in its label, tooltip and table, not zero', () => {
    const columns = [{ label: 'Seminar', values: { income: null, expense: 400 } }];
    const { container } = render(<ColumnChart columns={columns} series={SERIES} valueFormat={peso} />);

    const group = screen.getByRole('img', { name: 'Seminar: Income No forecast yet, Expense P400.00' });
    const [incomeBar, expenseBar] = group.querySelectorAll('span.block');
    expect(incomeBar.style.height).toBe('0%');
    expect(expenseBar.style.height).toBe('80%');
    fireEvent.focus(group);
    expect(container.querySelector('[data-chart-tooltip]')).toHaveTextContent('Income No forecast yet');
    const table = within(screen.getByRole('table', { hidden: true }));
    expect(table.getByText('No forecast yet')).toBeInTheDocument();
    expect(table.queryByText('P0.00')).not.toBeInTheDocument();
  });

  it('reads a custom missingLabel for a null value', () => {
    render(<ColumnChart columns={[{ label: 'Jan', values: { income: null, expense: 5 } }]} series={SERIES} missingLabel="Not recorded" />);
    expect(screen.getByRole('img', { name: 'Jan: Income Not recorded, Expense 5' })).toBeInTheDocument();
  });

  it('still reads a missing key as zero, only an explicit null is "no value"', () => {
    render(<ColumnChart columns={[{ label: 'Jan', values: { expense: 5 } }]} series={SERIES} valueFormat={peso} />);
    expect(screen.getByRole('img', { name: 'Jan: Income P0.00, Expense P5.00' })).toBeInTheDocument();
  });

  it('shows the quiet empty line when every value is null', () => {
    render(<ColumnChart columns={[{ label: 'Jan', values: { income: null, expense: null } }]} series={SERIES} />);
    expect(screen.getByText('No data for this period yet')).toBeInTheDocument();
  });
});

describe('ColumnChart value labels, gap and empty series', () => {
  const two = [{ key: 'a', label: 'Events', color: '#0B8ED0' }];
  const make = (count) => Array.from({ length: count }, (_, index) => ({ label: `M${index + 1}`, values: { a: index + 1 } }));
  const barLabels = (container) => [...container.querySelectorAll('span.text-\\[11px\\]')].map((node) => node.textContent);

  it('prints the value above each bar at 12 bars and none at 13', () => {
    const { container, rerender } = render(<ColumnChart columns={make(12)} series={two} showValues />);
    expect(barLabels(container)).toHaveLength(12);

    rerender(<ColumnChart columns={make(13)} series={two} showValues />);
    expect(barLabels(container)).toHaveLength(0);
  });

  it('counts columns times series against the limit', () => {
    const both = [...two, { key: 'b', label: 'Other', color: '#16A34A' }];
    const { container, rerender } = render(<ColumnChart columns={make(6)} series={both} showValues />);
    expect(barLabels(container)).toHaveLength(12);

    rerender(<ColumnChart columns={make(7)} series={both} showValues />);
    expect(barLabels(container)).toHaveLength(0);
  });

  it('prints nothing for a null bar and nothing at all unless asked', () => {
    const columns = [{ label: 'Oct', values: { a: 4 } }, { label: 'Nov', values: { a: null } }];
    const { container, rerender } = render(<ColumnChart columns={columns} series={two} showValues valueFormat={(v) => `n${v}`} />);
    expect(barLabels(container)).toEqual(['n4']);

    rerender(<ColumnChart columns={columns} series={two} />);
    expect(barLabels(container)).toHaveLength(0);
  });

  it('keeps 12px between the heading and the plot', () => {
    const { container } = render(<ColumnChart title="Events" columns={make(3)} series={two} />);

    expect(container.querySelector('.pt-3')).not.toBeNull();
  });

  it('leaves an all-zero series out of the legend only when asked, and keeps it in the table', () => {
    const series = [...two, { key: 'z', label: 'Absent', color: '#16A34A' }];
    const columns = [{ label: 'Oct', values: { a: 4, z: 0 } }, { label: 'Nov', values: { a: 2, z: null } }];
    const { rerender } = render(<ColumnChart title="Attendance" columns={columns} series={series} hideEmptySeries />);

    expect(within(screen.getByRole('list')).queryByText('Absent')).not.toBeInTheDocument();
    expect(within(screen.getByRole('table', { hidden: true })).getByText('Absent')).toBeInTheDocument();

    rerender(<ColumnChart title="Attendance" columns={columns} series={series} />);
    expect(within(screen.getByRole('list')).getByText('Absent')).toBeInTheDocument();
  });

  it('draws no bar and no value label for a series left out by hideEmptySeries', () => {
    const series = [...two, { key: 'z', label: 'Absent', color: '#16A34A' }];
    const columns = [{ label: 'Oct', values: { a: 4, z: 0 } }, { label: 'Nov', values: { a: 2, z: 0 } }];
    const { container, rerender } = render(<ColumnChart title="Attendance" columns={columns} series={series} hideEmptySeries showValues />);
    const bars = () => container.querySelectorAll('span.block.rounded-t-\\[2px\\]');

    expect(bars()).toHaveLength(2);

    rerender(<ColumnChart title="Attendance" columns={columns} series={series} showValues />);
    expect(bars()).toHaveLength(4);
  });
});
