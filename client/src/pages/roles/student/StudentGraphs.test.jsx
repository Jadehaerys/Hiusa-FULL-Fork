import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StudentGraphs from './StudentGraphs';
import { getStudentFeed } from '../../../services/studentFeedService';
import { getInvoices } from '../../../services/financeService';
import { getPersonalAttendance } from '../../../services/eventService';

vi.mock('../../../services/studentFeedService', () => ({ getStudentFeed: vi.fn() }));
vi.mock('../../../services/financeService', () => ({ getInvoices: vi.fn() }));
vi.mock('../../../services/eventService', () => ({ getPersonalAttendance: vi.fn() }));

const FEES_PANEL = 'How much of my fees have I paid?';
const RATE_PANEL = 'How often have I attended events?';
const MONTHS_PANEL = 'Which months did I attend events in the last 6 months?';
const VOTE_PANEL = 'Is there a vote waiting for me?';

const invoice = (due, paid) => ({ amount_due: due, amount_paid: paid, remaining_balance: Math.max(due - paid, 0) });
const month = (period, attended, missed) => ({ period, attended, missed });
const SIX_MONTHS = [month('2026-07', 0, 0), month('2026-08', 0, 0), month('2026-09', 1, 0), month('2026-10', 2, 2), month('2026-11', 3, 1), month('2026-12', 1, 0)];
const attendanceWith = (summary = { attended: 7, missed: 3, rate: 70 }, by_month = SIX_MONTHS) => ({ data: { summary, records: [], pagination: {}, graphs: { by_month } } });
const feedWith = (active_election = null) => ({ items: [], sidebar: { active_election, upcoming_events: [] } });

const renderGraphs = () => render(<MemoryRouter><StudentGraphs /></MemoryRouter>);
const panel = (name) => screen.getByRole('region', { name });
const tile = (label) => screen.getByText(label).closest('a, div');

