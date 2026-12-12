import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SuperAdminHomePage from './SuperAdminHomePage';

const mocks = vi.hoisted(() => ({
  getBriefing: vi.fn(),
  getElections: vi.fn(),
  getSystemAgency: vi.fn(),
  getActiveAcademicPeriod: vi.fn(),
  getSystemOverview: vi.fn(),
}));

vi.mock('../../../services/dashboardService', () => ({ getBriefing: mocks.getBriefing }));
vi.mock('../../../services/electionService', () => ({ getElections: mocks.getElections }));
vi.mock('../../../services/systemAdministrationService', () => ({
  getSystemAgency: mocks.getSystemAgency,
  getActiveAcademicPeriod: mocks.getActiveAcademicPeriod,
  getSystemOverview: mocks.getSystemOverview,
}));
vi.mock('../../../components/process', () => ({ ProcessTracker: () => <div data-testid="process-tracker" /> }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const graphs = {
  organizations_by_status: { pending: 1, returned: 0, active: 4, archived: 0 },
  colleges_total: 2,
  applications_by_month: ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'].map((period) => ({ period, in_review: 0, approved: 1, not_approved: 0 })),
  colleges: [{ id: 1, name: 'College of Computer Studies', code: 'CCS', active: 4 }],
  approvals_by_status: { pending: 0, approved: 1, rejected: 0 },
  waiting: 1,
};

const renderPage = (path = '/') => render(<MemoryRouter initialEntries={[path]}><SuperAdminHomePage /></MemoryRouter>);
const switchGroup = () => screen.getByRole('radiogroup', { name: 'Dashboard view' });
const graphsLoaded = () => waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());

describe('SuperAdminHomePage view switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mocks.getBriefing.mockResolvedValue({ data: { user: { role: 'SUPER_ADMIN' }, summary: {}, attention: [], pillars: {} } });
    mocks.getSystemAgency.mockResolvedValue({ totals: { colleges: 2, organizations: 5, by_lifecycle_status: { pending: 1, returned: 0, active: 4, archived: 0 } } });
    mocks.getActiveAcademicPeriod.mockResolvedValue({ id: 1, number: 1, academic_year: { label: '2026-2027' } });
    mocks.getElections.mockResolvedValue([]);
    mocks.getSystemOverview.mockResolvedValue({ graphs });
  });

  it('opens on the overview and asks for no graphs', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Needs your action' })).toBeInTheDocument();
    expect(screen.getByTestId('process-tracker')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
    expect(mocks.getSystemOverview).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', { name: 'Key figures' })).not.toBeInTheDocument();
  });

  it('opens on the graphs from the address and leaves the overview requests alone', async () => {
    renderPage('/?view=visualization');

    await graphsLoaded();
    expect(screen.getByRole('region', { name: 'How many organizations are in each state?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Visualization' })).toBeChecked();
    expect(mocks.getSystemOverview).toHaveBeenCalledWith({ graphs: 1 });
    expect(mocks.getBriefing).not.toHaveBeenCalled();
    expect(mocks.getSystemAgency).not.toHaveBeenCalled();
    expect(screen.queryByTestId('process-tracker')).not.toBeInTheDocument();
  });

  it('switches to the graphs and back without losing the overview', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Needs your action' });

    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));
    await graphsLoaded();
    expect(screen.getByRole('region', { name: 'Key figures' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Needs your action' })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('hiusa.dashboardView')).toBe('visualization');

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(await screen.findByRole('heading', { name: 'Needs your action' })).toBeInTheDocument();
    expect(screen.getByTestId('process-tracker')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Key figures' })).not.toBeInTheDocument();
    await waitFor(() => expect(switchGroup()).toBeInTheDocument());
  });

  it('remembers the last choice when the address names none', async () => {
    window.localStorage.setItem('hiusa.dashboardView', 'visualization');
    renderPage();

    await graphsLoaded();
    expect(screen.getByRole('region', { name: 'Key figures' })).toBeInTheDocument();
    expect(mocks.getBriefing).not.toHaveBeenCalled();
  });
});
