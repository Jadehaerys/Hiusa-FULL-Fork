import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SuperAdminGraphs from './SuperAdminGraphs';
import { applicationsSummary, approvalsSummary, collegesSummary, monthLabel, organizationsSummary } from './superAdminGraphSummaries';

const mocks = vi.hoisted(() => ({ getSystemOverview: vi.fn() }));

vi.mock('../../../services/systemAdministrationService', () => ({ getSystemOverview: mocks.getSystemOverview }));
vi.mock('../../../hooks/useRefetchOnReturn', () => ({ useRefetchOnReturn: () => {} }));

const months = [
  { period: '2026-07', in_review: 0, approved: 1, not_approved: 0 },
  { period: '2026-08', in_review: 0, approved: 0, not_approved: 0 },
  { period: '2026-09', in_review: 0, approved: 2, not_approved: 1 },
  { period: '2026-10', in_review: 0, approved: 1, not_approved: 0 },
  { period: '2026-11', in_review: 1, approved: 2, not_approved: 1 },
  { period: '2026-12', in_review: 2, approved: 1, not_approved: 0 },
];

const graphs = {
  organizations_by_status: { pending: 1, returned: 2, active: 9, archived: 3 },
  colleges_total: 6,
  applications_by_month: months,
  colleges: [
    { id: 1, name: 'College of Computer Studies', code: 'CCS', active: 4 },
    { id: 2, name: 'College of Business Education', code: 'CBE', active: 2 },
  ],
  approvals_by_status: { pending: 1, approved: 5, rejected: 2 },
  waiting: 3,
};

const empty = {
  organizations_by_status: { pending: 0, returned: 0, active: 0, archived: 0 },
  colleges_total: 0,
  applications_by_month: months.map((month) => ({ period: month.period, in_review: 0, approved: 0, not_approved: 0 })),
  colleges: [],
  approvals_by_status: { pending: 0, approved: 0, rejected: 0 },
  waiting: 0,
};

const renderGraphs = () => render(<MemoryRouter><SuperAdminGraphs /></MemoryRouter>);
const panel = (name) => screen.getByRole('region', { name });
const keyFigures = () => screen.getByRole('region', { name: 'Key figures' });
const loaded = () => waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());

