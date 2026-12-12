import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './DashboardPage';

const mocks = vi.hoisted(() => ({ getOfficerDashboard: vi.fn(), getForecastAccuracy: vi.fn() }));
vi.mock('../../../services/adminDashboardService', () => ({ getOfficerDashboard: mocks.getOfficerDashboard }));
vi.mock('../../../services/financeService', () => ({ getForecastAccuracy: mocks.getForecastAccuracy }));

const periods = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
const payload = {
  tasks: { open: 6, overdue: 1, due_soon: [] },
  events: { total: 1, items: [] },
  finance: null,
  graphs: {
    tasks: { by_status: { pending: 2, in_progress: 1, completed: 5, overdue: 1 }, completed_by_month: periods.map((period) => ({ period, completed: 1 })) },
    events: { by_month: periods.map((period) => ({ period, events: 1 })) },
    finance: null,
  },
};

function Where() {
  const location = useLocation();
  return <p data-testid="where">{location.search}</p>;
}

const renderPage = (entry = '/') => render(<MemoryRouter initialEntries={[entry]}><DashboardPage /><Where /></MemoryRouter>);
const graphCalls = () => mocks.getOfficerDashboard.mock.calls.filter(([params]) => params?.graphs);

describe('Officer DashboardPage view switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mocks.getOfficerDashboard.mockResolvedValue({ data: payload });
    mocks.getForecastAccuracy.mockResolvedValue({ data: { data: [] } });
  });

  it('opens on the overview and asks for no graphs', async () => {
    renderPage();

    expect(screen.getByRole('radio', { name: 'Overview' })).toHaveAttribute('aria-checked', 'true');
    expect(await screen.findByText('Your tasks')).toBeInTheDocument();
    expect(graphCalls()).toHaveLength(0);
  });

  it('shows the graphs for ?view=visualization without storing the choice', async () => {
    renderPage('/?view=visualization');

    expect(await screen.findByRole('region', { name: 'What is the state of my tasks?' })).toBeInTheDocument();
    expect(screen.queryByText('Your tasks')).not.toBeInTheDocument();
    expect(graphCalls()).toEqual([[{ graphs: 1 }]]);
    expect(window.localStorage.getItem('hiusa.dashboardView')).toBeNull();
  });

  it('switches to the graphs and back to the unchanged overview', async () => {
    renderPage();
    await screen.findByText('Your tasks');

    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));

    expect(await screen.findByRole('region', { name: 'What is the state of my tasks?' })).toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('view=visualization');
    expect(window.localStorage.getItem('hiusa.dashboardView')).toBe('visualization');

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));

    expect(await screen.findByText('Your tasks')).toBeInTheDocument();
    expect(screen.getByText('Upcoming events', { selector: 'p' }).closest('a')).toHaveAttribute('href', '/dashboard/events/activity-calendar');
  });
});
