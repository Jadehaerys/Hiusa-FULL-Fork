import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminHomePage from './AdminHomePage';

const mocks = vi.hoisted(() => ({ getAdminDashboard: vi.fn(), getSubmittedApprovals: vi.fn(), getForecastAccuracy: vi.fn() }));
vi.mock('../../../components/process', () => ({ ProcessTracker: () => <div data-testid="process-tracker" /> }));
vi.mock('../../../services/adminDashboardService', () => ({ getAdminDashboard: mocks.getAdminDashboard }));
vi.mock('../../../services/approvalService', () => ({ getSubmittedApprovals: mocks.getSubmittedApprovals }));
vi.mock('../../../services/financeService', () => ({ getForecastAccuracy: mocks.getForecastAccuracy }));

const periods = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
const payload = {
  balance: 12500.5,
  budget: { allocated: 10000, spent: 2500, remaining: 7500 },
  forecast: null,
  payments_to_verify: 4,
  tasks: { open: 7, overdue: 2 },
  events: { total: 0, items: [] },
  graphs: { finance: { by_month: periods.map((period) => ({ period, income: 100, expense: 50 })), income_by_category: [{ category: 'dues', total: 600 }], budgets: [] } },
};

function Where() {
  const location = useLocation();
  return <p data-testid="where">{location.search}</p>;
}

const renderPage = (entry = '/') => render(<MemoryRouter initialEntries={[entry]}><AdminHomePage /><Where /></MemoryRouter>);
const graphCalls = () => mocks.getAdminDashboard.mock.calls.filter(([params]) => params?.graphs);

describe('AdminHomePage view switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mocks.getAdminDashboard.mockResolvedValue({ data: payload });
    mocks.getSubmittedApprovals.mockResolvedValue({ data: { data: [], total: 0 } });
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
  });

  it('opens on the overview, with the tracker and no graphs request', async () => {
    renderPage();

    expect(screen.getByRole('radio', { name: 'Overview' })).toHaveAttribute('aria-checked', 'true');
    expect(await screen.findByText('Payments to verify')).toBeInTheDocument();
    expect(screen.getByTestId('process-tracker')).toBeInTheDocument();
    expect(graphCalls()).toHaveLength(0);
    expect(mocks.getForecastAccuracy).not.toHaveBeenCalled();
  });

  it('shows the graphs for ?view=visualization and leaves the overview requests alone', async () => {
    renderPage('/?view=visualization');

    expect(await screen.findByRole('region', { name: 'Where does the money come from?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.queryByTestId('process-tracker')).not.toBeInTheDocument();
    expect(mocks.getSubmittedApprovals).not.toHaveBeenCalled();
    expect(graphCalls()).toEqual([[{ graphs: 1 }]]);
    expect(window.localStorage.getItem('hiusa.dashboardView')).toBeNull();
  });

  it('still opens the visualization for a shared ?view=graphs link', async () => {
    renderPage('/?view=graphs');

    expect(await screen.findByRole('region', { name: 'Where does the money come from?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Visualization' })).toHaveAttribute('aria-checked', 'true');
    expect(window.localStorage.getItem('hiusa.dashboardView')).toBeNull();
  });

  it('puts the switch in the page header beside the title', async () => {
    renderPage();
    await screen.findByText('Payments to verify');

    const heading = screen.getByRole('heading', { level: 1, name: 'Dashboard' });
    const header = heading.closest('div.flex-wrap');
    expect(header).toContainElement(screen.getByRole('radiogroup', { name: 'Dashboard view' }));
  });

  it('switches to the graphs and back, keeping the overview content as it was', async () => {
    renderPage();
    await screen.findByText('Payments to verify');

    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));

    expect(await screen.findByRole('region', { name: 'Where does the money come from?' })).toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('view=visualization');
    expect(window.localStorage.getItem('hiusa.dashboardView')).toBe('visualization');
    expect(screen.queryByText('Payments to verify')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));

    expect(await screen.findByText('Payments to verify')).toBeInTheDocument();
    expect(screen.getByTestId('process-tracker')).toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('view=overview');
  });

  it('remembers the last choice on a visit with no view in the address', async () => {
    window.localStorage.setItem('hiusa.dashboardView', 'visualization');
    renderPage();

    expect(await screen.findByRole('region', { name: 'Where does the money come from?' })).toBeInTheDocument();
  });
});
