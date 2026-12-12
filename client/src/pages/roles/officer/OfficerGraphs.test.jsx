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
  events: { total: 4, items: [{ id: 1, title: 'Foundation Day', starts_at: '2099-12-09T02:00:00Z', location: 'Gym' }] },
  finance: { balance: 4200, payments_to_verify: 3 },
};

const respond = (graphs, extra = {}) => mocks.getOfficerDashboard.mockResolvedValue({ data: { ...overview, ...extra, graphs } });
const renderGraphs = () => render(<MemoryRouter><OfficerGraphs /></MemoryRouter>);

const TASK_TITLES = ['What is the state of my tasks?', 'How many tasks did I finish each month?'];
const EVENT_TITLE = 'How many events did I handle each month?';
const MONEY_TITLE = 'How much came in and went out each month?';

describe('OfficerGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
  });

  it('asks for the graphs data and shows a loading status while it waits', async () => {
    mocks.getOfficerDashboard.mockReturnValue(new Promise(() => {}));
    renderGraphs();

    expect(screen.getByText('Loading your visualizations')).toBeInTheDocument();
    return waitFor(() => expect(mocks.getOfficerDashboard).toHaveBeenCalledWith({ graphs: 1 }));
  });

  it('shows every block for a finance officer who works in every area', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: financeBlock });
    renderGraphs();
    const summary = within(await screen.findByRole('region', { name: 'Work summary' }));

    expect(summary.getByText('Your open tasks').closest('a')).toHaveAttribute('href', '/dashboard/tasks/assigned-tasks');
    expect(summary.getByText('Your open tasks').closest('a')).toHaveTextContent('1 overdue');
    expect(summary.getByText('Completed this month').parentElement).toHaveTextContent('3+50%so far, vs all of last month');
    expect(summary.getByText('Completed this month').closest('a')).toHaveAttribute('href', '/dashboard/tasks/assigned-tasks');
    expect(summary.getByText('Upcoming events').closest('a')).toHaveAttribute('href', '/dashboard/events/activity-calendar');
    expect(summary.getByText('Upcoming events').closest('a')).toHaveTextContent('4Next on Dec 9');
    expect(summary.getByText('Upcoming events').closest('a')).not.toHaveTextContent('30 days');
    expect(summary.getByText('Balance').parentElement).toHaveTextContent('₱4,200.00');
    expect(screen.getByRole('img', { name: 'Pending, 2, 22%' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Tasks finished 3' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Events handled 1' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Dec: Income ₱1,500.00, Expense ₱500.00' })).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Foundation Day' })).toBeInTheDocument();
    expect(screen.queryByRole('meter', { name: 'All approved budgets' })).not.toBeInTheDocument();
    expect(await screen.findByText('Not enough finished months to compare yet.')).toBeInTheDocument();
  });

  it('puts the money panels and the balance first for an officer who works in finance', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: financeBlock });
    renderGraphs();
    await screen.findByRole('region', { name: 'Work summary' });
    await screen.findByText('Not enough finished months to compare yet.');

    expect(screen.getByRole('region', { name: 'Work summary' }).firstElementChild).toHaveTextContent('Balance');
    const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(headings).toEqual([
      MONEY_TITLE,
      'How much of the approved budget is used?',
      'Predicted vs actual, month by month',
      'Where does the money come from?',
      ...TASK_TITLES,
      EVENT_TITLE,
    ]);
  });

  it('links the budget panel to the budget page and draws no aggregate meter', async () => {
    respond({ tasks: null, events: null, finance: financeBlock }, { tasks: null, events: null });
    renderGraphs();

    expect(await screen.findByRole('link', { name: 'See predicted vs actual' })).toHaveAttribute('href', '/dashboard/finance/budget-allocation');
    expect(screen.queryByRole('meter', { name: 'All approved budgets' })).not.toBeInTheDocument();
    await screen.findByText('Not enough finished months to compare yet.');
  });

  it('draws as many skeleton tiles as the last visit drew, and four on a first visit', async () => {
    mocks.getOfficerDashboard.mockReturnValue(new Promise(() => {}));
    const first = renderGraphs();
    expect(screen.getByRole('region', { name: 'Loading work summary' }).children).toHaveLength(4);
    first.unmount();

    respond({ tasks: tasksBlock, events: eventsBlock, finance: null }, { finance: null });
    const visit = renderGraphs();
    const row = await screen.findByRole('region', { name: 'Work summary' });
    expect(row.children).toHaveLength(3);
    expect(row).toHaveClass('lg:grid-cols-3');
    visit.unmount();

    mocks.getOfficerDashboard.mockReturnValue(new Promise(() => {}));
    renderGraphs();
    expect(screen.getByRole('region', { name: 'Loading work summary' }).children).toHaveLength(3);
  });

  it('gives every tile a line under its figure', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: financeBlock }, { events: { total: 0, items: [] } });
    renderGraphs();
    const summary = await screen.findByRole('region', { name: 'Work summary' });

    expect(summary.children).toHaveLength(4);
    [...summary.children].forEach((node) => {
      expect(node.lastElementChild.textContent.trim()).not.toBe('');
      expect(node.children.length).toBeGreaterThan(2);
    });
    expect(within(summary).getByText('None scheduled')).toBeInTheDocument();
  });

  it('says a scheduled event is under way instead of naming a date in the past', async () => {
    respond({ tasks: null, events: eventsBlock, finance: null }, { tasks: null, finance: null, events: { total: 1, items: [{ id: 1, title: 'Fair', starts_at: '2020-01-01T00:00:00Z', location: 'Gym' }] } });
    renderGraphs();

    expect(await screen.findByText('One is under way')).toBeInTheDocument();
  });

  it('keeps the six months out of every officer title and says it in a caption', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: null }, { finance: null });
    renderGraphs();
    await screen.findByRole('region', { name: 'Work summary' });

    screen.getAllByRole('heading', { level: 2 }).forEach((heading) => expect(heading.textContent).not.toMatch(/last 6 months/i));
    expect(screen.getAllByText('Last 6 months. The latest month is so far.')).toHaveLength(2);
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
    expect(screen.getAllByRole('link', { name: 'Open my tasks' })).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Open calendar' })).toHaveAttribute('href', '/dashboard/events/activity-calendar');
  });

  it('shows one error for the view and loads again on retry', async () => {
    respond({ tasks: tasksBlock, events: eventsBlock, finance: null }, { finance: null });
    mocks.getOfficerDashboard.mockRejectedValueOnce(new Error('offline'));
    renderGraphs();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Your visualizations could not load');

    fireEvent.click(within(alert).getByRole('button', { name: /try again/i }));

    expect(await screen.findByRole('region', { name: 'Work summary' })).toBeInTheDocument();
    expect(mocks.getOfficerDashboard).toHaveBeenCalledTimes(2);
  });
});
