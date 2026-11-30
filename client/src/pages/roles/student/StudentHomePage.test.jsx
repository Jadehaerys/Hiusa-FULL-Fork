import { StrictMode } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StudentHomePage from './StudentHomePage';
import { getStudentFeed } from '../../../services/studentFeedService';
import { getInvoices } from '../../../services/financeService';
import { getOrders } from '../../../services/orderService';
import { PERIOD_KEY } from '../../../utils/academicPeriodStore';

vi.mock('../../../services/studentFeedService', () => ({ getStudentFeed: vi.fn() }));
vi.mock('../../../services/financeService', () => ({ getInvoices: vi.fn() }));
vi.mock('../../../services/orderService', () => ({ getOrders: vi.fn() }));

const feedWith = (overrides = {}) => ({
  organization: { id: 1, name: 'HIUSA Student Council', acronym: 'HIUSA' },
  items: [],
  sidebar: { active_election: null, upcoming_events: [] },
  pagination: { current_page: 1, has_more: false, next_page: null },
  ...overrides,
});

const announcement = (id, extra = {}) => ({
  key: `announcement-${id}`, type: 'announcement', sort_at: '2026-11-20T08:00:00Z', is_pinned: false,
  data: { id, title: `Announcement ${id}`, body: 'Body', is_important: false, published_at: '2026-11-20T08:00:00Z', ...extra },
});

const event = (id) => ({ id, title: `Event ${id}`, start_time: '2026-12-05T01:00:00Z', end_time: '2026-12-05T09:00:00Z', location: `Hall ${id}`, status: 'approved' });

const invoice = (id, due, paid) => ({ id, status: paid >= due ? 'paid' : 'partially_paid', amount_due: due, amount_paid: paid, remaining_balance: Math.max(due - paid, 0) });

const order = (id, status, extra = {}) => ({ id, status, quantity: 2, total_price: '500.00', claim_token: null, merchandise: { name: `Shirt ${id}` }, ...extra });

const renderHome = () => render(<MemoryRouter><StudentHomePage /></MemoryRouter>);

