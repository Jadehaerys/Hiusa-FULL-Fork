import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CollegeGraphs from './CollegeGraphs';

const mocks = vi.hoisted(() => ({ getCollegeDashboard: vi.fn() }));

vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeDashboard: mocks.getCollegeDashboard }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const organization = (id, name, lifecycle, allocated, spent) => ({ id, name, acronym: name, lifecycle_status: lifecycle, is_active: true, budget_allocated: allocated, budget_spent: spent });

const months = (counts) => counts.map((events, index) => ({ period: `2026-${String(index + 7).padStart(2, '0')}`, events }));
const noWaiting = { event: 0, budget: 0, election: 0, announcement: 0, payment: 0, financial_report: 0, organization_application: 0 };

const payload = (overrides = {}) => ({
  organizations: [
    organization(1, 'PSITS', 'active', 1000, 900),
    organization(2, 'Quiet Club', 'active', 0, 0),
    organization(3, 'Arts Club', 'pending', 2000, 500),
    organization(4, 'Old Club', 'archived', 9000, 9000),
  ],
  events_this_week: { total: 0, next: [] },
  graphs: { events_by_month: months([0, 1, 0, 2, 2, 3]), waiting_by_kind: { ...noWaiting, event: 2, budget: 1, organization_application: 1 } },
  ...overrides,
});

const renderGraphs = () => render(<MemoryRouter><CollegeGraphs /></MemoryRouter>);
const panel = (name) => screen.getByRole('region', { name });