describe('StudentGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1000, 400), invoice(500, 0)] });
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith());
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith({ id: 9, title: 'SBO election', has_voted: false, end_time: '2026-12-20T10:00:00Z' }));
  });

  it('asks for the graphs, a single attendance row and the first feed page', async () => {
    renderGraphs();

    expect(await screen.findByText('Fees owed')).toBeInTheDocument();
    expect(getPersonalAttendance).toHaveBeenCalledWith({ graphs: 1, per_page: 1 });
    expect(getStudentFeed).toHaveBeenCalledWith(1, 20);
    expect(getInvoices).toHaveBeenCalledTimes(1);
  });

  it('shows a loading state in every panel while the requests are pending', () => {
    const pending = new Promise(() => {});
    vi.mocked(getInvoices).mockReturnValue(pending);
    vi.mocked(getPersonalAttendance).mockReturnValue(pending);
    vi.mocked(getStudentFeed).mockReturnValue(pending);
    renderGraphs();

    [FEES_PANEL, RATE_PANEL, MONTHS_PANEL, VOTE_PANEL].forEach((name) => {
      expect(within(panel(name)).getByRole('status')).toHaveTextContent(`Loading ${name}`);
    });
  });

  it('shows the figures from the three requests', async () => {
    renderGraphs();

    expect(await screen.findByText('₱1,100.00')).toBeInTheDocument();
    expect(screen.getByText('₱400.00')).toBeInTheDocument();
    expect(within(tile('Attendance rate')).getByText('70%')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText(/SBO election\. Voting closes Dec 20/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Fees owed/ })).toHaveAttribute('href', '/dashboard/finance/statement-of-account');

    const fees = panel(FEES_PANEL);
    expect(within(fees).getByRole('meter')).toHaveAttribute('aria-valuenow', '400');
    expect(within(fees).getByText('₱400.00 of ₱1,500.00')).toBeInTheDocument();
    expect(within(fees).getByText('27%')).toBeInTheDocument();
  });

  it('draws the donut with attended and missed segments and the rate in the centre', async () => {
    renderGraphs();
    await screen.findByText('₱1,100.00');

    const rate = panel(RATE_PANEL);
    expect(within(rate).getByRole('img', { name: 'Attended, 7, 70%' })).toBeInTheDocument();
    expect(within(rate).getByRole('img', { name: 'Missed, 3, 30%' })).toBeInTheDocument();
    expect(within(rate).getByText('70%', { selector: 'p' })).toBeInTheDocument();
    expect(within(rate).getByText('Attended', { selector: 'p' })).toBeInTheDocument();
    expect(within(rate).getByText('You attended 7 of 10 recorded events, a rate of 70%, and missed 3.')).toHaveClass('sr-only');
  });

  it('draws one stacked column per month and says the current month is so far', async () => {
    renderGraphs();
    await screen.findByText('₱1,100.00');

    const months = panel(MONTHS_PANEL);
    expect(within(months).getAllByRole('img')).toHaveLength(6);
    expect(within(months).getByRole('img', { name: /Oct.*Attended 2.*Missed 2/ })).toBeInTheDocument();
    expect(within(months).getByText(/Dec is the month so far\./)).toHaveClass('sr-only');
  });

  it('labels the attendance axis with whole numbers only', async () => {
    renderGraphs();
    await screen.findByText('₱1,100.00');

    const months = panel(MONTHS_PANEL);
    expect(within(months).getByText('6')).toBeInTheDocument();
    expect(within(months).queryByText('2.5')).not.toBeInTheDocument();
    expect(within(months).queryByText('0.5')).not.toBeInTheDocument();
  });

  it('compares this month with last month only when both have recorded events', async () => {
    renderGraphs();
    await screen.findByText('₱1,100.00');
    const attendance = tile('Attendance rate');

    expect(within(attendance).getByText('+33%')).toBeInTheDocument();
    expect(within(attendance).getByText('vs last month')).toBeInTheDocument();
  });

  it('shows no change row when the previous month has no recorded events', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith(undefined, [...SIX_MONTHS.slice(0, 4), month('2026-11', 0, 0), month('2026-12', 1, 0)]));
    renderGraphs();
    await screen.findByText('₱1,100.00');
    const attendance = tile('Attendance rate');

    expect(within(attendance).queryByText('vs last month')).not.toBeInTheDocument();
    expect(within(attendance).queryByText('No earlier figure to compare')).not.toBeInTheDocument();
  });

  it('shows the cast vote button for an election the student has not voted in', async () => {
    renderGraphs();
    await screen.findByText('₱1,100.00');

    const vote = panel(VOTE_PANEL);
    expect(within(vote).getByText('SBO election')).toBeInTheDocument();
    expect(within(vote).getByText('Voting closes Dec 20')).toBeInTheDocument();
    expect(within(vote).getByRole('link', { name: 'Cast vote' })).toHaveAttribute('href', '/elections/9/vote');
  });

  it('shows vote submitted as text with no button once the student has voted', async () => {
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith({ id: 9, title: 'SBO election', has_voted: true, end_time: null }));
    renderGraphs();
    await screen.findByText('₱1,100.00');

    const vote = panel(VOTE_PANEL);
    expect(within(vote).getByText('Vote submitted')).toBeInTheDocument();
    expect(within(vote).queryByRole('link', { name: 'Cast vote' })).not.toBeInTheDocument();
    expect(within(vote).queryByText(/Voting closes/)).not.toBeInTheDocument();
  });

  it('gives each empty panel its one line reason', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [] });
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 0, missed: 0, rate: null }, SIX_MONTHS.map((entry) => month(entry.period, 0, 0))));
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith(null));
    renderGraphs();

    expect(await within(panel(FEES_PANEL)).findByText('No fees have been charged to you.')).toBeInTheDocument();
    expect(within(panel(RATE_PANEL)).getByText('No attendance has been recorded for you yet.')).toBeInTheDocument();
    expect(within(panel(MONTHS_PANEL)).getByText('No events with attendance in the last 6 months.')).toBeInTheDocument();
    expect(within(panel(VOTE_PANEL)).getByText('No election is open.')).toBeInTheDocument();
    expect(screen.getByText('No events yet')).toBeInTheDocument();
    expect(screen.getByText('None')).toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
  });

  it('keeps the months panel empty but the rate when only older events were recorded', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 2, missed: 0, rate: 100 }, SIX_MONTHS.map((entry) => month(entry.period, 0, 0))));
    renderGraphs();

    expect(await within(panel(MONTHS_PANEL)).findByText('No events with attendance in the last 6 months.')).toBeInTheDocument();
    expect(within(panel(RATE_PANEL)).getByRole('img', { name: 'Attended, 2, 100%' })).toBeInTheDocument();
  });

  it('paints the fees meter green when nothing is owed, and keeps it off red', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1000, 1000)] });
    renderGraphs();

    const meter = await within(panel(FEES_PANEL)).findByRole('meter');
    expect(within(panel(FEES_PANEL)).getByText('100%')).toBeInTheDocument();
    expect(meter.firstElementChild).toHaveStyle({ backgroundColor: '#16A34A' });
  });

  it('keeps the fees meter neutral while a balance is owed', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1000, 900)] });
    renderGraphs();

    const meter = await within(panel(FEES_PANEL)).findByRole('meter');
    expect(meter.firstElementChild).toHaveStyle({ backgroundColor: '#0B8ED0' });
  });

  it('lets a failing fees request break only the fee blocks, then retries them', async () => {
    vi.mocked(getInvoices).mockRejectedValueOnce(new Error('down')).mockResolvedValue({ data: [invoice(1000, 400)] });
    renderGraphs();

    expect(await within(panel(FEES_PANEL)).findByText(`${FEES_PANEL} could not load`)).toBeInTheDocument();
    expect(within(panel(RATE_PANEL)).getByRole('img', { name: 'Attended, 7, 70%' })).toBeInTheDocument();
    expect(within(panel(MONTHS_PANEL)).getAllByRole('img')).toHaveLength(6);
    expect(within(panel(VOTE_PANEL)).getByRole('link', { name: 'Cast vote' })).toBeInTheDocument();
    expect(within(tile('Attendance rate')).getByText('70%')).toBeInTheDocument();

    fireEvent.click(within(panel(FEES_PANEL)).getByRole('button', { name: /try again|retry/i }));

    expect(await within(panel(FEES_PANEL)).findByRole('meter')).toHaveAttribute('aria-valuenow', '400');
    expect(getInvoices).toHaveBeenCalledTimes(2);
    expect(getPersonalAttendance).toHaveBeenCalledTimes(1);
  });

  it('lets a failing attendance request break only the attendance blocks, then retries them', async () => {
    vi.mocked(getPersonalAttendance).mockRejectedValueOnce(new Error('down')).mockResolvedValue(attendanceWith());
    renderGraphs();

    expect(await within(panel(RATE_PANEL)).findByText(`${RATE_PANEL} could not load`)).toBeInTheDocument();
    expect(within(panel(MONTHS_PANEL)).getByText(`${MONTHS_PANEL} could not load`)).toBeInTheDocument();
    expect(within(panel(FEES_PANEL)).getByRole('meter')).toBeInTheDocument();
    expect(within(panel(VOTE_PANEL)).getByRole('link', { name: 'Cast vote' })).toBeInTheDocument();

    fireEvent.click(within(panel(RATE_PANEL)).getByRole('button', { name: /try again|retry/i }));

    expect(await within(panel(RATE_PANEL)).findByRole('img', { name: 'Attended, 7, 70%' })).toBeInTheDocument();
    expect(within(panel(MONTHS_PANEL)).getAllByRole('img')).toHaveLength(6);
    expect(getStudentFeed).toHaveBeenCalledTimes(1);
  });

  it('lets a failing feed request break only the vote blocks, then retries them', async () => {
    vi.mocked(getStudentFeed).mockRejectedValueOnce(new Error('down')).mockResolvedValue(feedWith({ id: 9, title: 'SBO election', has_voted: true }));
    renderGraphs();

    expect(await within(panel(VOTE_PANEL)).findByText(`${VOTE_PANEL} could not load`)).toBeInTheDocument();
    expect(within(panel(FEES_PANEL)).getByRole('meter')).toBeInTheDocument();
    expect(within(panel(RATE_PANEL)).getByRole('img', { name: 'Attended, 7, 70%' })).toBeInTheDocument();

    fireEvent.click(within(panel(VOTE_PANEL)).getByRole('button', { name: /try again|retry/i }));

    expect(await within(panel(VOTE_PANEL)).findByText('Vote submitted')).toBeInTheDocument();
  });
});
