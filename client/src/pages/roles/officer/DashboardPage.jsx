import { formatDisplayText } from '../../../utils/displayText.js';
import { peso } from '../../../lib/format';
import { useEffect, useState } from 'react';
import { getOfficerDashboard } from '../../../services/adminDashboardService';
import HomeList, { HomeRow } from '../../../components/dashboard/HomeList';
import { EmptyState, ErrorState, Skeleton, Stat, StatusBadge } from '../../../components/ui';
import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import PageHeader from '../../../components/ui/PageHeader';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import OfficerGraphs from './OfficerGraphs';

const TASKS_PATH = '/dashboard/tasks/assigned-tasks';
const EVENTS_PATH = '/dashboard/events/activity-calendar';

const shortDate = (value) => new Date(value).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });

function whenText(startsAt, location) {
  const when = new Date(startsAt).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return location ? `${when} · ${formatDisplayText(location)}` : when;
}

// The server sends a block as null when the position or the ticked areas do not reach it, so only what arrives is shown.
function summaryCards({ tasks, events, finance }) {
  return [
    tasks && { key: 'tasks', label: 'Your open tasks', value: Number(tasks.open).toLocaleString(), context: tasks.overdue > 0 ? `${tasks.overdue} overdue` : 'None overdue', to: TASKS_PATH },
    events && { key: 'events', label: 'Upcoming events', value: Number(events.total).toLocaleString(), to: EVENTS_PATH },
    finance?.payments_to_verify != null && { key: 'payments', label: 'Payments to verify', value: Number(finance.payments_to_verify).toLocaleString(), to: '/dashboard/merchandise/manage-orders' },
    finance?.balance != null && { key: 'balance', label: 'Balance', value: peso(finance.balance), to: '/dashboard/finance/financial-ledger' },
  ].filter(Boolean);
}

function LoadingHome() {
  return (
    <div role="status" className="space-y-6">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[0, 1, 2].map((index) => <Skeleton key={index} className="h-24 w-full" />)}
      </div>
      <Skeleton className="h-40 w-full" />
      <span className="sr-only">Loading your work</span>
    </div>
  );
}

function OfficerOverview() {
  const [state, setState] = useState({ loading: true, error: false, data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: false }));
    getOfficerDashboard()
      .then((response) => { if (active) setState({ loading: false, error: false, data: response.data }); })
      .catch(() => { if (active) setState({ loading: false, error: true, data: null }); });
    return () => { active = false; };
  }, [attempt]);

  if (state.loading) return <div className="mx-auto w-full max-w-[1280px]"><LoadingHome /></div>;

  if (state.error) {
    return (
      <div className="mx-auto w-full max-w-[1280px]">
        <div role="alert" className="rounded-card border border-line bg-surface px-4">
          <ErrorState title="Your work summary could not load" description="Check your connection and try again." onRetry={() => setAttempt((value) => value + 1)} />
        </div>
      </div>
    );
  }

  const { tasks, events } = state.data;
  const cards = summaryCards(state.data);

  if (cards.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[1280px] rounded-card border border-line bg-surface px-4">
        <EmptyState kind="restricted" title="No areas are open to your position yet" description="Your Admin chooses which areas an officer works in. Ask them to open the ones you need." />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6">
      <section className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4" aria-label="Work summary">
        {cards.map(({ key, ...card }) => <Stat key={key} className="p-3! sm:p-4!" {...card} />)}
      </section>

      {(tasks || events) && (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {tasks && (
            <HomeList
              id="tasks"
              title="Your tasks"
              viewAll={{ label: 'All tasks', to: TASKS_PATH }}
              isEmpty={tasks.due_soon.length === 0}
              empty={{ title: 'Nothing is due soon', description: 'Tasks that are overdue or due in the next 3 days show here.' }}
            >
              <ul>
                {tasks.due_soon.map((task) => (
                  <HomeRow
                    key={task.id}
                    to={TASKS_PATH}
                    title={formatDisplayText(task.title)}
                    meta={`Due ${shortDate(task.deadline)}`}
                    badge={task.overdue ? <StatusBadge tone="danger" label="Overdue" /> : <StatusBadge tone="warning" label="Due soon" />}
                  />
                ))}
              </ul>
            </HomeList>
          )}

          {events && (
            <HomeList
              id="events"
              title="Upcoming events"
              viewAll={{ label: 'Calendar', to: EVENTS_PATH }}
              isEmpty={events.items.length === 0}
              empty={{ title: 'No upcoming events for you', description: 'Events you are named on, or hold a task for, show here once they are scheduled.' }}
            >
              <ul>
                {events.items.map((event) => (
                  <HomeRow key={event.id} to={`${EVENTS_PATH}?record=${event.id}`} title={formatDisplayText(event.title)} meta={whenText(event.starts_at, event.location)} />
                ))}
              </ul>
            </HomeList>
          )}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [view, setView] = useDashboardView();

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6">
      <PageHeader actions={<DashboardViewSwitch value={view} onChange={setView} />} actionsClassName="w-full sm:w-auto" />
      {view === 'visualization' ? <OfficerGraphs /> : <OfficerOverview />}
    </div>
  );
}
