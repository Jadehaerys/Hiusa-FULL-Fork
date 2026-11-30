import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import OfficeStaffHomePage from './OfficeStaffHomePage';

const mocks = vi.hoisted(() => ({ getOrganizationApplications: vi.fn(), getBriefing: vi.fn(), getApprovalRequests: vi.fn(), getCollegeDashboard: vi.fn() }));
vi.mock('../../../services/organizationApplicationService', () => ({ getOrganizationApplications: mocks.getOrganizationApplications }));
vi.mock('../../../services/approvalService', () => ({ getApprovalRequests: mocks.getApprovalRequests }));
vi.mock('../../../services/dashboardService', () => ({ getBriefing: mocks.getBriefing }));
vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeDashboard: mocks.getCollegeDashboard }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const checklist = {
  completed: 0,
  total: 2,
  steps: [
    { key: 'endorse', label: 'Review organization applications', detail: '1 application awaiting your review before SAO.', done: false, href: '/dashboard/organization-applications' },
    { key: 'contact', label: 'Add your contact number', detail: 'The dean and students can reach you about applications.', done: false, href: '/dashboard/profile' },
  ],
};

const waitingApplications = (pending) => ({ data: { data: [], counts: { pending_dean: pending } } });

function renderPage() {
  return render(<MemoryRouter><OfficeStaffHomePage /></MemoryRouter>);
}

describe('OfficeStaffHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    mocks.getBriefing.mockResolvedValue({ data: { setup: checklist } });
    mocks.getApprovalRequests.mockResolvedValue({ data: { data: [{ id: 1, title: 'Foundation Week', entity_type: 'event', organization_id: 4, requested_at: new Date(Date.now() - 3 * 86400000).toISOString() }], current_page: 1, last_page: 1, per_page: 5, total: 3 } });
    mocks.getCollegeDashboard.mockResolvedValue({ data: { organizations: [{ id: 4, name: 'PSITS', acronym: 'PSITS', lifecycle_status: 'active', is_active: true, report_overdue: false, needs_administrator: false, returned_items: 0, budget_allocated: 2000, budget_spent: 500 }], events_this_week: { total: 1, next: [{ id: 2, title: 'Hack Night' }] } } });
    mocks.getOrganizationApplications.mockResolvedValue(waitingApplications(2));
    localStorage.setItem('user', JSON.stringify({ role: 'ADMIN', organization: { id: 9, name: 'Rehearsal College', college: 'Rehearsal College', college_id: 5, organization_type: 'COLLEGE' } }));
  });

  it('shows the dean\'s college overview: what waits, the organizations, the week and the money, with no organization setup', async () => {
    renderPage();

    const waiting = (await screen.findByRole('heading', { name: 'Waiting on you' })).closest('section');
    expect(await within(waiting).findByText('2 applications to review')).toBeInTheDocument();
    expect(within(waiting).getByText('Foundation Week')).toBeInTheDocument();
    expect(within(waiting).getByRole('link', { name: 'All approvals' })).toHaveAttribute('href', '/dashboard/department-head/approvals');
    expect(screen.getByRole('link', { name: /Waiting on you\s*5/ })).toHaveAttribute('href', '/dashboard/department-head/approvals');
    expect(await screen.findByRole('link', { name: /Spent of approved budget/ })).toHaveTextContent('₱500.00of ₱2,000.00 approved');
    expect(mocks.getOrganizationApplications).toHaveBeenCalledWith({ status: 'pending_dean', per_page: 100 });
    expect(screen.queryByText(/Getting started|officer positions|Financial status/i)).not.toBeInTheDocument();
  });

  it('says plainly when nothing is waiting', async () => {
    mocks.getOrganizationApplications.mockResolvedValue(waitingApplications(0));
    mocks.getApprovalRequests.mockResolvedValue({ data: { data: [], current_page: 1, last_page: 1, per_page: 5, total: 0 } });
    renderPage();

    expect(await screen.findByText('Nothing is waiting on you')).toBeInTheDocument();
  });

  it('shows a retry for the approvals and applications when they cannot load, with the rest of the page working', async () => {
    mocks.getOrganizationApplications.mockRejectedValueOnce(new Error('offline'));
    renderPage();

    expect(await screen.findByText('Your approvals could not load')).toBeInTheDocument();
    expect(await screen.findByText('PSITS')).toBeInTheDocument();
    const waiting = screen.getByRole('heading', { name: 'Waiting on you' }).closest('section');
    fireEvent.click(within(waiting).getByRole('button', { name: /try again/i }));
    expect(await within(waiting).findByText('2 applications to review')).toBeInTheDocument();
  });

  it('lists the first-run steps in order, each one linking to its page', async () => {
    renderPage();

    const list = await screen.findByRole('region', { name: 'Your first steps' });
    expect(within(list).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringContaining('Add your contact number'),
      expect.stringContaining('Review organization applications'),
    ]);
    expect(within(list).getByRole('link', { name: 'Add contact number' })).toHaveAttribute('href', '/dashboard/profile');
    expect(within(list).getByRole('link', { name: 'See applications' })).toHaveAttribute('href', '/dashboard/organization-applications');
  });

  it('shows no checklist once every step is done', async () => {
    mocks.getBriefing.mockResolvedValue({ data: { setup: { ...checklist, completed: 2, steps: checklist.steps.map((step) => ({ ...step, done: true, href: null })) } } });
    renderPage();

    await screen.findByRole('heading', { name: 'Waiting on you' });
    expect(screen.queryByRole('region', { name: 'Your first steps' })).not.toBeInTheDocument();
  });

  it('keeps the page working and offers a retry when the checklist cannot load', async () => {
    mocks.getBriefing.mockRejectedValue(new Error('offline'));
    renderPage();

    expect(await screen.findByText('Your checklist could not load.')).toBeInTheDocument();
    expect(await screen.findByText('2 applications to review')).toBeInTheDocument();
    mocks.getBriefing.mockResolvedValue({ data: { setup: checklist } });
    fireEvent.click(screen.getByRole('button', { name: /try again|retry/i }));
    expect(await screen.findByRole('region', { name: 'Your first steps' })).toBeInTheDocument();
  });

  it('hides the checklist for good when the person asks', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Hide checklist' }));
    expect(screen.queryByRole('region', { name: 'Your first steps' })).not.toBeInTheDocument();
  });
});
