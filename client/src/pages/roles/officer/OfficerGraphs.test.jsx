import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import OfficerGraphs from './OfficerGraphs';

const mocks = vi.hoisted(() => ({ getOfficerDashboard: vi.fn(), getForecastAccuracy: vi.fn() }));
vi.mock('../../../services/adminDashboardService', () => ({ getOfficerDashboard: mocks.getOfficerDashboard }));
vi.mock('../../../services/financeService', () => ({ getForecastAccuracy: mocks.getForecastAccuracy }));

const periods = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
const monthly = (field, values) => periods.map((period, index) => ({ period, [field]: values[index] }));

const tasksBlock = {
  by_status: { pending: 2, in_progress: 1, completed: 5, overdue: 1 },
  completed_by_month: monthly('completed', [0, 0, 1, 2, 2, 3]),
};
const eventsBlock = { by_month: monthly('events', [0, 1, 0, 2, 1, 1]) };
const financeBlock = {
  by_month: periods.map((period, index) => ({ period, income: index === 5 ? 1500 : 1000, expense: 500 })),
  income_by_category: [{ category: 'dues', total: 4000 }],
  budgets: [{ id: 1, title: 'Foundation Day', allocated: 4000, spent: 1000 }],
};

const overview = {
  tasks: { open: 6, overdue: 1, due_soon: [] },
  events: { total: 4, items: [] },
  finance: { balance: 4200, payments_to_verify: 3 },
};

const respond = (graphs, extra = {}) => mocks.getOfficerDashboard.mockResolvedValue({ data: { ...overview, ...extra, graphs } });
const renderGraphs = () => render(<MemoryRouter><OfficerGraphs /></MemoryRouter>);

const TASK_TITLES = ['What is the state of my tasks?', 'How many tasks did I finish each month in the last 6 months?'];
const EVENT_TITLE = 'How many events did I handle each month in the last 6 months?';
const MONEY_TITLE = 'How much came in and went out each month in the last 6 months?';

describe('OfficerGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
  });

  it('asks for the graphs data and shows a loading status while it waits', async () => {
    mocks.getOfficerDashboard.mockReturnValue(new Promise(() => {}));
    renderGraphs();

    expect(screen.getByText('Loading your graphs')).toBeInTheDocument();
    return waitFor(() => expect(mocks.getOfficerDashboard).toHaveBeenCalledWith({ graphs: 1 }));
  });

  it('shows every block for a finance officer who works in every area', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: financeBlock });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Work summary' }));

    expect(summary.getByText('Your open tasks').closest('a')).toHaveAttribute('href', '/dashboard/tasks/assigned-tasks');
    expect(summary.getByText('Your open tasks').closest('a')).toHaveTextContent('1 overdue');
    expect(summary.getByText('Completed this month').parentElement).toHaveTextContent('3+50%vs last month');
    expect(summary.getByText('Upcoming events').closest('a')).toHaveAttribute('href', '/dashboard/events/activity-calendar');
    expect(summary.getByText('Upcoming events').closest('a')).toHaveTextContent('4');
    expect(summary.getByText('Balance').parentElement).toHaveTextContent('₱4,200.00');
    expect(screen.getByRole('img', { name: 'Pending, 2, 22%' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Tasks finished 3' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Events handled 1' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱500.00' })).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toBeInTheDocument();
    expect(screen.queryByRole('meter', { name: 'All approved budgets' })).not.toBeInTheDocument();
    expect(await screen.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
  });

  it('leaves out the finance panels and the balance for an officer without finance', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: null }, { finance: null });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Work summary' }));

    expect(summary.queryByText('Balance')).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: TASK_TITLES[0] })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: EVENT_TITLE })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: MONEY_TITLE })).not.toBeInTheDocument();
    expect(mocks.getForecastAccuracy).not.toHaveBeenCalled();
  });

  it('leaves out the task panels and tiles when the tasks area is not open', async () => {
    respond({ tasks: null, events: eventsBlock, finance: financeBlock }, { tasks: null });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Work summary' }));

    expect(summary.queryByText('Your open tasks')).not.toBeInTheDocument();
    expect(summary.queryByText('Completed this month')).not.toBeInTheDocument();
    expect(summary.getByText('Upcoming events')).toBeInTheDocument();
    TASK_TITLES.forEach((title) => expect(screen.queryByRole('region', { name: title })).not.toBeInTheDocument());
    expect(screen.getByRole('region', { name: MONEY_TITLE })).toBeInTheDocument();
    await screen.findByText('Not enough finished months to compare yet.');
  });

  it('leaves out the events panel and tile when the events area is not open', async () => {
    respond({ tasks: tasksBlock, events: null, finance: null }, { events: null, finance: null });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Work summary' }));

    expect(summary.queryByText('Upcoming events')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: EVENT_TITLE })).not.toBeInTheDocument();
    expect(summary.getByText('Your open tasks')).toBeInTheDocument();
  });

  it('shows only the money when finance is the one area that is open', async () => {
    respond({ tasks: null, events: null, finance: financeBlock }, { tasks: null, events: null });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Work summary' }));

    expect(summary.queryByText('Your open tasks')).not.toBeInTheDocument();
    expect(summary.queryByText('Upcoming events')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: EVENT_TITLE })).not.toBeInTheDocument();
    expect(summary.getByText('Balance')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: MONEY_TITLE })).toBeInTheDocument();
    await screen.findByText('Not enough finished months to compare yet.');
  });

  it('shows the restricted state when every block is closed', async () => {
    respond({ tasks: null, events: null, finance: null }, { tasks: null, events: null, finance: null });
    renderGraphs();

    expect(await screen.findByText('No areas are open to your position yet')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Work summary' })).not.toBeInTheDocument();
  });

  it('gives each officer panel its one-line reason when there is nothing to draw', async () => {
    respond({
      tasks: { by_status: { pending: 0, in_progress: 0, completed: 0, overdue: 0 }, completed_by_month: monthly('completed', [0, 0, 0, 0, 0, 0]) },
      events: { by_month: monthly('events', [0, 0, 0, 0, 0, 0]) },
      finance: null,
    }, { finance: null });
    renderGraphs();

    expect(await screen.findByText('You have no tasks yet.')).toBeInTheDocument();
    expect(screen.getByText('You finished no tasks in the last 6 months.')).toBeInTheDocument();
    expect(screen.getByText('No events you handle in the last 6 months.')).toBeInTheDocument();
  });

  it('shows one error for the view and loads again on retry', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: null }, { finance: null });
    mocks.getOfficerDashboard.mockRejectedValueOnce(new Error('offline'));
    renderGraphs();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Your graphs could not load');

    fireEvent.click(within(alert).getByRole('button', { name: /try again/i }));

    expect(await screen.findByRole('region', { name: 'Work summary' })).toBeInTheDocument();
    expect(mocks.getOfficerDashboard).toHaveBeenCalledTimes(2);
  });
});
