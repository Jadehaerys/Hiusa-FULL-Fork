import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminHomePage from './AdminHomePage';

const mocks = vi.hoisted(() => ({ getAdminDashboard: vi.fn(), getSubmittedApprovals: vi.fn() }));
vi.mock('../../../components/process', () => ({ ProcessTracker: () => <div data-testid="process-tracker" /> }));
vi.mock('../../../services/adminDashboardService', () => ({ getAdminDashboard: mocks.getAdminDashboard }));
vi.mock('../../../services/approvalService', () => ({ getSubmittedApprovals: mocks.getSubmittedApprovals }));

const payload = {
  balance: 12500.5,
  budget: { allocated: 10000, spent: 2500, remaining: 7500 },
  forecast: { period: '2026-12', risk: 'overspending', safe_spending_limit: 3200 },
  payments_to_verify: 4,
  tasks: { open: 7, overdue: 2 },
  events: { total: 2, items: [{ id: 5, title: 'Foundation Day', starts_at: '2026-12-04T09:00:00+08:00', location: 'Gym' }] },
};

const request = (overrides) => ({ id: 1, entity_type: 'budget', entity_id: 10, status: 'pending', required_role: 'DEPARTMENT_HEAD', requested_at: '2026-11-20T00:00:00Z', title: 'Foundation Day budget', summary: { submission_status: 'pending_department_head' }, ...overrides });

const submitted = [
  request({ id: 3, entity_type: 'event', entity_id: 30, status: 'rejected', title: 'Sports fest', summary: { status: 'planning' } }),
  request({ id: 2, entity_id: 10 }),
  request({ id: 1, entity_id: 10, status: 'rejected' }),
  request({ id: 4, entity_type: 'payment', entity_id: 40, required_role: 'ADMIN', title: 'Payment for ORD-40', summary: null }),
  request({ id: 5, entity_type: 'budget', entity_id: 50, status: 'approved', title: 'Already approved', summary: { submission_status: 'approved' } }),
];

const renderPage = () => render(<MemoryRouter><AdminHomePage /></MemoryRouter>);

