import { formatDisplayText } from '../../../utils/displayText.js';
import { peso } from '../../../lib/format';
import { useEffect, useState } from 'react';
import { getAdminDashboard } from '../../../services/adminDashboardService';
import { getSubmittedApprovals } from '../../../services/approvalService';
import { unwrapList } from '../../../services/pagination';
import HomeList, { HomeRow } from '../../../components/dashboard/HomeList';
import { ProcessTracker } from '../../../components/process';
import { ENTITY_LABEL, describeApproval, entityLink, isFinalRefusal } from '../../../components/approvals/approvalStage';
import { Button, ErrorState, Stat, StatusBadge } from '../../../components/ui';
import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import PageHeader from '../../../components/ui/PageHeader';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import AdminGraphs from './AdminGraphs';

const SUBMISSIONS_PATH = '/dashboard/approvals?tab=submitted';

// The stored risk is a code; "overspending" alone read as a verdict, so it says what it means.
const RISK = {
  stable: { label: 'Stable', tone: 'success' },
  overspending: { label: 'Spending may outrun income', tone: 'warning' },
  deficit: { label: 'Possible deficit', tone: 'danger' },
};

const loadDashboard = () => getAdminDashboard();
const loadSubmissions = () => getSubmittedApprovals({ status: 'all', per_page: 30 });

function useRequest(request) {
  const [state, setState] = useState({ loading: true, error: false, data: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: false }));
    request()
      .then((response) => { if (active) setState({ loading: false, error: false, data: response.data }); })
      .catch(() => { if (active) setState({ loading: false, error: true, data: null }); });
    return () => { active = false; };
  }, [request, attempt]);
  return [state, () => setAttempt((value) => value + 1)];
}

// A request waiting on this Admin is the approvals queue's, not a submission. Of the rest, only the newest request per
// record counts, so a returned budget that was sent again shows once, as in review. Final refusals have nothing left to fix.
function submissionRows(requests) {
  const seen = new Set();
  const latest = requests.filter((request) => {
    const key = `${request.entity_type}:${request.entity_id}`;
    if (seen.has(key) || request.required_role === 'ADMIN') return false;
    seen.add(key);
    return true;
  });
  const returned = latest.filter((request) => request.status === 'rejected' && !isFinalRefusal(request));
  const inReview = latest.filter((request) => request.status === 'pending');
  return [...returned.map((request) => ({ request, returned: true })), ...inReview.map((request) => ({ request, returned: false }))];
}

function whenText(startsAt, location) {
  const when = new Date(startsAt).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return location ? `${when} · ${formatDisplayText(location)}` : when;
}

const forecastMonth = (period) => new Date(`${period}-01T12:00:00`).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });

function summaryCards(data, loading) {
  const value = (read) => (loading || !data ? '-' : read(data));
  const risk = RISK[data?.forecast?.risk];
  const budget = data?.budget;

  return [
    {
      key: 'balance',
      label: 'Balance',
      value: value((d) => peso(d.balance)),
      context: loading || !budget ? undefined : budget.allocated > 0 ? `${peso(budget.spent)} used, ${peso(budget.remaining)} left of approved budgets` : 'No approved budget yet',
      to: '/dashboard/finance/financial-ledger',
    },
    {
      key: 'forecast',
      label: 'Safe to spend',
      value: value((d) => (d.forecast ? peso(d.forecast.safe_spending_limit) : 'No forecast yet')),
      context: loading || !data ? undefined : data.forecast ? <>{`${forecastMonth(data.forecast.period)} forecast, after approved and pending budgets`} {risk && <StatusBadge tone={risk.tone} label={risk.label} />}</> : 'Generate one to see the risk',
      to: '/dashboard/finance/financial-insights',
    },
    { key: 'payments', label: 'Payments to verify', value: value((d) => Number(d.payments_to_verify).toLocaleString()), to: '/dashboard/merchandise/manage-orders' },
    {
      key: 'tasks',
      label: 'Open tasks',
      value: value((d) => Number(d.tasks.open).toLocaleString()),
      context: loading || !data ? undefined : data.tasks.overdue > 0 ? `${data.tasks.overdue} overdue` : 'None overdue',
      to: '/dashboard/tasks/task-board',
    },
  ];
}

function AdminOverview() {
  const [dashboard, retryDashboard] = useRequest(loadDashboard);
  const [submissions, retrySubmissions] = useRequest(loadSubmissions);
  const rows = submissions.data ? submissionRows(unwrapList(submissions.data)).slice(0, 5) : [];
  const events = dashboard.data?.events;

  return (
    <div className="w-full space-y-6">
      <ProcessTracker />

      {dashboard.error ? (
        <div role="alert" className="rounded-card border border-line bg-surface px-4">
          <ErrorState title="Your organization's numbers could not load" description="Check your connection and try again." onRetry={retryDashboard} />
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4" aria-label="Organization summary">
          {summaryCards(dashboard.data, dashboard.loading).map(({ key, ...card }) => <Stat key={key} className="p-3! sm:p-4!" {...card} />)}
        </section>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <HomeList
          id="submissions"
          title="Your submissions"
          viewAll={{ label: 'All submissions', to: SUBMISSIONS_PATH }}
          loading={submissions.loading}
          error={submissions.error ? 'Your submissions could not load' : null}
          onRetry={retrySubmissions}
          isEmpty={rows.length === 0}
          empty={{ title: 'Nothing is waiting on a reviewer', description: 'Budgets, events, elections and reports you send for approval show here with where they stand.', action: <Button to="/dashboard/approval-requests/new" variant="secondary">Send something for approval</Button> }}
        >
          <ul>
            {rows.map(({ request, returned }) => (
              <HomeRow
                key={request.id}
                to={entityLink(request, 'ADMIN')?.to ?? SUBMISSIONS_PATH}
                title={formatDisplayText(request.title) || ENTITY_LABEL[request.entity_type] || 'Request'}
                meta={`${ENTITY_LABEL[request.entity_type] ?? 'Request'} · ${describeApproval(request, 'ADMIN').stageText}`}
                badge={returned ? <StatusBadge tone="danger" label="Needs a fix" /> : <StatusBadge tone="warning" label="In review" />}
              />
            ))}
          </ul>
        </HomeList>

        <HomeList
          id="events"
          title="Upcoming events"
          viewAll={{ label: 'All events', to: '/dashboard/events/manage-events' }}
          loading={dashboard.loading}
          error={dashboard.error ? 'Upcoming events could not load' : null}
          onRetry={retryDashboard}
          isEmpty={!events?.items?.length}
          empty={{ title: 'No upcoming events', description: 'Approved events show here once they are scheduled.', action: <Button to="/dashboard/events/manage-events" variant="secondary">Plan an event</Button> }}
        >
          <ul>
            {events?.items?.map((event) => (
              <HomeRow key={event.id} to={`/dashboard/events/manage-events?record=${event.id}`} title={formatDisplayText(event.title)} meta={whenText(event.starts_at, event.location)} />
            ))}
          </ul>
        </HomeList>
      </div>
    </div>
  );
}

export default function AdminHomePage() {
  const [view, setView] = useDashboardView();

  return (
    <div className="w-full space-y-6">
      <PageHeader actions={<DashboardViewSwitch value={view} onChange={setView} />} actionsClassName="w-full sm:w-auto" />
      {view === 'visualization' ? <AdminGraphs /> : <AdminOverview />}
    </div>
  );
}
