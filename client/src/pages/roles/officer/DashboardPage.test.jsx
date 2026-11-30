import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './DashboardPage';

const mocks = vi.hoisted(() => ({ getOfficerDashboard: vi.fn() }));
vi.mock('../../../services/adminDashboardService', () => ({ getOfficerDashboard: mocks.getOfficerDashboard }));

const soon = new Date(Date.now() + 86400000).toISOString();
const past = new Date(Date.now() - 2 * 86400000).toISOString();

const payload = {
  tasks: {
    open: 6,
    overdue: 1,
    due_soon: [
      { id: 1, title: 'Send letters', overdue: true, deadline: past },
      { id: 2, title: 'Print posters', overdue: false, deadline: soon },
    ],
  },
  events: { total: 1, items: [{ id: 9, title: 'Orientation', starts_at: '2026-12-03T09:00:00+08:00', location: 'Hall' }] },
  finance: { balance: 4200, payments_to_verify: 3 },
};

const renderPage = () => render(<MemoryRouter><DashboardPage /></MemoryRouter>);

describe('Officer DashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getOfficerDashboard.mockResolvedValue({ data: payload });
  });

  it('gives a finance-enabled officer tasks, events, payments to verify and the balance, each linking to its page', async () => {
    renderPage();
    const tasks = (await screen.findByText('Your open tasks')).closest('a');

    expect(tasks).toHaveTextContent('6');
    expect(tasks).toHaveTextContent('1 overdue');
    expect(tasks).toHaveAttribute('href', '/dashboard/tasks/assigned-tasks');
    expect(screen.getByText('Upcoming events', { selector: 'p' }).closest('a')).toHaveAttribute('href', '/dashboard/events/activity-calendar');
    expect(screen.getByText('Payments to verify').closest('a')).toHaveAttribute('href', '/dashboard/merchandise/manage-orders');
    expect(screen.getByText('Payments to verify').closest('a')).toHaveTextContent('3');
    expect(screen.getByText('Balance').closest('a')).toHaveAttribute('href', '/dashboard/finance/financial-ledger');
    expect(screen.getByText('Balance').closest('a')).toHaveTextContent('₱4,200.00');
    expect(within(screen.getByRole('region', { name: 'Work summary' })).getAllByRole('link')).toHaveLength(4);
  });

  it('shows nothing about money to an officer whose position does not handle finance', async () => {
    mocks.getOfficerDashboard.mockResolvedValue({ data: { ...payload, finance: null } });
    renderPage();
    await screen.findByText('Your open tasks');

    expect(screen.queryByText('Payments to verify')).not.toBeInTheDocument();
    expect(screen.queryByText('Balance')).not.toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Work summary' })).getAllByRole('link')).toHaveLength(2);
  });

  it('drops only the finance card an officer\'s ticked areas leave out', async () => {
    mocks.getOfficerDashboard.mockResolvedValue({ data: { ...payload, finance: { balance: 4200, payments_to_verify: null } } });
    renderPage();
    await screen.findByText('Balance');

    expect(screen.queryByText('Payments to verify')).not.toBeInTheDocument();
  });

  it('lists the tasks that are overdue or due soon, marked in words, each opening the task page', async () => {
    renderPage();
    const list = (await screen.findByRole('heading', { name: 'Your tasks' })).closest('section');
    const rows = within(list).getAllByRole('listitem');

    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Send letters');
    expect(within(rows[0]).getByText('Overdue')).toBeInTheDocument();
    expect(rows[1]).toHaveTextContent('Print posters');
    expect(within(rows[1]).getByText('Due soon')).toBeInTheDocument();
    expect(within(rows[0]).getByRole('link')).toHaveAttribute('href', '/dashboard/tasks/assigned-tasks');
  });

  it('lists the officer\'s upcoming events, each opening the calendar on that event', async () => {
    renderPage();
    const list = (await screen.findByRole('heading', { name: 'Upcoming events' })).closest('section');

    expect(within(list).getByRole('link', { name: /Orientation/ })).toHaveAttribute('href', '/dashboard/events/activity-calendar?record=9');
  });

  it('says why each list is empty', async () => {
    mocks.getOfficerDashboard.mockResolvedValue({ data: { ...payload, tasks: { open: 0, overdue: 0, due_soon: [] }, events: { total: 0, items: [] } } });
    renderPage();

    expect(await screen.findByText('Nothing is due soon')).toBeInTheDocument();
    expect(screen.getByText('No upcoming events for you')).toBeInTheDocument();
  });

  it('leaves out the list of an area the position does not reach', async () => {
    mocks.getOfficerDashboard.mockResolvedValue({ data: { tasks: null, events: payload.events, finance: null } });
    renderPage();
    await screen.findByText('Upcoming events', { selector: 'p' });

    expect(screen.queryByRole('heading', { name: 'Your tasks' })).not.toBeInTheDocument();
    expect(screen.queryByText('Your open tasks')).not.toBeInTheDocument();
  });

  it('says so plainly when no area is open to the position', async () => {
    mocks.getOfficerDashboard.mockResolvedValue({ data: { tasks: null, events: null, finance: null } });
    renderPage();

    expect(await screen.findByText('No areas are open to your position yet')).toBeInTheDocument();
  });

  it('shows a loading state, then a failure with a retry that loads the numbers', async () => {
    mocks.getOfficerDashboard.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: payload });
    renderPage();

    expect(screen.getByText('Loading your work')).toBeInTheDocument();
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Your work summary could not load');
    fireEvent.click(within(alert).getByRole('button', { name: /try again/i }));

    expect(await screen.findByText('Your open tasks')).toBeInTheDocument();
    expect(mocks.getOfficerDashboard).toHaveBeenCalledTimes(2);
  });

  it('drops the task status chart and the briefing widgets', async () => {
    renderPage();
    await screen.findByText('Your open tasks');

    for (const gone of ['Task status', 'Urgent tasks', 'Organization indicators']) {
      expect(screen.queryByRole('heading', { name: gone })).not.toBeInTheDocument();
    }
  });
});