describe('CollegeGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    mocks.getCollegeDashboard.mockResolvedValue({ data: payload() });
  });

  it('shows skeleton tiles and loading panels while the one request is out', () => {
    mocks.getCollegeDashboard.mockReturnValue(new Promise(() => {}));
    renderGraphs();

    expect(screen.getAllByRole('status')).toHaveLength(8);
    expect(screen.getByText('Loading What is waiting on me?')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('draws the four figures from the real numbers', async () => {
    renderGraphs();

    const figures = await screen.findByRole('region', { name: 'College figures' });
    expect(within(figures).getByRole('link', { name: /Active organizations/ })).toHaveTextContent('2of 3 organizations');
    const events = within(figures).getByRole('link', { name: /Events this month/ });
    expect(events).toHaveTextContent('3');
    expect(events).toHaveTextContent('+50%so far, vs all of last month');
    expect(events).toHaveAttribute('href', '/dashboard/events');
    expect(within(figures).getByRole('link', { name: /Spent of approved budget/ })).toHaveTextContent('₱1,400.00of ₱3,000.00 approved, 47%');
    const waiting = within(figures).getByRole('link', { name: /Waiting on you/ });
    expect(waiting).toHaveTextContent('4');
    expect(waiting).toHaveAttribute('href', '/dashboard/department-head/approvals');
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({ graphs: 1 });
  });

  it('answers each question in its own panel', async () => {
    renderGraphs();
    await screen.findByRole('region', { name: 'College figures' });

    const standing = panel('Are my organizations in good standing?');
    expect(within(standing).getByTitle('Active').closest('div')).toHaveTextContent('2');
    expect(within(standing).getByTitle('Archived').closest('div')).toHaveTextContent('1');
    expect(within(standing).getByText('Total')).toBeInTheDocument();
    expect(within(standing).getByText('4 student organizations in the college: 2 active, 1 pending, 1 archived.')).toBeInTheDocument();

    const events = panel('How many events did the college hold each month?');
    expect(within(events).getAllByRole('img', { name: /Events/ })).toHaveLength(6);
    expect(within(events).getByText(/December is the month so far/)).toBeInTheDocument();
    expect(within(events).getByText('Last 6 months. The latest month is so far.')).toBeInTheDocument();
    expect(events).toHaveClass('sm:col-span-2');
    expect(within(events).queryByText('No data for this period yet')).not.toBeInTheDocument();

    const spending = panel('Which organizations are spending their approved budget?');
    const meters = within(spending).getAllByRole('meter');
    expect(meters.map((meter) => meter.getAttribute('aria-label'))).toEqual(['PSITS', 'Arts Club']);
    expect(within(spending).getByText('₱900.00 of ₱1,000.00')).toBeInTheDocument();
    expect(within(spending).getByText('90%')).toBeInTheDocument();

    const waiting = panel('What is waiting on me?');
    expect(within(waiting).getByTitle('Event').closest('div')).toHaveTextContent('2');
    expect(within(waiting).getByTitle('Application').closest('div')).toHaveTextContent('1');
    expect(within(waiting).getByText('4 items wait on you: 2 event, 1 budget, 1 application.')).toBeInTheDocument();
  });

  it('lists the figures as Waiting on you, Spent, Active organizations, Events this month', async () => {
    renderGraphs();

    const figures = await screen.findByRole('region', { name: 'College figures' });
    const labels = within(figures).getAllByRole('link').map((link) => link.querySelector('p').textContent);
    expect(labels).toEqual(['Waiting on you', 'Spent of approved budget', 'Active organizations', 'Events this month']);
  });

  it('says what is waiting under the number, and gives every figure a line under it', async () => {
    renderGraphs();

    const figures = await screen.findByRole('region', { name: 'College figures' });
    expect(within(figures).getByRole('link', { name: /Waiting on you/ })).toHaveTextContent('42 events, 1 budget and others');
    within(figures).getAllByRole('link').forEach((tile) => expect(tile.lastElementChild.textContent.trim()).not.toBe(''));
  });

  it('orders the panels waiting and spending first, then events, then standing, with no title naming the six months', async () => {
    renderGraphs();
    await screen.findByRole('region', { name: 'College figures' });

    const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(headings).toEqual([
      'What is waiting on me?',
      'Which organizations are spending their approved budget?',
      'How many events did the college hold each month?',
      'Are my organizations in good standing?',
    ]);
    headings.forEach((heading) => expect(heading).not.toMatch(/last 6 months/i));
  });

  it('lays the spending meters out in two columns so the bars are not stretched across the page', async () => {
    renderGraphs();
    await screen.findByRole('region', { name: 'College figures' });

    const list = within(panel('Which organizations are spending their approved budget?')).getAllByRole('listitem')[0].parentElement;
    expect(list).toHaveClass('grid', 'gap-x-8', 'gap-y-4', 'sm:grid-cols-2');
  });

  it('keeps a single spending meter in one column so it does not leave half the panel empty', async () => {
    mocks.getCollegeDashboard.mockResolvedValue({ data: payload({ organizations: [organization(1, 'PSITS', 'active', 1000, 900)] }) });
    renderGraphs();
    await screen.findByRole('region', { name: 'College figures' });

    const list = within(panel('Which organizations are spending their approved budget?')).getAllByRole('listitem')[0].parentElement;
    expect(list).not.toHaveClass('sm:grid-cols-2');
  });

  it('sends the dean to the applications when only applications wait', async () => {
    mocks.getCollegeDashboard.mockResolvedValue({ data: payload({ graphs: { events_by_month: months([0, 0, 0, 0, 0, 0]), waiting_by_kind: { ...noWaiting, organization_application: 2 } } }) });
    renderGraphs();

    expect(await screen.findByRole('link', { name: /Waiting on you/ })).toHaveAttribute('href', '/dashboard/organization-applications');
  });

  it('gives each empty panel its one-line reason', async () => {
    mocks.getCollegeDashboard.mockResolvedValue({ data: payload({ organizations: [], graphs: { events_by_month: months([0, 0, 0, 0, 0, 0]), waiting_by_kind: noWaiting } }) });
    renderGraphs();

    expect(await screen.findByText('No student organizations in this college yet.')).toBeInTheDocument();
    expect(screen.getByText('No approved events were held in the last 6 months.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open calendar' })).toHaveAttribute('href', '/dashboard/events');
    expect(screen.getByText('No organization has an approved budget yet.')).toBeInTheDocument();
    expect(screen.getByText('Nothing is waiting on you.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Spent of approved budget/ })).toHaveTextContent('₱0.00of ₱0.00 approved');
    expect(screen.getByRole('link', { name: /Waiting on you/ })).toHaveAttribute('href', '/dashboard/department-head/approvals');
    expect(screen.getByRole('link', { name: /Waiting on you/ })).toHaveTextContent('0Nothing waiting');
  });

  it('shows one error for the whole view and loads again on Try again', async () => {
    mocks.getCollegeDashboard.mockRejectedValueOnce(new Error('offline'));
    renderGraphs();

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('Your visualizations could not load')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Try again' })).toHaveLength(1);
    expect(screen.queryByRole('region', { name: 'College figures' })).not.toBeInTheDocument();

    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'College figures' })).toBeInTheDocument();
    expect(mocks.getCollegeDashboard).toHaveBeenCalledTimes(2);
  });

  it('narrows the request to the organization space that is open', async () => {
    sessionStorage.setItem('hiusa_active_subaccount', JSON.stringify({ id: 2, name: 'Quiet Club' }));
    renderGraphs();

    await screen.findByRole('region', { name: 'College figures' });
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({ organization_id: 2, graphs: 1 });
  });
});
