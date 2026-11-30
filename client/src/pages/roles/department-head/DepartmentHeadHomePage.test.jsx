import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DepartmentHeadHomePage from './DepartmentHeadHomePage';

const mocks = vi.hoisted(() => ({ getApprovalRequests: vi.fn(), getCollegeDashboard: vi.fn(), getOrganizationApplications: vi.fn() }));

vi.mock('../../../services/approvalService', () => ({ getApprovalRequests: mocks.getApprovalRequests }));
vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeDashboard: mocks.getCollegeDashboard }));
vi.mock('../../../services/organizationApplicationService', () => ({ getOrganizationApplications: mocks.getOrganizationApplications }));
vi.mock('../../../components/process', () => ({ ProcessTracker: () => <div data-testid="process-tracker" /> }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const renderPage = () => render(<MemoryRouter><DepartmentHeadHomePage /></MemoryRouter>);

describe('DepartmentHeadHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCollegeDashboard.mockResolvedValue({ data: { organizations: [{ id: 1, name: 'PSITS', acronym: 'PSITS', lifecycle_status: 'active', is_active: true, report_overdue: true, needs_administrator: false, returned_items: 0, budget_allocated: 1000, budget_spent: 250 }], events_this_week: { total: 0, next: [] } } });
    mocks.getApprovalRequests.mockResolvedValue({ data: { data: [], current_page: 1, last_page: 1, per_page: 5, total: 0 } });
    mocks.getOrganizationApplications.mockResolvedValue({ data: { data: [], counts: { pending_dean: 0 } } });
  });

  it('opens with the process tracker, then the college overview and its two lists', async () => {
    renderPage();

    await screen.findByRole('heading', { name: 'Your organizations' });
    const tracker = screen.getByTestId('process-tracker');
    expect(tracker.parentElement.firstElementChild).toBe(tracker);
    expect(tracker.nextElementSibling).toBe(screen.getByRole('region', { name: 'College overview' }));
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Waiting on you', 'Your organizations']);
  });

  it('shows what needs the dean and drops the announcements, elections and briefing widgets', async () => {
    renderPage();

    const organizations = (await screen.findByRole('heading', { name: 'Your organizations' })).closest('section');
    expect(await within(organizations).findByText('Report overdue')).toBeInTheDocument();
    expect(await screen.findByText('Nothing is waiting on you')).toBeInTheDocument();
    expect(screen.queryByText(/Announcements|Active election|Needs attention/)).not.toBeInTheDocument();
  });
});