describe('SuperAdminGraphs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSystemOverview.mockResolvedValue({ graphs });
  });

  it('asks for the graphs only and shows a loading skeleton for the row and each panel', () => {
    mocks.getSystemOverview.mockReturnValue(new Promise(() => {}));
    renderGraphs();

    expect(screen.getAllByRole('status')).toHaveLength(8);
    expect(screen.getAllByRole('status', { name: 'Loading stat' })).toHaveLength(4);
    expect(screen.getByText('Loading How many organizations are in each state?')).toBeInTheDocument();
    expect(within(keyFigures()).queryAllByRole('link')).toHaveLength(0);
  });

  it('asks the server for the graphs only', async () => {
    renderGraphs();
    await loaded();

    expect(mocks.getSystemOverview).toHaveBeenCalledWith({ graphs: 1 });
  });

  it('shows the four figures, the SAO queue first, each with a line under it and the change against last month', async () => {
    renderGraphs();

    await loaded();
    const tiles = within(keyFigures()).getAllByRole('link');
    expect(tiles.map((tile) => [tile.textContent, tile.getAttribute('href')])).toEqual([
      ['Waiting on the SAO3applications and approvals', '/dashboard/organization-applications'],
      ['Active organizations9of 15 organizations', '/dashboard/super-admin/organizations?status=active'],
      ['Applications this month3-25%so far, vs all of last month', '/dashboard/organization-applications'],
      ['Colleges6CCS leads, 4 active', '/dashboard/super-admin/colleges'],
    ]);
  });

  it('sends the SAO to the approvals queue when no application is in review', async () => {
    const settled = months.map((month) => ({ ...month, in_review: 0 }));
    mocks.getSystemOverview.mockResolvedValue({ graphs: { ...graphs, applications_by_month: settled } });
    renderGraphs();

    await loaded();
    expect(within(keyFigures()).getByRole('link', { name: /Waiting on the SAO/ })).toHaveAttribute('href', '/dashboard/super-admin/organization-approvals');
  });

  it('says nothing is waiting at zero', async () => {
    mocks.getSystemOverview.mockResolvedValue({ graphs: { ...graphs, waiting: 0 } });
    renderGraphs();

    await loaded();
    expect(within(keyFigures()).getByText('Nothing waiting')).toBeInTheDocument();
  });

  it('says so under Colleges when none has an active organization', async () => {
    mocks.getSystemOverview.mockResolvedValue({ graphs: empty });
    renderGraphs();

    await loaded();
    expect(within(keyFigures()).getByText('No active organizations yet')).toBeInTheDocument();
    within(keyFigures()).getAllByRole('link').forEach((tile) => expect(tile.lastElementChild.textContent.trim()).not.toBe(''));
  });

  it('draws every chart from the endpoint data, each under its question', async () => {
    renderGraphs();

    await loaded();
    const states = panel('How many organizations are in each state?');
    expect(within(states).getByRole('img', { name: 'Active, 9, 60%' })).toBeInTheDocument();
    expect(within(states).getByRole('img', { name: 'Archived, 3, 20%' })).toBeInTheDocument();
    expect(within(states).getByText('Organizations')).toBeInTheDocument();

    const applications = panel('Are applications arriving and getting through?');
    expect(applications).toHaveClass('sm:col-span-2');
    expect(within(applications).getByText('Last 6 months. The latest month is so far.')).toBeInTheDocument();
    expect(within(applications).getByRole('img', { name: 'Dec: In review 2, Approved 1, Not approved 0' })).toBeInTheDocument();
    expect(within(applications).getByRole('img', { name: 'Aug: In review 0, Approved 0, Not approved 0' })).toBeInTheDocument();
    expect(within(applications).getAllByRole('img')).toHaveLength(6);

    const colleges = panel('Which colleges have the most active organizations?');
    expect(within(colleges).getAllByRole('listitem').map((row) => row.textContent)).toEqual(['CCS4', 'CBE2']);

    const bars = colleges.querySelectorAll('li div[style*="width"]');
    expect(bars).toHaveLength(2);
    bars.forEach((bar) => expect(bar.style.backgroundColor).toBe('rgb(11, 142, 208)'));

    const approvals = panel('How did the SAO approvals go?');
    expect(within(approvals).getByRole('img', { name: 'Approved, 5, 63%' })).toBeInTheDocument();
    expect(within(approvals).getByText('Requests')).toBeInTheDocument();
  });

  it('keeps the six months out of every title and says it once in a caption', async () => {
    renderGraphs();

    await loaded();
    screen.getAllByRole('heading', { level: 2 }).forEach((heading) => expect(heading.textContent).not.toMatch(/last 6 months/i));
    expect(screen.getAllByText('Last 6 months. The latest month is so far.')).toHaveLength(2);
  });

  it('carries a summary sentence in each panel that names the month so far', async () => {
    renderGraphs();

    await loaded();
    expect(screen.getByText(/15 student organizations in all: 9 active, 1 pending review, 2 returned, 3 archived\./)).toHaveClass('sr-only');
    expect(screen.getByText(/Dec is the month so far, with 3 applications\./)).toHaveClass('sr-only');
    expect(screen.getByText(/College of Computer Studies \(CCS\) 4, College of Business Education \(CBE\) 2\./)).toHaveClass('sr-only');
    expect(screen.getByText(/8 requests reached the SAO in the last 6 months: 1 pending, 5 approved, 2 rejected\./)).toHaveClass('sr-only');
  });

  it('gives each empty chart its own one line reason', async () => {
    mocks.getSystemOverview.mockResolvedValue({ graphs: empty });
    renderGraphs();

    await loaded();
    expect(screen.getByText('No student organizations are registered yet.')).toBeInTheDocument();
    expect(screen.getByText('No organization applications were submitted in the last 6 months.')).toBeInTheDocument();
    expect(screen.getByText('No college has an active organization yet.')).toBeInTheDocument();
    expect(screen.getByText('No approval requests reached the SAO in the last 6 months.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open applications' })).toHaveAttribute('href', '/dashboard/organization-applications');
    expect(screen.getByRole('link', { name: 'Open approvals' })).toHaveAttribute('href', '/dashboard/super-admin/organization-approvals');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(within(keyFigures()).getByText('Active organizations')).toBeInTheDocument();
  });

  it('shows one error for the whole view and loads again on retry', async () => {
    mocks.getSystemOverview.mockRejectedValueOnce(new Error('offline'));
    renderGraphs();

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('Your visualizations could not load')).toBeInTheDocument();
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.queryByRole('region', { name: 'Key figures' })).not.toBeInTheDocument();

    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));

    await waitFor(() => expect(screen.getByRole('region', { name: 'Key figures' })).toBeInTheDocument());
    expect(mocks.getSystemOverview).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('graph summaries', () => {
  it('labels a period with its short month name', () => {
    expect(monthLabel('2026-01')).toBe('Jan');
    expect(monthLabel('2026-12')).toBe('Dec');
  });

  it('counts singular and plural', () => {
    expect(organizationsSummary({ pending: 0, returned: 0, active: 1, archived: 0 })).toBe('1 student organization in all: 1 active, 0 pending review, 0 returned, 0 archived.');
    expect(approvalsSummary({ pending: 0, approved: 1, rejected: 0 })).toBe('1 request reached the SAO in the last 6 months: 0 pending, 1 approved, 0 rejected. The current month is counted so far.');
  });

  it('totals the applications and says the last month is partial', () => {
    expect(applicationsSummary(months)).toBe('12 applications in the last 6 months: 3 in review, 7 approved, 2 not approved. Dec is the month so far, with 3 applications.');
  });

  it('lists the colleges with their codes', () => {
    expect(collegesSummary(graphs.colleges)).toBe('Active organizations by college: College of Computer Studies (CCS) 4, College of Business Education (CBE) 2.');
  });
});