describe('StudentHomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith());
    vi.mocked(getInvoices).mockResolvedValue({ data: [] });
    vi.mocked(getOrders).mockResolvedValue({ data: { data: [] } });
  });

  it('shows what is owed and what is paid, with the way to pay only while something is owed', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1, 1000, 400), invoice(2, 250, 250)] });
    renderHome();

    await screen.findByText('₱600.00');
    const owed = screen.getByText('Fees owed').parentElement;
    expect(within(owed).getByText('₱600.00')).toBeInTheDocument();
    expect(within(owed).getByText('1 unpaid invoice')).toBeInTheDocument();
    expect(within(owed).getByRole('link', { name: 'Pay fees' })).toHaveAttribute('href', '/dashboard/finance/statement-of-account');
    const paid = screen.getByText('Fees paid').parentElement;
    expect(within(paid).getByText('₱650.00')).toBeInTheDocument();
  });

  it('says nothing is owed and offers no payment link when the account is settled', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1, 300, 300)] });
    renderHome();

    expect(await screen.findByText('Nothing owed')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Pay fees' })).not.toBeInTheDocument();
  });

  it('offers Cast vote only while an election is open and the student has not voted', async () => {
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith({ sidebar: { active_election: { id: 4, title: 'SBO election', has_voted: false, end_time: '2026-12-03T10:00:00Z' }, upcoming_events: [] } }));
    const { unmount } = renderHome();
    expect(await screen.findByRole('link', { name: 'Cast vote' })).toHaveAttribute('href', '/elections/4/vote');
    expect(screen.getByText('SBO election')).toBeInTheDocument();
    unmount();

    vi.mocked(getStudentFeed).mockResolvedValue(feedWith({ sidebar: { active_election: { id: 4, title: 'SBO election', has_voted: true }, upcoming_events: [] } }));
    renderHome();
    expect(await screen.findByText('Vote submitted')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cast vote' })).not.toBeInTheDocument();
  });

  it('says no election is open when the feed has none', async () => {
    renderHome();

    expect(await screen.findByText('No election is open')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cast vote' })).not.toBeInTheDocument();
  });

  it('lists orders with their status and shows the claim token only when the order is ready to claim', async () => {
    vi.mocked(getOrders).mockResolvedValue({ data: { data: [
      order(1, 'claimed', { claim_token: 'USED-1' }),
      order(2, 'pending'),
      order(3, 'paid', { claim_token: 'CLAIM-7Q2' }),
      order(4, 'cancelled'),
    ] } });
    renderHome();

    const orders = (await screen.findByRole('heading', { name: 'Your orders' })).closest('section');
    expect(await within(orders).findByText('Shirt 3')).toBeInTheDocument();
    expect(within(orders).getByText('Ready to claim')).toBeInTheDocument();
    expect(within(orders).getByText(/CLAIM-7Q2/)).toBeInTheDocument();
    expect(within(orders).queryByText(/USED-1/)).not.toBeInTheDocument();
    expect(within(orders).getByText('Pending')).toBeInTheDocument();
    expect(within(orders).getByText('Claimed')).toBeInTheDocument();
    expect(within(orders).queryByText('Shirt 4')).not.toBeInTheDocument();
    const names = within(orders).getAllByText(/^Shirt \d$/).map((node) => node.textContent);
    expect(names.indexOf('Shirt 1')).toBeGreaterThan(names.indexOf('Shirt 2'));
    expect(within(orders).getByRole('link', { name: /All my orders/ })).toHaveAttribute('href', '/dashboard/merchandise/my-orders');
  });

  it('shows the next three events and the latest three announcements, no more', async () => {
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith({
      items: [1, 2, 3, 4, 5].map((id) => announcement(id, id === 2 ? { is_important: true } : {})),
      sidebar: { active_election: null, upcoming_events: [1, 2, 3, 4].map(event) },
    }));
    renderHome();

    const section = (await screen.findByRole('heading', { name: 'From your organization' })).closest('section');
    expect(await within(section).findByText('Event 1')).toBeInTheDocument();
    expect(within(section).getAllByText(/^Event \d$/)).toHaveLength(3);
    expect(within(section).queryByText('Event 4')).not.toBeInTheDocument();
    expect(within(section).getAllByText(/^Announcement \d$/)).toHaveLength(3);
    expect(within(section).queryByText('Announcement 4')).not.toBeInTheDocument();
    expect(within(section).getByText('Important')).toBeInTheDocument();
    expect(within(section).getByRole('link', { name: /Open activity calendar/ })).toHaveAttribute('href', '/dashboard/events/activity-calendar');
    expect(within(section).getByRole('link', { name: /All announcements/ })).toHaveAttribute('href', '/dashboard/announcements/view-announcements');
  });

  it('keeps to one row of metric cards and two lists, with no briefing, tracker or feed widgets', async () => {
    const { container } = renderHome();
    await screen.findByText('No election is open');

    const cards = screen.getByRole('region', { name: 'Your account at a glance' });
    expect(cards.children.length).toBeLessThanOrEqual(4);
    expect(container.querySelectorAll('section')).toHaveLength(3);
    expect(screen.queryByText('Next for you')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Organization feed' })).not.toBeInTheDocument();
  });

  it('shows a loading placeholder in every block before the data arrives', () => {
    const never = new Promise(() => {});
    vi.mocked(getInvoices).mockReturnValue(never);
    vi.mocked(getOrders).mockReturnValue(never);
    vi.mocked(getStudentFeed).mockReturnValue(never);
    renderHome();

    expect(screen.getByText('Loading fees owed')).toBeInTheDocument();
    expect(screen.getByText('Loading fees paid')).toBeInTheDocument();
    expect(screen.getByText('Loading election')).toBeInTheDocument();
    expect(screen.getByText('Loading orders')).toBeInTheDocument();
    expect(screen.getByText('Loading next events')).toBeInTheDocument();
    expect(screen.getByText('Loading latest announcements')).toBeInTheDocument();
  });

  it('says what is empty in each list', async () => {
    renderHome();

    expect(await screen.findByText('You have no merchandise orders yet.')).toBeInTheDocument();
    expect(screen.getByText('No upcoming events yet.')).toBeInTheDocument();
    expect(screen.getByText('No announcements yet.')).toBeInTheDocument();
  });

  it('names the block that failed, leaves the others in place, and retries only that block', async () => {
    vi.mocked(getInvoices).mockRejectedValueOnce({ response: { status: 500 } });
    vi.mocked(getOrders).mockResolvedValue({ data: { data: [order(3, 'paid', { claim_token: 'CLAIM-7Q2' })] } });
    renderHome();

    expect(await screen.findByText('Could not load fees owed')).toBeInTheDocument();
    expect(screen.getByText('Could not load fees paid')).toBeInTheDocument();
    expect(await screen.findByText('Shirt 3')).toBeInTheDocument();
    expect(screen.getByText('No election is open')).toBeInTheDocument();

    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1, 100, 0)] });
    fireEvent.click(screen.getAllByRole('button', { name: 'Try again' })[0]);

    expect(await screen.findByText('₱100.00')).toBeInTheDocument();
    expect(getInvoices).toHaveBeenCalledTimes(2);
    expect(getOrders).toHaveBeenCalledTimes(1);
    expect(getStudentFeed).toHaveBeenCalledTimes(1);
  });

  it('reports a failed feed in the election card and in both organization lists', async () => {
    vi.mocked(getStudentFeed).mockRejectedValueOnce({ response: { status: 500 } });
    renderHome();

    expect(await screen.findByText('Could not load the election')).toBeInTheDocument();
    expect(screen.getByText('Could not load next events')).toBeInTheDocument();
    expect(screen.getByText('Could not load latest announcements')).toBeInTheDocument();
    expect(screen.getByText('Nothing owed')).toBeInTheDocument();
  });

  it('finishes loading every block under the application StrictMode wrapper', async () => {
    render(<StrictMode><MemoryRouter><StudentHomePage /></MemoryRouter></StrictMode>);

    expect(await screen.findByText('No election is open')).toBeInTheDocument();
    expect(await screen.findByText('You have no merchandise orders yet.')).toBeInTheDocument();
    expect(screen.queryAllByRole('status')).toHaveLength(0);
  });

  describe('in a closed semester', () => {
    beforeEach(() => localStorage.setItem(PERIOD_KEY, JSON.stringify({ id: 2, status: 'completed', number: 2, academic_year: { label: '2025-2026' } })));
    afterEach(() => localStorage.removeItem(PERIOD_KEY));

    it('hides the current semester actions and requests nothing', async () => {
      vi.mocked(getStudentFeed).mockResolvedValue(feedWith({ sidebar: { active_election: { id: 4, title: 'SBO election', has_voted: false }, upcoming_events: [] } }));
      renderHome();

      expect(await screen.findByText(/This semester is read only/)).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Cast vote' })).not.toBeInTheDocument();
      expect(screen.queryByText('Fees owed')).not.toBeInTheDocument();
      expect(getInvoices).not.toHaveBeenCalled();
      expect(getOrders).not.toHaveBeenCalled();
      expect(getStudentFeed).not.toHaveBeenCalled();
      expect(screen.getByRole('link', { name: 'Activity calendar' })).toHaveAttribute('href', '/dashboard/events/activity-calendar');
      expect(screen.getByRole('link', { name: 'Election results' })).toHaveAttribute('href', '/dashboard/elections/election-results');
    });
  });
});
