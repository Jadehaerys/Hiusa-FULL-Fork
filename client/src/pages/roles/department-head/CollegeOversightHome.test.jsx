import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CollegeOversightHome from './CollegeOversightHome';

const mocks = vi.hoisted(() => ({ getApprovalRequests: vi.fn(), getCollegeDashboard: vi.fn(), getOrganizationApplications: vi.fn() }));

vi.mock('../../../services/approvalService', () => ({ getApprovalRequests: mocks.getApprovalRequests }));
vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeDashboard: mocks.getCollegeDashboard }));
vi.mock('../../../services/organizationApplicationService', () => ({ getOrganizationApplications: mocks.getOrganizationApplications }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();
const organization = (id, extra = {}) => ({
  id, name: `Org ${id}`, acronym: `O${id}`, lifecycle_status: 'active', is_active: true,
  report_overdue: false, needs_administrator: false, returned_items: 0, budget_allocated: 0, budget_spent: 0, ...extra,
});
const dashboard = (organizations, week = { total: 0, next: [] }) => ({ data: { organizations, events_this_week: week } });
const paginator = (data, total = data.length) => ({ data: { data, current_page: 1, last_page: 1, per_page: 5, total } });

const populated = dashboard([
  organization(1, { budget_allocated: 10000, budget_spent: 2500 }),
  organization(2, { report_overdue: true, returned_items: 2, budget_allocated: 5000, budget_spent: 4000 }),
  organization(3, { is_active: false }),
  organization(4, { needs_administrator: true }),
  organization(9, { lifecycle_status: 'archived', budget_allocated: 99999, budget_spent: 99999 }),
], { total: 2, next: [{ id: 1, title: 'hack night', start_time: '2026-12-02T10:00:00' }] });

const renderHome = () => render(<MemoryRouter><CollegeOversightHome /></MemoryRouter>);
const waiting = async () => (await screen.findByRole('heading', { name: 'Waiting on you' })).closest('section');
const organizations = async () => (await screen.findByRole('heading', { name: 'Your organizations' })).closest('section');

describe('CollegeOversightHome', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    mocks.getCollegeDashboard.mockResolvedValue(populated);
    mocks.getApprovalRequests.mockResolvedValue(paginator([
      { id: 11, title: 'Foundation Week', entity_type: 'event', organization_id: 1, requested_at: daysAgo(6) },
      { id: 12, title: 'Printing budget', entity_type: 'budget', organization_id: 2, requested_at: daysAgo(1) },
    ], 7));
    mocks.getOrganizationApplications.mockResolvedValue({ data: { data: [{ id: 5, submitted_at: daysAgo(9) }, { id: 6, submitted_at: daysAgo(2) }], counts: { pending_dean: 2 } } });
  });

  it('shows one row of four figures, each a link to where its work happens', async () => {
    renderHome();

    const row = await screen.findByRole('region', { name: 'College overview' });
    await within(row).findByText('Next: Hack Night');
    const links = within(row).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual([
      'Waiting on you9Oldest waiting 9 days',
      'Organizations to check3of 4 organizations',
      'Events this week2Next: Hack Night',
      'Spent of approved budget₱6,500.00of ₱15,000.00 approved',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/dashboard/department-head/approvals',
      '/dashboard/department-head/organizations',
      '/dashboard/events',
      '/dashboard/finance/budget-allocation',
    ]);
  });

  it('counts only approved budgets of organizations that are not archived', async () => {
    renderHome();

    const row = await screen.findByRole('region', { name: 'College overview' });
    expect(await within(row).findByText('₱6,500.00')).toBeInTheDocument();
    expect(within(row).queryByText(/99,999/)).not.toBeInTheDocument();
  });

  it('lists the applications and the oldest approvals first, each with how long it has waited', async () => {
    renderHome();

    const list = await waiting();
    const rows = await within(list).findAllByRole('link');
    expect(rows.map((row) => row.textContent)).toEqual([
      '2 applications to reviewOldest waiting 9 days',
      'Foundation WeekO1 · Event · waiting 6 days',
      'Printing budgetO2 · Budget · waiting 1 day',
      'All approvals',
    ]);
    expect(rows.map((row) => row.getAttribute('href'))).toEqual([
      '/dashboard/organization-applications',
      '/dashboard/department-head/approvals',
      '/dashboard/department-head/approvals',
      '/dashboard/department-head/approvals',
    ]);
    expect(mocks.getApprovalRequests).toHaveBeenCalledWith({ status: 'pending', sort: 'oldest', per_page: 5 });
    expect(mocks.getOrganizationApplications).toHaveBeenCalledWith({ status: 'pending_dean', per_page: 100 });
  });

  it('flags each organization by its problem, flagged ones first, with its approved money', async () => {
    renderHome();

    const list = await organizations();
    const rows = (await within(list).findAllByRole('listitem')).map((row) => row.textContent);
    expect(rows).toEqual([
      'Org 2Report overdue2 returned items₱4,000.00 of ₱5,000.00',
      'Org 3Inactive' + 'No approved budget',
      'Org 4No administratorNo approved budget',
      'Org 1₱2,500.00 of ₱10,000.00',
    ]);
    expect(within(list).queryByText('Org 9')).not.toBeInTheDocument();
    expect(within(list).getByRole('link', { name: /Org 2/ })).toHaveAttribute('href', '/dashboard/department-head/org/2');
    expect(within(list).getByRole('link', { name: 'All organizations' })).toHaveAttribute('href', '/dashboard/department-head/organizations');
  });

  it('says one returned item in the singular', async () => {
    mocks.getCollegeDashboard.mockResolvedValue(dashboard([organization(1, { returned_items: 1 })]));
    renderHome();

    expect(await screen.findByText('Returned item')).toBeInTheDocument();
  });

  it('says plainly when nothing waits and the college has no organization yet', async () => {
    mocks.getCollegeDashboard.mockResolvedValue(dashboard([]));
    mocks.getApprovalRequests.mockResolvedValue(paginator([]));
    mocks.getOrganizationApplications.mockResolvedValue({ data: { data: [], counts: { pending_dean: 0 } } });
    renderHome();

    expect(await screen.findByText('Nothing is waiting on you')).toBeInTheDocument();
    expect(screen.getByText('No student organizations yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Allow a student to apply' })).toHaveAttribute('href', '/dashboard/department-head/people');
    const row = screen.getByRole('region', { name: 'College overview' });
    expect(within(row).getByRole('link', { name: /Waiting on you\s*0/ })).toBeInTheDocument();
    expect(within(row).getByRole('link', { name: /Events this week\s*0/ })).toBeInTheDocument();
  });

  it('points the first figure at the applications when only applications wait', async () => {
    mocks.getApprovalRequests.mockResolvedValue(paginator([]));
    renderHome();

    expect(await screen.findByRole('link', { name: /Waiting on you\s*2/ })).toHaveAttribute('href', '/dashboard/organization-applications');
  });

  it('shows loading placeholders before any source answers', () => {
    Object.values(mocks).forEach((mock) => mock.mockReturnValue(new Promise(() => {})));
    renderHome();

    expect(screen.getAllByRole('status', { name: 'Loading stat' })).toHaveLength(4);
    expect(screen.getByRole('status', { name: 'Loading Waiting on you' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading Your organizations' })).toBeInTheDocument();
  });

  it('keeps the organization blocks when the approvals cannot load, and retries only what failed', async () => {
    mocks.getApprovalRequests.mockRejectedValueOnce(new Error('offline'));
    renderHome();

    const list = await waiting();
    expect(await within(list).findByText('Your approvals could not load')).toBeInTheDocument();
    expect(await within(await organizations()).findByText('Org 2')).toBeInTheDocument();

    fireEvent.click(within(list).getByRole('button', { name: 'Try again' }));
    expect(await within(list).findByText('Foundation Week')).toBeInTheDocument();
    expect(mocks.getApprovalRequests).toHaveBeenCalledTimes(2);
  });

  it('shows an error with a retry in every organization block when the dashboard cannot load', async () => {
    mocks.getCollegeDashboard.mockRejectedValueOnce(new Error('offline'));
    renderHome();

    const list = await organizations();
    expect(await within(list).findByText('Your organizations could not load')).toBeInTheDocument();
    const row = screen.getByRole('region', { name: 'College overview' });
    expect(within(row).getAllByText('Could not load')).toHaveLength(3);
    expect(within(row).getByRole('link', { name: /Waiting on you/ })).toBeInTheDocument();

    fireEvent.click(within(list).getByRole('button', { name: 'Try again' }));
    expect(await within(list).findByText('Org 2')).toBeInTheDocument();
    expect(mocks.getCollegeDashboard).toHaveBeenCalledTimes(2);
  });

  it('narrows the dashboard and the approvals to the organization space that is open', async () => {
    sessionStorage.setItem('hiusa_active_subaccount', JSON.stringify({ id: 2, name: 'Org 2' }));
    renderHome();

    await waiting();
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({ organization_id: 2 });
    expect(mocks.getApprovalRequests).toHaveBeenCalledWith({ status: 'pending', sort: 'oldest', per_page: 5, organization_id: 2 });
  });
});
