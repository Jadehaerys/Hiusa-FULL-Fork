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
const MONTHS_PANEL = 'Which months did I attend events?';
const VOTE_PANEL = 'Is there a vote waiting for me?';

const invoice = (due, paid) => ({ amount_due: due, amount_paid: paid, remaining_balance: Math.max(due - paid, 0) });
const month = (period, attended, missed) => ({ period, attended, missed });
const SIX_MONTHS = [month('2026-07', 0, 0), month('2026-08', 0, 0), month('2026-09', 1, 0), month('2026-10', 2, 2), month('2026-11', 3, 1), month('2026-12', 1, 0)];
const attendanceWith = (summary = { attended: 7, missed: 3, rate: 70 }, by_month = SIX_MONTHS) => ({ data: { summary, records: [], pagination: {}, graphs: { by_month } } });
const feedWith = (active_election = null) => ({ items: [], sidebar: { active_election, upcoming_events: [] } });
const OPEN_ELECTION = { id: 9, title: 'SBO election', has_voted: false, end_time: '2026-12-20T10:00:00Z' };

const renderGraphs = () => render(<MemoryRouter><StudentGraphs /></MemoryRouter>);
const panel = (name) => screen.getByRole('region', { name });
const tile = (label) => screen.getByText(label).closest('a, div');
const figures = () => screen.getByRole('region', { name: 'Your figures at a glance' });
const loaded = () => screen.findByText('Open');

