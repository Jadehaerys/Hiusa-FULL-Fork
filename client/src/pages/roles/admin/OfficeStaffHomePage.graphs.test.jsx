import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import OfficeStaffHomePage from './OfficeStaffHomePage';

const mocks = vi.hoisted(() => ({ getOrganizationApplications: vi.fn(), getBriefing: vi.fn(), getApprovalRequests: vi.fn(), getCollegeDashboard: vi.fn() }));
vi.mock('../../../services/organizationApplicationService', () => ({ getOrganizationApplications: mocks.getOrganizationApplications }));
vi.mock('../../../services/approvalService', () => ({ getApprovalRequests: mocks.getApprovalRequests }));
vi.mock('../../../services/dashboardService', () => ({ getBriefing: mocks.getBriefing }));
vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeDashboard: mocks.getCollegeDashboard }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const noWaiting = { event: 0, budget: 0, election: 0, announcement: 0, payment: 0, financial_report: 0, organization_application: 0 };

const renderPage = (path = '/') => render(<MemoryRouter initialEntries={[path]}><OfficeStaffHomePage /></MemoryRouter>);

describe('OfficeStaffHomePage graphs switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    mocks.getBriefing.mockResolvedValue({ data: { setup: { completed: 0, total: 1, steps: [{ key: 'contact', label: 'Add your contact number', detail: 'The dean can reach you.', done: false, href: '/dashboard/profile' }] } } });
    mocks.getApprovalRequests.mockResolvedValue({ data: { data: [], current_page: 1, last_page: 1, per_page: 5, total: 0 } });
    mocks.getOrganizationApplications.mockResolvedValue({ data: { data: [], counts: { pending_dean: 0 } } });
    mocks.getCollegeDashboard.mockResolvedValue({ data: {
      organizations: [{ id: 4, name: 'PSITS', acronym: 'PSITS', lifecycle_status: 'active', is_active: true, report_overdue: false, needs_administrator: false, returned_items: 0, budget_allocated: 2000, budget_spent: 500 }],
      events_this_week: { total: 0, next: [] },
      graphs: { events_by_month: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'].map((period) => ({ period, events: 1 })), waiting_by_kind: noWaiting },
    } });
    localStorage.setItem('user', JSON.stringify({ role: 'ADMIN', organization: { id: 9, name: 'Rehearsal College', college: 'Rehearsal College', college_id: 5, organization_type: 'COLLEGE' } }));
  });

  it('opens on the overview with its checklist and asks for no graphs', async () => {
    renderPage();

    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
    expect(await screen.findByText('Your first steps')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Your organizations' });
    expect(mocks.getBriefing).toHaveBeenCalledTimes(1);
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({});
    expect(screen.queryByRole('heading', { name: 'Are my organizations in good standing?' })).not.toBeInTheDocument();
  });

  it('shows the dean\'s graphs from the address without the checklist or overview requests', async () => {
    renderPage('/?view=visualization');

    expect(await screen.findByRole('heading', { name: 'Are my organizations in good standing?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Visualization' })).toBeChecked();
    expect(mocks.getCollegeDashboard).toHaveBeenCalledWith({ graphs: 1 });
    expect(mocks.getBriefing).not.toHaveBeenCalled();
    expect(mocks.getApprovalRequests).not.toHaveBeenCalled();
    expect(mocks.getOrganizationApplications).not.toHaveBeenCalled();
    expect(screen.queryByText('Your first steps')).not.toBeInTheDocument();
  });

  it('switches to the graphs and back to the overview', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Your organizations' });

    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));
    expect(await screen.findByRole('heading', { name: 'Are my organizations in good standing?' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your organizations' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(await screen.findByRole('heading', { name: 'Your organizations' })).toBeInTheDocument();
    expect(await screen.findByText('Your first steps')).toBeInTheDocument();
  });
});
