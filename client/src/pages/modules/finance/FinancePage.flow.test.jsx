import { findRowAction } from '../../../test/rowActions';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FinancePage from './FinancePage';

const financeMocks = vi.hoisted(() => ({
  getTransactions: vi.fn(),
  getTransactionSummary: vi.fn(),
  getPersonalReceipts: vi.fn(),
  getInvoices: vi.fn(),
  getAuditLogs: vi.fn(),
  getForecasts: vi.fn(),
  getForecastAccuracy: vi.fn(() => Promise.resolve({ data: { data: [] } })),
  getBudgets: vi.fn(),
  createBudget: vi.fn(),
  updateBudget: vi.fn(),
  getFinancialReports: vi.fn(),
  submitFinancialReport: vi.fn(),
  getReportChecks: vi.fn(),
  explainReportChecks: vi.fn(),
  ignoreReportCheck: vi.fn(),
}));

vi.mock('../../../services/financeService', () => ({
  ...financeMocks,
  createTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  archiveTransaction: vi.fn(),
  deleteBudget: vi.fn(),
  generateForecast: vi.fn(),
  generateBudgetAdvice: vi.fn(),
  getFinancialReport: vi.fn(),
  generateFinancialReport: vi.fn(),
  downloadFinancialReportPdf: vi.fn(),
}));

vi.mock('../../../services/systemAdministrationService', () => ({ getAcademicPeriods: vi.fn(() => Promise.resolve([])) }));
vi.mock('../../../services/collegeOrganizationService', () => ({ getCollegeOrganizations: vi.fn(() => Promise.resolve({ data: [] })) }));

const eventMocks = vi.hoisted(() => ({ getEvents: vi.fn() }));
vi.mock('../../../services/eventService', () => eventMocks);

function Probe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname}{location.search}</p>;
}

function renderPage(role, route, props = {}) {
  localStorage.setItem('user', JSON.stringify({ role }));
  return render(
    <MemoryRouter initialEntries={[route]}>
      <FinancePage {...props} />
      <Probe />
    </MemoryRouter>,
  );
}

const BUDGETS = '/dashboard/finance/budget-allocation';
const REPORTS = '/dashboard/finance/transaction-history';

const budget = (overrides) => ({
  id: 5, title: 'Sports fest budget', allocated_amount: 5000, remaining_amount: 4000, warning_threshold: 1000,
  approval_status: 'pending', submission_status: 'pending_department_head', event_id: null, financial_semester_id: null, ...overrides,
});

const report = (overrides) => ({
  id: 61, title: 'August report', summary_text: 'Saved facts', document_type: 'financial_report', submission_status: 'draft', generated_at: '2026-08-31', ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  financeMocks.getTransactions.mockResolvedValue({ data: { data: [], current_page: 1, last_page: 1, total: 0, per_page: 10 } });
  financeMocks.getTransactionSummary.mockResolvedValue({ data: { total_income: 0, total_expense: 0, net_balance: 0 } });
  financeMocks.getPersonalReceipts.mockResolvedValue({ data: [] });
  financeMocks.getInvoices.mockResolvedValue({ data: [] });
  financeMocks.getForecasts.mockResolvedValue({ data: [] });
  financeMocks.getBudgets.mockResolvedValue({ data: [] });
  financeMocks.getFinancialReports.mockResolvedValue({ data: [] });
  financeMocks.getReportChecks.mockResolvedValue({ data: { findings: [] } });
  eventMocks.getEvents.mockResolvedValue({ data: [{ id: 3, title: 'Sports Fest' }, { id: 4, title: 'Foundation Day' }] });
});

// A budget card now holds a graph with its own list, so only the card rows themselves are counted.
const cardRows = (list) => within(list).getAllByRole('listitem').filter((item) => item.parentElement === list);

