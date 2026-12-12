import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DepartmentHeadHomePage from './DepartmentHeadHomePage';

const mocks = vi.hoisted(() => ({ getApprovalRequests: vi.fn(), getCollegeDashboard: vi.fn(), getOrganizationApplications: vi.fn() }));

vi.mock('../../../services/approvalService', () => ({ getApprovalRequests: mocks.getApprovalRequests }));
vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeDashboard: mocks.getCollegeDashboard }));
vi.mock('../../../services/organizationApplicationService', () => ({ getOrganizationApplications: mocks.getOrganizationApplications }));
vi.mock('../../../components/process', () => ({ ProcessTracker: () => <div data-testid="process-tracker" /> }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const noWaiting = { event: 0, budget: 0, election: 0, announcement: 0, payment: 0, financial_report: 0, organization_application: 0 };

const renderPage = (path = '/') => render(<MemoryRouter initialEntries={[path]}><DepartmentHeadHomePage /></MemoryRouter>);

describe('DepartmentHeadHomePage graphs switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    mocks.getCollegeDashboard.mockResolvedValue({ data: {
      organizations: [{ id: 1, name: 'PSITS', acronym: 'PSITS', lifecycle_status: 'active', is_active: true, report_overdue: false, needs_administrator: false, returned_items: 0, budget_allocated: 1000, budget_spent: 250 }],
      events_this_week: { total: 0, next: [] },
      graphs: { events_by_month: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'].map((period) => ({ period, events: 1 })), waiting_by_kind: noWaiting },
    } });
    mocks.getApprovalRequests.mockResolvedValue({ data: { data: [], current_page: 1, last_page: 1, per_page: 5, total: 0 } });
    mocks.getOrganizationApplications.mockResolvedValue({ data: { data: [], counts: { pending_dean: 0 } } });
  });

  it('opens on the overview and asks for no graphs', async () => {
    renderPage();

    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
    expect(screen.getByTestId('process-tracker')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Your organizations' });
    expect(screen.queryByRole('heading', { name: 'Are my organizations in good standing?' })).not.toBeInTheDocument();
    expect(mocks.getCollegeDashboard).toHaveBeenCalledTimes(1);
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({});
  });

  it('shows the graphs from the address and leaves the overview requests unmade', async () => {
    renderPage('/?view=visualization');

    expect(await screen.findByRole('heading', { name: 'Are my organizations in good standing?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Visualization' })).toBeChecked();
    expect(screen.queryByTestId('process-tracker')).not.toBeInTheDocument();
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({ graphs: 1 });
    expect(mocks.getApprovalRequests).not.toHaveBeenCalled();
    expect(mocks.getOrganizationApplications).not.toHaveBeenCalled();
  });

  it('switches both ways without losing the overview', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Your organizations' });

    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));
    expect(await screen.findByRole('heading', { name: 'Are my organizations in good standing?' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your organizations' })).not.toBeInTheDocument();
    expect(localStorage.getItem('hiusa.dashboardView')).toBe('visualization');

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(await screen.findByRole('heading', { name: 'Your organizations' })).toBeInTheDocument();
    expect(screen.getByTestId('process-tracker')).toBeInTheDocument();
    expect(localStorage.getItem('hiusa.dashboardView')).toBe('overview');
  });
});
