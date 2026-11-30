import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SuperAdminHomePage from './SuperAdminHomePage';

const mocks = vi.hoisted(() => ({ getBriefing: vi.fn(), getElections: vi.fn(), getSystemAgency: vi.fn(), getActiveAcademicPeriod: vi.fn() }));

vi.mock('../../../services/dashboardService', () => ({ getBriefing: mocks.getBriefing }));
vi.mock('../../../services/electionService', () => ({ getElections: mocks.getElections }));
vi.mock('../../../services/systemAdministrationService', () => ({ getSystemAgency: mocks.getSystemAgency, getActiveAcademicPeriod: mocks.getActiveAcademicPeriod }));
vi.mock('../../../components/process', () => ({ ProcessTracker: () => <div data-testid="process-tracker" /> }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const past = new Date(Date.now() - 86400000).toISOString();
const future = new Date(Date.now() + 3 * 86400000).toISOString();

const item = (id, type, extra = {}) => ({ id, type, severity: 'medium', title: type, detail: type, due_at: null, href: '/x', ...extra });
const attention = [
  item('a', 'applications_pending', { count: 2, href: '/dashboard/organization-applications' }),
  item('r', 'registrations_pending', { count: 1, href: '/dashboard/super-admin/organizations?status=pending' }),
  item('f', 'approval', { href: '/dashboard/super-admin/compliance?tab=financial' }),
  item('e', 'approval', { href: '/dashboard/super-admin/compliance?tab=event-reviews&organization=3&event=9' }),
  item('v', 'venue_bookings_pending', { count: 4, href: '/dashboard/super-admin/venues' }),
  item('o1', 'financial_report_due', { due_at: past, severity: 'high' }),
  item('o2', 'financial_report_due', { due_at: past, severity: 'high' }),
];
const agency = { totals: { colleges: 6, organizations: 15, by_lifecycle_status: { pending: 1, returned: 2, active: 9, archived: 3 } } };

const renderPage = () => render(<MemoryRouter><SuperAdminHomePage /></MemoryRouter>);
const needsAction = async () => (await screen.findByRole('heading', { name: 'Needs your action' })).closest('section');
const state = async () => (await screen.findByRole('heading', { name: 'Where things stand' })).closest('section');
const statusRow = () => screen.getByRole('region', { name: 'Organizations by status' });

describe('SuperAdminHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getBriefing.mockResolvedValue({ data: { user: { role: 'SUPER_ADMIN' }, summary: {}, attention, pillars: {} } });
    mocks.getSystemAgency.mockResolvedValue(agency);
    mocks.getActiveAcademicPeriod.mockResolvedValue({ id: 1, number: 1, academic_year: { label: '2026-2027' } });
    mocks.getElections.mockResolvedValue([
      { id: 1, status: 'active' },
      { id: 2, status: 'upcoming' },
      { id: 3, status: 'upcoming', cancelled_at: '2026-11-01' },
      { id: 4, status: 'closed' },
    ]);
  });

  it('opens with the process tracker, then one row of four figures, then two lists', async () => {
    renderPage();
    await needsAction();

    const tracker = screen.getByTestId('process-tracker');
    expect(tracker.parentElement.firstElementChild).toBe(tracker);
    expect(tracker.nextElementSibling).toBe(statusRow());
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Needs your action', 'Where things stand']);
    expect(screen.queryByRole('navigation', { name: 'Super Admin actions' })).not.toBeInTheDocument();
  });

  it('counts organizations by lifecycle, each figure a link to that tab', async () => {
    renderPage();

    await within(statusRow()).findByText('9');
    const cards = within(statusRow()).getAllByRole('link');
    expect(cards.map((card) => card.textContent)).toEqual(['Active organizations9', 'Pending review1', 'Returned2', 'Archived3']);
    expect(cards.map((card) => card.getAttribute('href'))).toEqual([
      '/dashboard/super-admin/organizations?status=active',
      '/dashboard/super-admin/organizations?status=pending',
      '/dashboard/super-admin/organizations?status=returned',
      '/dashboard/super-admin/organizations?status=archived',
    ]);
    expect(mocks.getSystemAgency).toHaveBeenCalledWith({ summary: 1 });
  });

  it('lists what waits on the SAO with a count and a link each, and leaves overdue reports to the state list', async () => {
    renderPage();

    const list = await needsAction();
    const links = await within(list).findAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['2Applications awaiting your decision', '/dashboard/organization-applications'],
      ['1Registrations awaiting review', '/dashboard/super-admin/organizations?status=pending'],
      ['1Financial reports to approve', '/dashboard/super-admin/compliance?tab=financial'],
      ['1Event files to approve', '/dashboard/super-admin/compliance?tab=event-reviews&organization=3&event=9'],
      ['4Venue bookings awaiting review', '/dashboard/super-admin/venues'],
    ]);
    expect(within(list).queryByText(/overdue/i)).not.toBeInTheDocument();
  });

  it('shows the semester, the open and upcoming elections, the colleges and the overdue organizations, each a link', async () => {
    renderPage();

    const rows = await state();
    expect(await within(rows).findByRole('link', { name: /1st Semester, AY 2026-2027/ })).toHaveAttribute('href', '/dashboard/super-admin/academic-years');
    expect(within(rows).getByRole('link', { name: /1 open, 1 upcoming/ })).toHaveAttribute('href', '/dashboard/elections/election-results');
    expect(within(rows).getByRole('link', { name: '6' })).toHaveAttribute('href', '/dashboard/super-admin/colleges');
    expect(within(rows).getByRole('link', { name: '2' })).toHaveAttribute('href', '/dashboard/super-admin/compliance?tab=financial');
  });

  it('does not call an organization overdue before the deadline', async () => {
    mocks.getBriefing.mockResolvedValue({ data: { attention: [item('o1', 'financial_report_due', { due_at: future })] } });
    renderPage();

    expect(await screen.findByText('None overdue')).toBeInTheDocument();
  });

  it('says plainly when nothing is waiting and nothing is set up', async () => {
    mocks.getBriefing.mockResolvedValue({ data: { attention: [] } });
    mocks.getSystemAgency.mockResolvedValue({ totals: { colleges: 0, organizations: 0, by_lifecycle_status: { pending: 0, returned: 0, active: 0, archived: 0 } } });
    mocks.getActiveAcademicPeriod.mockResolvedValue(null);
    mocks.getElections.mockResolvedValue({ data: [] });
    renderPage();

    expect(await screen.findByText('No reviews are waiting')).toBeInTheDocument();
    const rows = await state();
    expect(await within(rows).findByRole('link', { name: /None active/ })).toBeInTheDocument();
    expect(within(rows).getByRole('link', { name: /None open or upcoming/ })).toBeInTheDocument();
    expect(within(rows).getByRole('link', { name: /None overdue/ })).toBeInTheDocument();
    expect(within(statusRow()).getAllByText('0')).toHaveLength(4);
  });

  it('shows loading placeholders before any source answers', async () => {
    Object.values(mocks).forEach((mock) => mock.mockReturnValue(new Promise(() => {})));
    renderPage();

    expect(screen.getAllByRole('status', { name: 'Loading stat' })).toHaveLength(4);
    expect(screen.getByRole('status', { name: 'Loading Needs your action' })).toBeInTheDocument();
  });

  it('lets each failing source retry on its own without blanking the rest', async () => {
    mocks.getBriefing.mockRejectedValueOnce(new Error('offline'));
    mocks.getSystemAgency.mockRejectedValueOnce(new Error('offline'));
    mocks.getActiveAcademicPeriod.mockRejectedValueOnce(new Error('offline'));
    renderPage();

    const list = await needsAction();
    expect(await within(list).findByText('Your review queues could not load')).toBeInTheDocument();
    expect(await within(statusRow()).findAllByText('Could not load')).toHaveLength(4);
    const rows = await state();
    expect(await within(rows).findByRole('link', { name: /1 open, 1 upcoming/ })).toBeInTheDocument();

    fireEvent.click(within(list).getByRole('button', { name: 'Try again' }));
    expect(await within(list).findByText('Applications awaiting your decision')).toBeInTheDocument();
    expect(mocks.getBriefing).toHaveBeenCalledTimes(2);

    fireEvent.click(within(statusRow()).getAllByRole('button', { name: 'Try again' })[0]);
    expect(await within(statusRow()).findByRole('link', { name: /Active organizations\s*9/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Try loading Active semester again' }));
    expect(await within(rows).findByRole('link', { name: /1st Semester/ })).toBeInTheDocument();
  });
});