describe('FinancePage titles', () => {
  it.each([
    ['transactions', '/dashboard/finance/financial-ledger', 'Ledger'],
    ['budgets', BUDGETS, 'Budgets'],
    ['reports', REPORTS, 'Financial reports'],
    ['forecasting', '/dashboard/finance/financial-insights', 'Forecast'],
  ])('the %s view has one h1 named like its menu item', async (initialTab, route, title) => {
    renderPage('ADMIN', route, { initialTab });

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByText(/Transaction History/)).not.toBeInTheDocument();
  });

  it('puts the single primary action of each view in the header', async () => {
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    const primary = await screen.findByRole('button', { name: 'Propose budget' });
    expect(primary.closest('h1')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Propose budget' })).toHaveLength(1);
  });
});

describe('FinancePage budget lifecycle', () => {
  const cases = [
    ['ADMIN', 'pending_department_head', 'Waiting for Department Head approval', null],
    ['ADMIN', 'pending_sao', 'Waiting for SAO approval', null],
    ['ADMIN', 'approved', 'Approved: record spending against it', 'Open ledger'],
    ['ADMIN', 'rejected', 'Returned: edit and resubmit', 'Edit and resubmit'],
    ['DEPARTMENT_HEAD', 'pending_department_head', 'Review this budget', 'Open approvals'],
    ['DEPARTMENT_HEAD', 'pending_sao', 'Waiting for SAO approval', null],
    ['DEPARTMENT_HEAD', 'approved', 'Approved: the Admin records spending', null],
    ['SBO_OFFICER', 'pending_department_head', 'Waiting for Department Head approval', null],
    ['SBO_OFFICER', 'approved', 'Approved: the Admin records spending', null],
    ['SBO_OFFICER', 'rejected', 'Returned: edit the draft', 'Edit budget'],
    ['SBO_OFFICER', 'draft', 'Draft: edit it, your Admin submits it', 'Edit draft'],
    ['ADMIN', 'draft', 'Draft: review and submit', 'Submit for approval'],
  ];

  it.each(cases)('%s sees a %s budget with "%s" and %s', async (role, status, title, buttonLabel) => {
    financeMocks.getBudgets.mockResolvedValue({ data: [budget({ submission_status: status })] });
    renderPage(role, `${BUDGETS}?record=5`, { initialTab: 'budgets' });

    const drawer = await screen.findByRole('dialog', { name: 'Sports fest budget' });
    expect(within(drawer).getByRole('list', { name: 'Budget progress' })).toBeInTheDocument();
    expect(within(drawer).getAllByText(title).length).toBeGreaterThan(0);
    const actions = within(drawer).queryAllByRole('button', { name: /^(?!Close panel)/ }).concat(within(drawer).queryAllByRole('link'));
    if (buttonLabel) {
      expect(actions.map((node) => node.textContent)).toEqual([buttonLabel]);
    } else {
      expect(actions).toHaveLength(0);
    }
  });

  it('marks a budget row with one status badge only while it is not approved, and keeps the stepper for the detail', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [budget(), budget({ id: 6, title: 'Foundation day budget', submission_status: 'approved', approval_status: 'approved' })] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    const rows = cardRows(await screen.findByRole('list', { name: 'General budgets' }));
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText('Pending')).toBeInTheDocument();
    expect(within(rows[1]).queryByText('Approved')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByText('Warning at')).not.toBeInTheDocument();
  });

  it('draws Predicted, Allocated and Spent inside each budget card, and says No forecast yet where there is no advice', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [
      budget({ id: 7, title: 'General operations', allocated_amount: 50000, spent_amount: 13500, income_amount: 0, remaining_amount: 36500, approval_status: 'approved', submission_status: 'approved', is_released: true, recommended_allocation: 42000, safe_spending_limit: 30000 }),
      budget({ id: 8, title: 'Merchandise fund', allocated_amount: 30000, spent_amount: 3750, income_amount: 0, remaining_amount: 26250, approval_status: 'approved', submission_status: 'approved', is_released: true }),
    ] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    const [general, merchandise] = cardRows(await screen.findByRole('list', { name: 'General budgets' }));
    const graphOf = (card) => within(within(card).getByRole('region', { name: 'Predicted allocation, allocated and spent' }).querySelector('table')).getAllByRole('row').slice(1).map((row) => row.textContent);
    expect(graphOf(general)).toEqual(['Predicted allocation₱42,000.00', 'Allocated (actual)₱50,000.00', 'Spent₱13,500.00']);
    expect(graphOf(merchandise)).toEqual(['Allocated (actual)₱30,000.00', 'Spent₱3,750.00']);
    expect(within(merchandise).getByText('No forecast yet')).toBeInTheDocument();
    expect(within(general).queryByText(/Recommended allocation/)).not.toBeInTheDocument();
    expect(within(general).getByText('Safe spending ceiling ₱30,000.00')).toBeInTheDocument();
  });

  it('keeps the arithmetic off the card and in the detail, where it explains a Remaining figure above Allocated', async () => {
    const rows = [
      budget({ id: 7, title: 'General operations', allocated_amount: 50000, spent_amount: 13500, income_amount: 43500, remaining_amount: 80000, approval_status: 'approved', submission_status: 'approved', is_released: true }),
      budget({ id: 8, title: 'Merchandise fund', allocated_amount: 30000, spent_amount: 3750, income_amount: 0, remaining_amount: 26250, approval_status: 'approved', submission_status: 'approved', is_released: true }),
    ];
    financeMocks.getBudgets.mockResolvedValue({ data: rows });
    renderPage('ADMIN', `${BUDGETS}?record=7`, { initialTab: 'budgets' });

    const drawer = await screen.findByRole('dialog', { name: 'General operations' });
    expect(within(drawer).getByText('50,000.00 allocated - 13,500.00 spent + 43,500.00 income = 80,000.00 remaining')).toBeInTheDocument();
    const [general, merchandise] = cardRows(screen.getByRole('list', { name: 'General budgets' }));
    expect(within(general).getByText('Remaining').nextSibling).toHaveTextContent('₱80,000.00');
    expect(within(general).queryByText(/allocated - /)).not.toBeInTheDocument();
    expect(within(merchandise).queryByText(/allocated - /)).not.toBeInTheDocument();
  });

  it('opens the detail from a row, puts the budget in ?record= and closes it again', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [budget()] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    fireEvent.click(await findRowAction('View details for Sports fest budget'));
    expect(await screen.findByRole('dialog', { name: 'Sports fest budget' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent(`${BUDGETS}?record=5`);

    fireEvent.click(screen.getByRole('button', { name: 'Close panel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByTestId('location')).not.toHaveTextContent('record=');
  });

  it('says so when ?record= names a budget that is not there', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [budget()] });
    renderPage('ADMIN', `${BUDGETS}?record=999`, { initialTab: 'budgets' });

    expect(await screen.findByText(/That budget was not found/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('edits and resubmits a returned budget from its detail', async () => {
    financeMocks.updateBudget.mockResolvedValue({ data: { id: 5 } });
    financeMocks.getBudgets.mockResolvedValue({ data: [budget({ submission_status: 'rejected', approval_remarks: 'Lower the amount.' })] });
    renderPage('ADMIN', `${BUDGETS}?record=5`, { initialTab: 'budgets' });

    const drawer = await screen.findByRole('dialog', { name: 'Sports fest budget' });
    expect(within(drawer).getByText('Lower the amount.')).toBeInTheDocument();
    fireEvent.click(within(drawer).getByRole('button', { name: 'Edit and resubmit' }));

    expect(await screen.findByRole('heading', { name: 'Edit budget' })).toBeInTheDocument();
    expect(screen.getByDisplayValue('Sports fest budget')).toBeInTheDocument();
    fireEvent.change(screen.getByDisplayValue('5000'), { target: { value: '3500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Resubmit for approval' }));

    await waitFor(() => expect(financeMocks.updateBudget).toHaveBeenCalledWith(5, expect.objectContaining({ title: 'Sports fest budget', allocated_amount: 3500 })));
    expect(financeMocks.createBudget).not.toHaveBeenCalled();
  });
});

describe('FinancePage ?event= handoff', () => {
  it('opens the budget form with the event from the event page already chosen', async () => {
    renderPage('ADMIN', `${BUDGETS}?event=3`, { initialTab: 'budgets' });

    expect(await screen.findByRole('heading', { name: 'Propose budget' })).toBeInTheDocument();
    expect(await screen.findByDisplayValue('Sports Fest')).toBeInTheDocument();
  });

  it('submits the budget with that event and drops the parameter when the form closes', async () => {
    financeMocks.createBudget.mockResolvedValue({ data: { id: 9 } });
    renderPage('ADMIN', `${BUDGETS}?event=3`, { initialTab: 'budgets' });

    await screen.findByDisplayValue('Sports Fest');
    fireEvent.change(screen.getByPlaceholderText('e.g. Sports Fest 2026 Budget'), { target: { value: 'Sports Fest budget' } });
    const [amount, threshold] = screen.getAllByPlaceholderText('0.00');
    fireEvent.change(amount, { target: { value: '1500' } });
    fireEvent.change(threshold, { target: { value: '200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit for approval' }));

    await waitFor(() => expect(financeMocks.createBudget).toHaveBeenCalledWith(expect.objectContaining({ event_id: '3', allocated_amount: 1500 })));
    await waitFor(() => expect(screen.getByTestId('location')).not.toHaveTextContent('event='));
    expect(screen.queryByRole('heading', { name: 'Propose budget' })).not.toBeInTheDocument();
  });

  it('does not reopen the form after it is cancelled', async () => {
    renderPage('ADMIN', `${BUDGETS}?event=3`, { initialTab: 'budgets' });

    await screen.findByRole('heading', { name: 'Propose budget' });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Propose budget' })).not.toBeInTheDocument());
    expect(screen.getByTestId('location')).not.toHaveTextContent('event=');
  });

  it('leaves the form closed for a role that cannot propose budgets', async () => {
    renderPage('DEPARTMENT_HEAD', `${BUDGETS}?event=3`, { initialTab: 'budgets' });

    await waitFor(() => expect(financeMocks.getBudgets).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: 'Propose budget' })).not.toBeInTheDocument();
  });

  it('preselects the event report type and the event in the report builder', async () => {
    renderPage('ADMIN', `${REPORTS}?event=3`, { initialTab: 'reports' });

    expect(await screen.findByRole('combobox', { name: 'Covered period' })).toHaveValue('event');
    expect(await screen.findByDisplayValue('Sports Fest')).toBeInTheDocument();
  });

  it('leaves the report builder on its default period without the parameter', async () => {
    renderPage('ADMIN', REPORTS, { initialTab: 'reports' });

    expect(await screen.findByRole('combobox', { name: 'Covered period' })).toHaveValue('semester');
  });
});

describe('FinancePage financial report lifecycle', () => {
  const cases = [
    ['ADMIN', 'draft', 'Review and submit', 'Submit for review'],
    ['ADMIN', 'pending_department_head', 'Waiting for Department Head approval', null],
    ['ADMIN', 'pending_sao', 'Waiting for SAO approval', null],
    ['ADMIN', 'approved', 'Approved', null],
    ['ADMIN', 'rejected', 'Returned: fix and resubmit', 'Resubmit for review'],
    ['DEPARTMENT_HEAD', 'draft', 'Waiting for the Admin to submit the report', null],
    ['DEPARTMENT_HEAD', 'pending_department_head', 'Review this report', 'Open approvals'],
    ['DEPARTMENT_HEAD', 'pending_sao', 'Waiting for SAO approval', null],
    ['DEPARTMENT_HEAD', 'rejected', 'Returned to the Admin for changes', null],
    ['SBO_OFFICER', 'draft', 'Waiting for the Admin to submit the report', 'Submit for review'],
    ['SBO_OFFICER', 'pending_department_head', 'Waiting for Department Head approval', null],
    ['SBO_OFFICER', 'approved', 'Approved', null],
  ];

  it.each(cases)('%s sees a %s report with "%s" and %s', async (role, status, title, buttonLabel) => {
    financeMocks.getFinancialReports.mockResolvedValue({ data: [report({ submission_status: status })] });
    renderPage(role, `${REPORTS}?record=61`, { initialTab: 'reports' });

    const drawer = await screen.findByRole('dialog', { name: 'August report' });
    expect(within(drawer).getByRole('list', { name: 'Financial report progress' })).toBeInTheDocument();
    expect(within(drawer).getAllByText(title).length).toBeGreaterThan(0);
    const actions = within(drawer).queryAllByRole('button', { name: /^(?!Close panel)/ }).concat(within(drawer).queryAllByRole('link'));
    expect(actions.map((node) => node.textContent)).toEqual(buttonLabel ? [buttonLabel] : []);
  });

  it('shows the compact stepper on each saved report row', async () => {
    financeMocks.getFinancialReports.mockResolvedValue({ data: [report({ submission_status: 'pending_department_head' }), report({ id: 62, title: 'October report', submission_status: undefined })] });
    renderPage('ADMIN', REPORTS, { initialTab: 'reports' });

    expect(await screen.findByRole('progressbar', { name: 'Report progress for August report' })).toHaveAttribute('aria-valuetext', 'Step 2 of 4: Department Head');
    expect(screen.getByRole('progressbar', { name: 'Report progress for October report' })).toHaveAttribute('aria-valuetext', 'Step 1 of 4: Draft');
  });

  it('names the next step on each saved report row at desktop widths too', async () => {
    financeMocks.getFinancialReports.mockResolvedValue({ data: [report({ submission_status: 'pending_department_head' }), report({ id: 62, title: 'October report', submission_status: undefined })] });
    renderPage('ADMIN', REPORTS, { initialTab: 'reports' });

    await screen.findByRole('progressbar', { name: 'Report progress for August report' });
    // The compact stepper shows the next action alone below 640 px; from 640 px up the row prints it under the stepper.
    const desktopLine = (text) => screen.getAllByText(text).filter((node) => node.className.includes('sm:block'));
    expect(desktopLine('Waiting for Department Head approval')).toHaveLength(1);
    // Below 640 px the stepper already prints it, so the row line is hidden there instead of repeating it.
    expect(desktopLine('Waiting for Department Head approval')[0].className.split(' ')).toContain('hidden');
    expect(desktopLine('Review and submit')).toHaveLength(1);
  });

  it('submits a draft with its supporting files from the detail', async () => {
    financeMocks.submitFinancialReport.mockResolvedValue({ data: report({ submission_status: 'pending_department_head' }) });
    financeMocks.getFinancialReports.mockResolvedValue({ data: [report()] });
    renderPage('ADMIN', `${REPORTS}?record=61`, { initialTab: 'reports' });

    const drawer = await screen.findByRole('dialog', { name: 'August report' });
    const file = new File(['receipt'], 'receipt.pdf', { type: 'application/pdf' });
    fireEvent.change(within(drawer).getByLabelText('Supporting documents for August report'), { target: { files: [file] } });
    expect(within(drawer).getByText(/1 file\(s\) attached/)).toBeInTheDocument();
    fireEvent.click(within(drawer).getByRole('button', { name: 'Submit for review' }));

    await waitFor(() => expect(financeMocks.submitFinancialReport).toHaveBeenCalledWith(61, [file]));
    expect(await within(drawer).findByText('Waiting for Department Head approval')).toBeInTheDocument();
  });

  it('opens a report detail from its row', async () => {
    financeMocks.getFinancialReports.mockResolvedValue({ data: [report()] });
    renderPage('ADMIN', REPORTS, { initialTab: 'reports' });

    fireEvent.click(await findRowAction('View details for August report'));
    expect(await screen.findByRole('dialog', { name: 'August report' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent(`${REPORTS}?record=61`);
  });
});

describe('FinancePage empty states', () => {
  it('names the Propose budget button and says why a budget matters on the first-run budget list', async () => {
    eventMocks.getEvents.mockResolvedValue({ data: [] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    expect(await screen.findByText('No budgets yet')).toBeInTheDocument();
    expect(screen.getByText(/Choose Propose budget above/)).toBeInTheDocument();
    expect(screen.getByText(/how much an event or activity may spend/)).toBeInTheDocument();
    expect(screen.queryByText('No budgets proposed yet.')).not.toBeInTheDocument();
  });

  it('tells a role that cannot propose budgets who can', async () => {
    eventMocks.getEvents.mockResolvedValue({ data: [] });
    renderPage('DEPARTMENT_HEAD', BUDGETS, { initialTab: 'budgets' });

    expect(await screen.findByText('No budgets to show yet')).toBeInTheDocument();
    expect(screen.getByText(/Only the organization Admin, or an officer whose position handles finance, proposes budgets/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Propose budget' })).not.toBeInTheDocument();
  });

  it('says what posts to the ledger and how on the first-run ledger', async () => {
    renderPage('ADMIN', '/dashboard/finance/financial-ledger', { initialTab: 'transactions' });

    expect(await screen.findByText('No transactions recorded yet')).toBeInTheDocument();
    expect(screen.getByText(/Verified collections, cash advances, paid student charges and merchandise orders post here by themselves/)).toBeInTheDocument();
    expect(screen.getByText(/Choose Record transaction above/)).toBeInTheDocument();
  });

  it('names who records transactions for a view-only role', async () => {
    renderPage('SBO_OFFICER', '/dashboard/finance/financial-ledger', { initialTab: 'transactions' });

    expect(await screen.findByText('No transactions to show yet')).toBeInTheDocument();
    expect(screen.getByText(/Only the organization Admin, or an officer whose position handles finance, records transactions/)).toBeInTheDocument();
  });

  it('offers Clear filters when a filter hides every saved report', async () => {
    financeMocks.getFinancialReports.mockResolvedValue({ data: [report()] });
    renderPage('ADMIN', REPORTS, { initialTab: 'reports' });

    fireEvent.change(await screen.findByLabelText('Search report history'), { target: { value: 'nothing like this' } });
    expect(await screen.findByText('No saved reports match these filters')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await findRowAction('View details for August report')).toBeInTheDocument();
  });

  it('explains the first-run report list and the restricted one', async () => {
    const { unmount } = renderPage('ADMIN', REPORTS, { initialTab: 'reports' });
    expect(await screen.findByText('No saved reports yet')).toBeInTheDocument();
    expect(screen.getByText(/saves here as a draft, then you submit it to the Department Head/)).toBeInTheDocument();
    unmount();

    renderPage('DEPARTMENT_HEAD', REPORTS, { initialTab: 'reports' });
    expect(await screen.findByText('No saved reports to show yet')).toBeInTheDocument();
    expect(screen.getByText(/Only the organization Admin, or an officer whose position handles finance, prepares financial reports/)).toBeInTheDocument();
  });

  it('explains the first-run forecast', async () => {
    renderPage('ADMIN', '/dashboard/finance/financial-insights', { initialTab: 'forecasting' });

    expect(await screen.findByText('No forecasts yet')).toBeInTheDocument();
    expect(screen.getByText(/Choose Generate forecast above/)).toBeInTheDocument();
  });
});

describe('FinancePage audit tab', () => {
  it('no longer loads audit logs or renders an audit view', async () => {
    renderPage('ADMIN', '/dashboard/finance', { initialTab: 'audit' });

    await waitFor(() => expect(financeMocks.getTransactions).toHaveBeenCalled());
    expect(financeMocks.getAuditLogs).not.toHaveBeenCalled();
    expect(screen.queryByText('Admin Audit Logs')).not.toBeInTheDocument();
    expect(screen.queryByText('No audit activity recorded.')).not.toBeInTheDocument();
  });
});

describe('FinancePage T-051 polish', () => {
  const approvedBudget = (overrides) => budget({ allocated_amount: 50000, spent_amount: 13500, income_amount: 0, remaining_amount: 36500, approval_status: 'approved', submission_status: 'approved', is_released: true, ...overrides });

  it('puts the kebab menu in the same row as the title and lets the content column fill the card', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [approvedBudget({ id: 7, title: 'General operations' })] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    const [card] = cardRows(await screen.findByRole('list', { name: 'General budgets' }));
    const layout = card.firstElementChild;
    expect(layout).toHaveClass('flex', 'items-start', 'justify-between');
    expect(layout).not.toHaveClass('flex-col');
    expect(layout.firstElementChild).toHaveClass('min-w-0', 'flex-1');
    expect(within(layout.lastElementChild).getByRole('button', { name: 'Actions for General operations' })).toBeInTheDocument();
  });

  it('shows Explained by AI, never the model id, and nothing when there is no model', async () => {
    const advice = (extra) => ({ engine: 'php-fallback', advice: { allocation_status: 'within_limit', rules_applied: [], ...extra } });
    financeMocks.getBudgets.mockResolvedValue({ data: [
      approvedBudget({ id: 7, title: 'General operations', advice_details: advice({ xai_model: 'qwen-secret-7b-v3', xai_status: 'ok' }) }),
      approvedBudget({ id: 8, title: 'Merchandise fund', advice_details: advice({}) }),
    ] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    const [explained, plain] = cardRows(await screen.findByRole('list', { name: 'General budgets' }));
    expect(within(explained).getByText('Explained by AI')).toBeInTheDocument();
    expect(within(plain).queryByText(/Explained by/)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain('qwen-secret-7b-v3');
  });

  it('offers Open Forecast under the chart to someone who can generate forecasts, and it opens the forecast tab', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [approvedBudget({ id: 7, title: 'General operations' })] });
    renderPage('ADMIN', BUDGETS, { initialTab: 'budgets' });

    expect(await screen.findByText('No forecast yet for 1 budget.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Open Forecast' }));

    expect(await screen.findByRole('heading', { name: 'Predicted vs actual, month by month' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Predicted vs actual allocation by budget' })).not.toBeInTheDocument();
  });

  it('says No forecast yet in words only to someone who cannot generate forecasts', async () => {
    financeMocks.getBudgets.mockResolvedValue({ data: [approvedBudget({ id: 7, title: 'General operations' })] });
    renderPage('SBO_OFFICER', BUDGETS, { initialTab: 'budgets' });

    expect(await screen.findByText('No forecast yet for 1 budget.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open Forecast' })).not.toBeInTheDocument();
  });

  it('does not stretch the empty forecast card to the height of the category summary', async () => {
    financeMocks.getTransactionSummary.mockResolvedValue({ data: { total_income: 900, total_expense: 100, net_balance: 800, by_category: [{ category: 'Membership fees', type: 'income', total: 900 }] } });
    renderPage('ADMIN', '/dashboard/finance/financial-insights', { initialTab: 'forecasting' });

    const empty = await screen.findByText('No forecasts yet');
    expect(empty.closest('.rounded-card')).toHaveClass('self-start');
  });

  it('writes the category type as an Income or Expense badge in readable text', async () => {
    financeMocks.getTransactionSummary.mockResolvedValue({ data: { total_income: 900, total_expense: 100, net_balance: 800, by_category: [
      { category: 'Membership fees', type: 'income', total: 900 },
      { category: 'Supplies', type: 'expense', total: 100 },
    ] } });
    renderPage('ADMIN', '/dashboard/finance/financial-insights', { initialTab: 'forecasting' });

    const table = await screen.findByRole('table', { name: 'Totals by category' });
    const income = within(table).getByText('Income');
    const expense = within(table).getByText('Expense');
    expect(income).toHaveClass('rounded', 'text-xs', 'font-medium', 'bg-green-50');
    expect(expense).toHaveClass('rounded', 'text-xs', 'font-medium');
    expect(expense.closest('td')).toHaveClass('text-ink');
    expect(expense.closest('td')).not.toHaveClass('text-ink-muted');
  });
});
