import { ColumnChart, Donut, TONE } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import kpiChange from '../../../components/dashboard/kpiChange';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { getOfficerDashboard } from '../../../services/adminDashboardService';
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui';
import FinanceGraphs from '../admin/FinanceGraphs';
import { balanceKpi, countSummary, hasAnyAmount, lastMonth, monthColumns, taskStateSummary, thisMonth } from '../admin/graphSupport';

const TASKS_PATH = '/dashboard/tasks/assigned-tasks';
const EVENTS_PATH = '/dashboard/events/activity-calendar';

const loadGraphs = () => getOfficerDashboard({ graphs: 1 }).then((response) => response.data);

const COMPLETED = [{ key: 'completed', label: 'Tasks finished', tone: 'success' }];
const EVENTS = [{ key: 'events', label: 'Events handled', tone: 'brand' }];

// Pending is slate rather than the brand blue so it never reads as In progress.
const TASK_STATES = [
  { key: 'pending', label: 'Pending', color: '#94A3B8' },
  { key: 'in_progress', label: 'In progress', color: TONE.brand.fill },
  { key: 'completed', label: 'Completed', color: TONE.success.fill },
  { key: 'overdue', label: 'Overdue', color: TONE.danger.fill },
];

function officerKpis(data) {
  const { tasks, events, finance } = data.graphs;
  const completed = tasks?.completed_by_month ?? [];

  return [
    tasks && data.tasks && { key: 'open', label: 'Your open tasks', value: Number(data.tasks.open).toLocaleString(), context: data.tasks.overdue > 0 ? `${data.tasks.overdue} overdue` : 'None overdue', to: TASKS_PATH },
    tasks && { key: 'completed', label: 'Completed this month', value: Number(thisMonth(completed, 'completed')).toLocaleString(), change: kpiChange(thisMonth(completed, 'completed'), lastMonth(completed, 'completed'), { higherIsBetter: true }) },
    events && data.events && { key: 'events', label: 'Upcoming events', value: Number(data.events.total).toLocaleString(), to: EVENTS_PATH },
    finance && data.finance?.balance != null && balanceKpi(data.finance.balance, finance.by_month),
  ].filter(Boolean);
}

function LoadingGraphs() {
  return (
    <div role="status" className="space-y-6">
      <KpiRow label="Loading work summary">{[0, 1, 2].map((index) => <KpiTile key={index} status="loading" />)}</KpiRow>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[0, 1].map((index) => <Skeleton key={index} className="h-56 w-full" />)}
      </div>
      <span className="sr-only">Loading your graphs</span>
    </div>
  );
}

export default function OfficerGraphs() {
  const { status, data, reload } = useOversightBlock(loadGraphs);

  if (status === 'error') {
    return (
      <div role="alert" className="rounded-card border border-line bg-surface px-4">
        <ErrorState title="Your graphs could not load" description="Check your connection and try again." onRetry={reload} />
      </div>
    );
  }

  if (status !== 'ready') return <LoadingGraphs />;

  const { tasks, events, finance } = data.graphs;

  if (!tasks && !events && !finance) {
    return (
      <div className="rounded-card border border-line bg-surface px-4">
        <EmptyState kind="restricted" title="No areas are open to your position yet" description="Your Admin chooses which areas an officer works in. Ask them to open the ones you need." />
      </div>
    );
  }

  const completed = tasks?.completed_by_month ?? [];
  const handled = events?.by_month ?? [];
  const states = TASK_STATES.map(({ key, ...state }) => ({ ...state, value: tasks?.by_status?.[key] ?? 0 }));

  return (
    <div className="space-y-6">
      <KpiRow label="Work summary">
        {officerKpis(data).map(({ key, ...tile }) => <KpiTile key={key} {...tile} />)}
      </KpiRow>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tasks && (
          <>
            <ChartPanel
              title="What is the state of my tasks?"
              empty={states.some((state) => state.value > 0) ? null : 'You have no tasks yet.'}
              summary={taskStateSummary(tasks.by_status)}
            >
              <Donut segments={states} centerLabel="Tasks" />
            </ChartPanel>
            <ChartPanel
              title="How many tasks did I finish each month in the last 6 months?"
              empty={hasAnyAmount(completed, ['completed']) ? null : 'You finished no tasks in the last 6 months.'}
              summary={countSummary(completed, 'completed', 'task')}
            >
              <ColumnChart columns={monthColumns(completed, ['completed'])} series={COMPLETED} integer />
            </ChartPanel>
          </>
        )}
        {events && (
          <ChartPanel
            title="How many events did I handle each month in the last 6 months?"
            empty={hasAnyAmount(handled, ['events']) ? null : 'No events you handle in the last 6 months.'}
            summary={countSummary(handled, 'events', 'event')}
            className="sm:col-span-2"
          >
            <ColumnChart columns={monthColumns(handled, ['events'])} series={EVENTS} integer />
          </ChartPanel>
        )}
        {finance && <FinanceGraphs finance={finance} />}
      </div>
    </div>
  );
}
