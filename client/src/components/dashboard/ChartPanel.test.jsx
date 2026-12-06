import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ChartPanel from './ChartPanel';
import KpiTile, { KpiRow } from './KpiTile';
import kpiChange from './kpiChange';

const money = (value) => `P${Number(value).toFixed(2)}`;

describe('ChartPanel', () => {
  it('names the chart with its question and reads the summary', () => {
    render(<ChartPanel title="How much did we spend each month?" summary="Spending rose to P900.00 in November."><p>chart</p></ChartPanel>);

    expect(screen.getByRole('region', { name: 'How much did we spend each month?' })).toBeInTheDocument();
    expect(screen.getByText('Spending rose to P900.00 in November.')).toHaveClass('sr-only');
    expect(screen.getByText('chart')).toBeInTheDocument();
  });

  it('shows a loading status and no chart while loading', () => {
    render(<ChartPanel title="Events per month" status="loading"><p>chart</p></ChartPanel>);

    expect(screen.getByRole('status')).toHaveTextContent('Loading Events per month');
    expect(screen.queryByText('chart')).not.toBeInTheDocument();
  });

  it('shows the error with a retry that calls back', () => {
    const onRetry = vi.fn();
    render(<ChartPanel title="Events per month" status="error" onRetry={onRetry}><p>chart</p></ChartPanel>);

    expect(screen.getByText('Events per month could not load')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('chart')).not.toBeInTheDocument();
  });

  it('shows the one-line reason instead of the chart when there is nothing to draw', () => {
    render(<ChartPanel title="Events per month" empty="No events were held in the last 6 months."><p>chart</p></ChartPanel>);

    expect(screen.getByText('No events were held in the last 6 months.')).toBeInTheDocument();
    expect(screen.queryByText('chart')).not.toBeInTheDocument();
  });
});

describe('ChartPanel caption and empty action', () => {
  it('shows a caption under the title, and none when it is not given', () => {
    const { rerender } = render(<ChartPanel title="Events per month" caption="Last 6 months. The latest month is so far."><p>chart</p></ChartPanel>);
    const caption = screen.getByText('Last 6 months. The latest month is so far.');
    expect(caption).toHaveClass('text-xs', 'text-ink-muted', 'mt-0.5');
    expect(caption.previousElementSibling).toBe(screen.getByRole('heading', { name: 'Events per month' }));

    rerender(<ChartPanel title="Events per month"><p>chart</p></ChartPanel>);
    expect(screen.queryByText('Last 6 months. The latest month is so far.')).not.toBeInTheDocument();
  });

  it('draws a hidden 36px icon and the action under the empty reason', () => {
    const { container } = render(
      <ChartPanel title="Events per month" empty="No events yet." emptyAction={<a href="/dashboard/events">Plan an event</a>}><p>chart</p></ChartPanel>,
    );

    const icon = container.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('width', '36');
    const reason = screen.getByText('No events yet.');
    expect(reason).toHaveClass('text-sm');
    expect(reason.parentElement).toHaveClass('py-6');
    expect(reason.nextElementSibling).toContainElement(screen.getByRole('link', { name: 'Plan an event' }));
  });

  it('wraps the empty action so the centring column places it, not the action own alignment', () => {
    render(
      <ChartPanel title="Events per month" empty="No events yet." emptyAction={<a href="/dashboard/events" className="self-start">Plan an event</a>}><p>chart</p></ChartPanel>,
    );

    const link = screen.getByRole('link', { name: 'Plan an event' });
    const column = screen.getByText('No events yet.').parentElement;
    expect(column).toHaveClass('items-center');
    expect(link.parentElement).not.toBe(column);
    expect(link.parentElement.parentElement).toBe(column);
  });

  it('shows no action or icon when the panel is not empty', () => {
    const { container } = render(<ChartPanel title="Events per month" emptyAction={<a href="/x">Plan</a>}><p>chart</p></ChartPanel>);

    expect(screen.queryByRole('link', { name: 'Plan' })).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
  });
});

describe('kpiChange', () => {
  it('gives the percent change and a good tone when a higher figure is better', () => {
    expect(kpiChange(150, 100)).toEqual({ delta: '+50%', deltaDirection: 'up', deltaTone: 'positive', period: 'vs last month' });
  });

  it('turns a rise into a bad tone when lower is better', () => {
    expect(kpiChange(8, 4, { higherIsBetter: false })).toMatchObject({ delta: '+100%', deltaDirection: 'up', deltaTone: 'negative' });
    expect(kpiChange(2, 4, { higherIsBetter: false })).toMatchObject({ delta: '-50%', deltaDirection: 'down', deltaTone: 'positive' });
  });

  it('keeps a neutral tone for a count that is neither good nor bad', () => {
    expect(kpiChange(9, 6, { higherIsBetter: null })).toMatchObject({ delta: '+50%', deltaDirection: 'up', deltaTone: 'neutral' });
  });

  it('gives the plain difference when the earlier figure was zero', () => {
    expect(kpiChange(1200, 0, { format: money })).toMatchObject({ delta: '+P1200.00', deltaTone: 'positive' });
  });

  it('says no change when nothing moved', () => {
    expect(kpiChange(3, 3)).toEqual({ context: 'No change vs last month' });
    expect(kpiChange(3, 3, { period: 'vs last week' })).toEqual({ context: 'No change vs last week' });
  });

  it('says plainly that there is nothing to compare when the earlier figure is missing', () => {
    expect(kpiChange(5, null)).toEqual({ context: 'No earlier figure to compare' });
    expect(kpiChange(undefined, 5)).toEqual({ context: 'No earlier figure to compare' });
  });
});

describe('KpiTile', () => {
  it('shows the figure with its change', () => {
    render(<MemoryRouter><KpiRow label="Summary"><KpiTile label="Events this month" value="6" change={kpiChange(6, 4)} /></KpiRow></MemoryRouter>);

    expect(screen.getByText('Events this month')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('+50%')).toBeInTheDocument();
    expect(screen.getByText('vs last month')).toBeInTheDocument();
  });

  it('draws no direction arrow when nothing moved', () => {
    const { container } = render(<MemoryRouter><KpiTile label="Events this month" value="3" change={kpiChange(3, 3)} /></MemoryRouter>);

    expect(screen.getByText('No change vs last month')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
  });

  it('shows a skeleton while loading and a retry when it fails', () => {
    const onRetry = vi.fn();
    const { rerender } = render(<MemoryRouter><KpiTile label="Events" status="loading" /></MemoryRouter>);
    expect(screen.queryByText('Events')).not.toBeInTheDocument();

    rerender(<MemoryRouter><KpiTile label="Events" status="error" onRetry={onRetry} /></MemoryRouter>);
    expect(screen.getByText('Could not load')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
