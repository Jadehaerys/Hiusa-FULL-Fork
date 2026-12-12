import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StudentHomePage from './StudentHomePage';
import { getStudentFeed } from '../../../services/studentFeedService';
import { getInvoices } from '../../../services/financeService';
import { getOrders } from '../../../services/orderService';
import { getPersonalAttendance } from '../../../services/eventService';
import { PERIOD_KEY } from '../../../utils/academicPeriodStore';
import { DASHBOARD_VIEW_STORAGE_KEY } from '../../../components/dashboard/useDashboardView';

vi.mock('../../../services/studentFeedService', () => ({ getStudentFeed: vi.fn() }));
vi.mock('../../../services/financeService', () => ({ getInvoices: vi.fn() }));
vi.mock('../../../services/orderService', () => ({ getOrders: vi.fn() }));
vi.mock('../../../services/eventService', () => ({ getPersonalAttendance: vi.fn() }));

const feed = { organization: { id: 1 }, items: [], sidebar: { active_election: null, upcoming_events: [] }, pagination: {} };

function Where() {
  const { search } = useLocation();
  return <p data-testid="where">{search}</p>;
}

const renderHome = (url = '/dashboard') => render(<MemoryRouter initialEntries={[url]}><StudentHomePage /><Where /></MemoryRouter>);

describe('StudentHomePage view switch', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.mocked(getStudentFeed).mockResolvedValue(feed);
    vi.mocked(getInvoices).mockResolvedValue({ data: [] });
    vi.mocked(getOrders).mockResolvedValue({ data: { data: [] } });
    vi.mocked(getPersonalAttendance).mockResolvedValue({ data: { summary: { attended: 0, missed: 0, rate: null }, graphs: { by_month: [] } } });
  });

  afterEach(() => localStorage.clear());

  it('opens on the overview with the switch and asks for no attendance', async () => {
    renderHome();

    expect(await screen.findByRole('region', { name: 'Your account at a glance' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Visualization' })).not.toBeChecked();
    expect(screen.getByText('Your orders')).toBeInTheDocument();
    expect(getPersonalAttendance).not.toHaveBeenCalled();
  });

  it('opens on the graphs from the address and leaves the overview unmounted', async () => {
    renderHome('/dashboard?view=visualization');

    expect(await screen.findByRole('region', { name: 'Which months did I attend events?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Visualization' })).toBeChecked();
    expect(screen.queryByText('Your orders')).not.toBeInTheDocument();
    expect(getPersonalAttendance).toHaveBeenCalledWith({ graphs: 1, per_page: 1 });
    expect(getOrders).not.toHaveBeenCalled();
    expect(localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBeNull();
  });

  it('switches to the graphs and back, keeping the choice in the address and the browser', async () => {
    renderHome();
    await screen.findByText('Your orders');

    fireEvent.click(screen.getByRole('radio', { name: 'Visualization' }));

    expect(await screen.findByRole('region', { name: 'Which months did I attend events?' })).toBeInTheDocument();
    expect(screen.queryByText('Your orders')).not.toBeInTheDocument();
    expect(screen.getByTestId('where')).toHaveTextContent('?view=visualization');
    expect(localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBe('visualization');

    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));

    expect(await screen.findByText('Your orders')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Which months did I attend events?' })).not.toBeInTheDocument();
    expect(localStorage.getItem(DASHBOARD_VIEW_STORAGE_KEY)).toBe('overview');
  });

  it('remembers the last choice on the next visit', async () => {
    localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, 'visualization');
    renderHome();

    expect(await screen.findByRole('region', { name: 'Which months did I attend events?' })).toBeInTheDocument();
  });

  describe('in a closed semester', () => {
    beforeEach(() => {
      localStorage.setItem(PERIOD_KEY, JSON.stringify({ id: 2, status: 'completed', number: 2, academic_year: { label: '2025-2026' } }));
      localStorage.setItem(DASHBOARD_VIEW_STORAGE_KEY, 'visualization');
    });
    afterEach(() => localStorage.removeItem(PERIOD_KEY));

    it('shows the read only notice with no switch and makes no graphs request', async () => {
      renderHome('/dashboard?view=visualization');

      expect(await screen.findByText(/This semester is read only/)).toBeInTheDocument();
      expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Which months did I attend events?' })).not.toBeInTheDocument();
      expect(getPersonalAttendance).not.toHaveBeenCalled();
      expect(getInvoices).not.toHaveBeenCalled();
      expect(getStudentFeed).not.toHaveBeenCalled();
    });
  });
});