describe('AdminHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getAdminDashboard.mockResolvedValue({ data: payload });
    mocks.getSubmittedApprovals.mockResolvedValue({ data: { data: submitted, total: submitted.length } });
  });

  it('leads with the money, payments and tasks, each number linking to where it is handled', async () => {
    renderPage();
    const balance = (await screen.findByText('Balance')).closest('a');

    await screen.findByText('₱12,500.50');
    expect(balance).toHaveTextContent('₱2,500.00 used, ₱7,500.00 left of approved budgets');
    expect(balance).toHaveAttribute('href', '/dashboard/finance/financial-ledger');
    const forecast = screen.getByText('Safe to spend').closest('a');
    expect(forecast).toHaveTextContent('₱3,200.00');
    expect(forecast).toHaveTextContent('December 2026 forecast, after approved and pending budgets');
    expect(forecast).not.toHaveTextContent(/next month/i);
    expect(forecast).toHaveTextContent('Spending may outrun income');
    expect(forecast).toHaveAttribute('href', '/dashboard/finance/financial-insights');
    expect(screen.getByText('Payments to verify').closest('a')).toHaveAttribute('href', '/dashboard/merchandise/manage-orders');
    expect(screen.getByText('Payments to verify').closest('a')).toHaveTextContent('4');
    const tasks = screen.getByText('Open tasks').closest('a');
    expect(tasks).toHaveTextContent('7');
    expect(tasks).toHaveTextContent('2 overdue');
    expect(tasks).toHaveAttribute('href', '/dashboard/tasks/task-board');
    expect(within(screen.getByRole('region', { name: 'Organization summary' })).getAllByRole('link')).toHaveLength(4);
  });

  it('names a missing forecast and a missing approved budget instead of showing zeros as facts', async () => {
    mocks.getAdminDashboard.mockResolvedValue({ data: { ...payload, forecast: null, budget: { allocated: 0, spent: 0, remaining: 0 } } });
    renderPage();

    expect(await screen.findByText('No forecast yet')).toBeInTheDocument();
    expect(screen.getByText('No approved budget yet')).toBeInTheDocument();
    expect(screen.queryByText(/used,/)).not.toBeInTheDocument();
  });

  it('lists what the Admin sent for approval, returned work first, once per record, without what waits on the Admin', async () => {
    renderPage();
    const list = (await screen.findByRole('heading', { name: 'Your submissions' })).closest('section');
    const rows = await within(list).findAllByRole('listitem');

    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('Sports fest');
    expect(within(rows[0]).getByText('Needs a fix')).toBeInTheDocument();
    expect(rows[1]).toHaveTextContent('Foundation Day budget');
    expect(rows[1]).toHaveTextContent('Budget · ');
    expect(within(rows[1]).getByText('In review')).toBeInTheDocument();
    expect(within(list).queryByText('Payment for ORD-40')).not.toBeInTheDocument();
    expect(within(list).queryByText('Already approved')).not.toBeInTheDocument();
    expect(within(list).getByRole('link', { name: /All submissions/ })).toHaveAttribute('href', '/dashboard/approvals?tab=submitted');
    expect(mocks.getSubmittedApprovals).toHaveBeenCalledWith({ status: 'all', per_page: 30 });
  });

  it('lists the next events, each opening the event', async () => {
    renderPage();
    const list = (await screen.findByRole('heading', { name: 'Upcoming events' })).closest('section');

    expect(await within(list).findByRole('link', { name: /Foundation Day/ })).toHaveAttribute('href', '/dashboard/events/manage-events?record=5');
    expect(within(list).getByRole('link', { name: /All events/ })).toHaveAttribute('href', '/dashboard/events/manage-events');
  });

  it('says why a list is empty and what to do', async () => {
    mocks.getAdminDashboard.mockResolvedValue({ data: { ...payload, events: { total: 0, items: [] } } });
    mocks.getSubmittedApprovals.mockResolvedValue({ data: { data: [], total: 0 } });
    renderPage();

    expect(await screen.findByText('Nothing is waiting on a reviewer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Send something for approval' })).toHaveAttribute('href', '/dashboard/approval-requests/new');
    expect(screen.getByText('No upcoming events')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan an event' })).toHaveAttribute('href', '/dashboard/events/manage-events');
  });

  it('shows placeholders while loading', () => {
    mocks.getAdminDashboard.mockReturnValue(new Promise(() => {}));
    mocks.getSubmittedApprovals.mockReturnValue(new Promise(() => {}));
    renderPage();

    expect(screen.getByText('Balance').closest('a')).toHaveTextContent('-');
    expect(screen.getByText('Loading your submissions')).toBeInTheDocument();
    expect(screen.getByText('Loading upcoming events')).toBeInTheDocument();
  });

  it('fails each block on its own and retries it', async () => {
    mocks.getAdminDashboard.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: payload });
    mocks.getSubmittedApprovals.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: { data: submitted } });
    renderPage();

    expect(await screen.findByText("Your organization's numbers could not load")).toBeInTheDocument();
    expect(screen.getByText('Upcoming events could not load')).toBeInTheDocument();
    expect(screen.getByText('Your submissions could not load')).toBeInTheDocument();
    expect(screen.queryByText('Balance')).not.toBeInTheDocument();

    const submissionsAlert = screen.getByText('Your submissions could not load').closest('[role="alert"]');
    fireEvent.click(within(submissionsAlert).getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Sports fest')).toBeInTheDocument();
    expect(mocks.getAdminDashboard).toHaveBeenCalledTimes(1);

    const eventsAlert = screen.getByText('Upcoming events could not load').closest('[role="alert"]');
    fireEvent.click(within(eventsAlert).getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Balance')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Foundation Day.*Gym/ })).toBeInTheDocument();
  });

  it('drops the widgets that are not the head\'s first concern and opens with the process tracker', async () => {
    renderPage();
    await screen.findByText('₱12,500.50');

    for (const gone of ['Announcements', 'Manage', 'Financial status', 'Organization indicators']) {
      expect(screen.queryByRole('heading', { name: gone })).not.toBeInTheDocument();
    }
    const tracker = screen.getByTestId('process-tracker');
    expect(tracker.parentElement.firstElementChild).toBe(tracker);
  });
});
