import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminHomePage from './AdminHomePage';
import { setTrackerShown } from '../../../components/process/trackerPresence';

const mocks = vi.hoisted(() => ({ getAdminDashboard: vi.fn(), getSubmittedApprovals: vi.fn(), getProcessStatus: vi.fn(), getBriefing: vi.fn() }));
vi.mock('../../../services/adminDashboardService', () => ({ getAdminDashboard: mocks.getAdminDashboard }));
vi.mock('../../../services/approvalService', () => ({ getSubmittedApprovals: mocks.getSubmittedApprovals }));
vi.mock('../../../services/dashboardService', () => ({ getBriefing: mocks.getBriefing }));
vi.mock('../../../services/processService', () => ({ getProcessStatus: mocks.getProcessStatus }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const process = {
  title: 'Setting up your organization',
  complete: false,
  steps: [
    { key: 'organization-approved', label: 'Organization approved', state: 'done' },
    { key: 'officers-access', label: 'Officers given access', state: 'done', count: 2 },
    { key: 'semester-requirements', label: 'Semester requirements submitted', state: 'current', count: 1, total: 3, action: { label: 'Submit requirements', path: '/dashboard/compliance' } },
    { key: 'next-election', label: 'Election of next officers', state: 'todo' },
  ],
};

describe('AdminHomePage setup progress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setTrackerShown(false);
    localStorage.clear();
    mocks.getAdminDashboard.mockResolvedValue({ data: { balance: 0, budget: { allocated: 0, spent: 0, remaining: 0 }, forecast: null, payments_to_verify: 0, tasks: { open: 0, overdue: 0 }, events: { total: 0, items: [] } } });
    mocks.getSubmittedApprovals.mockResolvedValue({ data: { data: [], total: 0 } });
    mocks.getProcessStatus.mockResolvedValue({ data: process });
  });

  it('shows the one setup tracker above the numbers, with no second first-run checklist and no briefing request', async () => {
    render(<MemoryRouter><AdminHomePage /></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Setting up your organization' })).toBeInTheDocument();
    expect(await screen.findByText('Nothing is waiting on a reviewer')).toBeInTheDocument();
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Submit requirements' })).toHaveAttribute('href', '/dashboard/compliance');
    expect(screen.queryByRole('heading', { name: 'Getting started' })).not.toBeInTheDocument();
    expect(mocks.getBriefing).not.toHaveBeenCalled();
  });
});