describe('StudentGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1000, 400), invoice(500, 0)] });
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith());
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith(OPEN_ELECTION));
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

    [FEES_PANEL, MONTHS_PANEL, VOTE_PANEL].forEach((name) => {
      expect(within(panel(name)).getByRole('status')).toHaveTextContent(`Loading ${name}`);
    });
  });

  it('shows three figures, with the fees paid folded into the fees owed tile', async () => {
    renderGraphs();
    await loaded();

    expect(figures().children).toHaveLength(3);
    expect(figures()).toHaveClass('lg:grid-cols-3');
    expect(within(figures()).queryByText('Fees paid')).not.toBeInTheDocument();
    expect(tile('Fees owed')).toHaveTextContent('₱1,100.00₱400.00 paid of ₱1,500.00 charged');
    expect(within(tile('Attendance rate')).getByText('70%')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText(/SBO election\. Voting closes Dec 20/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Fees owed/ })).toHaveAttribute('href', '/dashboard/finance/statement-of-account');

    const fees = panel(FEES_PANEL);
    expect(within(fees).getByRole('meter')).toHaveAttribute('aria-valuenow', '400');
    expect(within(fees).getByText('₱400.00 of ₱1,500.00')).toBeInTheDocument();
    expect(within(fees).getByText('27%')).toBeInTheDocument();
  });

  it('draws no attendance donut, only the months chart that carries the detail', async () => {
    const { container } = renderGraphs();
    await loaded();

    expect(screen.queryByRole('region', { name: 'How often have I attended events?' })).not.toBeInTheDocument();
    expect(container.querySelector('circle')).toBeNull();
    expect(within(panel(MONTHS_PANEL)).getByText('You attended 7 of 10 recorded events, a rate of 70%, and missed 3.', { exact: false })).toHaveClass('sr-only');
  });

  it('gives every figure a line under it, also with no fees, no attendance and no election', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [] });
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 0, missed: 0, rate: null }, SIX_MONTHS.map((entry) => month(entry.period, 0, 0))));
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith(null));
    renderGraphs();
    await screen.findByText('None');

    expect(tile('Fees owed')).toHaveTextContent('No fees charged');
    expect(tile('Attendance rate')).toHaveTextContent('No attendance recorded yet');
    ['Fees owed', 'Attendance rate', 'Election'].forEach((label) => {
      expect(screen.getByText(label).parentElement.lastElementChild.textContent.trim()).not.toBe('');
      expect(screen.getByText(label).parentElement.children.length).toBeGreaterThan(2);
    });
  });

  it('says what the rate is made of when there is no earlier month to compare', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith(undefined, [...SIX_MONTHS.slice(0, 4), month('2026-11', 0, 0), month('2026-12', 1, 0)]));
    renderGraphs();
    await loaded();

    expect(tile('Attendance rate')).toHaveTextContent('70%7 of 10 recorded events');
  });

  it('draws one grouped column pair per month with the count above each bar, and says the month is so far', async () => {
    renderGraphs();
    await loaded();

    const months = panel(MONTHS_PANEL);
    expect(within(months).getAllByRole('img')).toHaveLength(6);
    expect(within(months).getByRole('img', { name: /Oct.*Attended 2.*Missed 2/ })).toBeInTheDocument();
    expect(within(months).getByText(/Dec is the month so far\./)).toHaveClass('sr-only');
    expect(within(months).getByText('Last 6 months. The latest month is so far.')).toBeInTheDocument();
    expect(months.querySelectorAll('span.text-\\[11px\\]')).toHaveLength(12);
    expect(months.querySelector('.flex-col-reverse')).toBeNull();
  });

  it('keeps the six months out of every title', async () => {
    renderGraphs();
    await loaded();

    screen.getAllByRole('heading', { level: 2 }).forEach((heading) => expect(heading.textContent).not.toMatch(/last 6 months/i));
  });

  it('leaves a series with nothing in it out of the legend', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 4, missed: 0, rate: 100 }, SIX_MONTHS.map((entry) => month(entry.period, entry.attended, 0))));
    renderGraphs();
    await loaded();

    const legend = within(within(panel(MONTHS_PANEL)).getByRole('list'));
    expect(legend.getByText('Attended')).toBeInTheDocument();
    expect(legend.queryByText('Missed')).not.toBeInTheDocument();
  });

  it('labels the attendance axis with whole numbers only', async () => {
    renderGraphs();
    await loaded();

    const months = panel(MONTHS_PANEL);
    expect(within(months).getByText('6')).toBeInTheDocument();
    expect(within(months).queryByText('2.5')).not.toBeInTheDocument();
    expect(within(months).queryByText('0.5')).not.toBeInTheDocument();
  });

  it('moves the rate by points when both months have recorded events', async () => {
    renderGraphs();
    await loaded();
    const attendance = tile('Attendance rate');

    expect(within(attendance).getByText('+25 pts')).toBeInTheDocument();
    expect(within(attendance).getByText('vs last month')).toBeInTheDocument();
  });

  it('reads an 80% to 60% fall as -20 pts, not a percent of a percent', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 7, missed: 3, rate: 70 }, [...SIX_MONTHS.slice(0, 4), month('2026-11', 4, 1), month('2026-12', 3, 2)]));
    renderGraphs();
    await loaded();
    const attendance = tile('Attendance rate');

    expect(within(attendance).getByText('-20 pts')).toBeInTheDocument();
    expect(within(attendance).queryByText('-25%')).not.toBeInTheDocument();
  });

  it('shows no change row when the previous month has no recorded events', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith(undefined, [...SIX_MONTHS.slice(0, 4), month('2026-11', 0, 0), month('2026-12', 1, 0)]));
    renderGraphs();
    await loaded();
    const attendance = tile('Attendance rate');

    expect(within(attendance).queryByText('vs last month')).not.toBeInTheDocument();
    expect(within(attendance).queryByText('No earlier figure to compare')).not.toBeInTheDocument();
  });

  it('puts the vote first and sends the Election tile to the ballot when a vote is open and not cast', async () => {
    renderGraphs();
    await loaded();

    const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(headings).toEqual([VOTE_PANEL, FEES_PANEL, MONTHS_PANEL]);
    expect(screen.getByText('Election').closest('a')).toHaveAttribute('href', '/elections/9/vote');
    const vote = panel(VOTE_PANEL);
    expect(within(vote).getByText('SBO election')).toBeInTheDocument();
    expect(within(vote).getByText('Voting closes Dec 20')).toBeInTheDocument();
    expect(within(vote).getByRole('link', { name: 'Cast vote' })).toHaveAttribute('href', '/elections/9/vote');
  });

  it('keeps the vote after the fees and the Election tile unlinked once the student has voted', async () => {
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith({ id: 9, title: 'SBO election', has_voted: true, end_time: null }));
    renderGraphs();
    await loaded();

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([FEES_PANEL, VOTE_PANEL, MONTHS_PANEL]);
    expect(screen.getByText('Election').closest('a')).toBeNull();
    const vote = panel(VOTE_PANEL);
    expect(within(vote).getByText('Vote submitted')).toBeInTheDocument();
    expect(within(vote).queryByRole('link', { name: 'Cast vote' })).not.toBeInTheDocument();
    expect(within(vote).queryByText(/Voting closes/)).not.toBeInTheDocument();
  });

  it('keeps the vote after the fees and links nothing when no election is open', async () => {
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith(null));
    renderGraphs();
    await screen.findByText('None');

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([FEES_PANEL, VOTE_PANEL, MONTHS_PANEL]);
    expect(screen.getByText('Election').closest('a')).toBeNull();
  });

  it('gives each empty panel its one line reason', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [] });
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 0, missed: 0, rate: null }, SIX_MONTHS.map((entry) => month(entry.period, 0, 0))));
    vi.mocked(getStudentFeed).mockResolvedValue(feedWith(null));
    renderGraphs();

    expect(await within(panel(FEES_PANEL)).findByText('No fees have been charged to you.')).toBeInTheDocument();
    expect(within(panel(MONTHS_PANEL)).getByText('No attendance has been recorded for you yet.')).toBeInTheDocument();
    expect(within(panel(VOTE_PANEL)).getByText('No election is open.')).toBeInTheDocument();
    expect(screen.getByText('No events yet')).toBeInTheDocument();
    expect(screen.getByText('None')).toBeInTheDocument();
    expect(screen.queryByRole('meter')).not.toBeInTheDocument();
  });

  it('keeps the months panel empty but the rate when only older events were recorded', async () => {
    vi.mocked(getPersonalAttendance).mockResolvedValue(attendanceWith({ attended: 2, missed: 0, rate: 100 }, SIX_MONTHS.map((entry) => month(entry.period, 0, 0))));
    renderGraphs();

    expect(await within(panel(MONTHS_PANEL)).findByText('No events with attendance in the last 6 months.')).toBeInTheDocument();
    expect(within(tile('Attendance rate')).getByText('100%')).toBeInTheDocument();
  });

  it('paints the fees meter green when nothing is owed, and keeps it off red', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1000, 1000)] });
    renderGraphs();

    const meter = await within(panel(FEES_PANEL)).findByRole('meter');
    expect(within(panel(FEES_PANEL)).getByText('100%')).toBeInTheDocument();
    expect(meter.firstElementChild).toHaveStyle({ backgroundColor: '#16A34A' });
  });

  it('keeps the fees meter neutral while a balance is owed, and never calls paid fees near a limit', async () => {
    vi.mocked(getInvoices).mockResolvedValue({ data: [invoice(1000, 900)] });
    renderGraphs();

    const meter = await within(panel(FEES_PANEL)).findByRole('meter');
    expect(meter.firstElementChild).toHaveStyle({ backgroundColor: '#0B8ED0' });
    expect(within(panel(FEES_PANEL)).queryByText('Near limit')).not.toBeInTheDocument();
  });

  it('lets a failing fees request break only the fee blocks, then retries them', async () => {
    vi.mocked(getInvoices).mockRejectedValueOnce(new Error('down')).mockResolvedValue({ data: [invoice(1000, 400)] });
    renderGraphs();

    expect(await within(panel(FEES_PANEL)).findByText(`${FEES_PANEL} could not load`)).toBeInTheDocument();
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

    expect(await within(panel(MONTHS_PANEL)).findByText(`${MONTHS_PANEL} could not load`)).toBeInTheDocument();
    expect(within(panel(FEES_PANEL)).getByRole('meter')).toBeInTheDocument();
    expect(within(panel(VOTE_PANEL)).getByRole('link', { name: 'Cast vote' })).toBeInTheDocument();

    fireEvent.click(within(panel(MONTHS_PANEL)).getByRole('button', { name: /try again|retry/i }));

    expect(await within(panel(MONTHS_PANEL)).findAllByRole('img')).toHaveLength(6);
    expect(within(tile('Attendance rate')).getByText('70%')).toBeInTheDocument();
    expect(getStudentFeed).toHaveBeenCalledTimes(1);
  });

  it('lets a failing feed request break only the vote blocks, then retries them', async () => {
    vi.mocked(getStudentFeed).mockRejectedValueOnce(new Error('down')).mockResolvedValue(feedWith({ id: 9, title: 'SBO election', has_voted: true }));
    renderGraphs();

    expect(await within(panel(VOTE_PANEL)).findByText(`${VOTE_PANEL} could not load`)).toBeInTheDocument();
    expect(within(panel(FEES_PANEL)).getByRole('meter')).toBeInTheDocument();
    expect(within(panel(MONTHS_PANEL)).getAllByRole('img')).toHaveLength(6);

    fireEvent.click(within(panel(VOTE_PANEL)).getByRole('button', { name: /try again|retry/i }));

    expect(await within(panel(VOTE_PANEL)).findByText('Vote submitted')).toBeInTheDocument();
  });
});
