import { useEffect } from 'react';
import { ColumnChart, Donut, TONE } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import PanelLink from '../../../components/dashboard/PanelLink';
import { SIX_MONTH_CAPTION } from '../../../components/dashboard/captions';
import kpiChange, { PARTIAL_MONTH_PERIOD } from '../../../components/dashboard/kpiChange';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { getOfficerDashboard } from '../../../services/adminDashboardService';
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui';
import FinanceGraphs from '../admin/FinanceGraphs';
import { balanceKpi, countSummary, hasAnyAmount, lastMonth, monthColumns, taskStateSummary, thisMonth } from '../admin/graphSupport';

const TASKS_PATH = '/dashboard/tasks/assigned-tasks';
const EVENTS_PATH = '/dashboard/events/activity-calendar';
const TILE_COUNT_KEY = 'hiusa.officerKpiTiles';
const MOST_TILES = 4;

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

// How many tiles the last visit drew: which areas are open is not known until the data is back, so the skeleton row
// is as long as the row that will replace it (a first visit, with nothing remembered, assumes every area is open).
function rememberedTileCount() {
  try {
    const stored = Number(window.sessionStorage.getItem(TILE_COUNT_KEY));
    return Number.isInteger(stored) && stored >= 1 && stored <= MOST_TILES ? stored : MOST_TILES;
  } catch {
    return MOST_TILES;
  }
}

function rememberTileCount(count) {
  try {
    window.sessionStorage.setItem(TILE_COUNT_KEY, String(count));
  } catch {
    // A browser that refuses storage only loses the match between the skeleton row and the real row.
  }
}

// An upcoming event is approved and not over, with no time window, so the line names the next one instead of a period.
function upcomingEventsContext(events) {
  if (Number(events.total) === 0) return 'None scheduled';
  const next = new Date(events.items?.[0]?.starts_at);
  if (Number.isNaN(next.getTime())) return 'Scheduled';
  return next <= new Date() ? 'One is under way' : `Next on ${next.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}`;
}

// The money leads for an officer who works in finance, so the balance is the first figure too.
function officerKpis(data) {
  const { tasks, events, finance } = data.graphs;
  const completed = tasks?.completed_by_month ?? [];

  return [
    finance && data.finance?.balance != null && balanceKpi(data.finance.balance, finance.by_month),
    tasks && data.tasks && { key: 'open', label: 'Your open tasks', value: Number(data.tasks.open).toLocaleString(), context: data.tasks.overdue > 0 ? `${data.tasks.overdue} overdue` : 'None overdue', to: TASKS_PATH },
    tasks && { key: 'completed', label: 'Completed this month', value: Number(thisMonth(completed, 'completed')).toLocaleString(), change: kpiChange(thisMonth(completed, 'completed'), lastMonth(completed, 'completed'), { higherIsBetter: true, period: PARTIAL_MONTH_PERIOD }), to: TASKS_PATH },
    events && data.events && { key: 'events', label: 'Upcoming events', value: Number(data.events.total).toLocaleString(), context: upcomingEventsContext(data.events), to: EVENTS_PATH },
  ].filter(Boolean);
}

function WorkSummary({ tiles }) {
  useEffect(() => { rememberTileCount(tiles.length); }, [tiles.length]);
  return (
    <KpiRow label="Work summary">
      {tiles.map(({ key, ...tile }) => <KpiTile key={key} {...tile} />)}
    </KpiRow>
  );
}

function LoadingGraphs() {
  return (
    <div role="status" className="space-y-6">
      <KpiRow label="Loading work summary">{Array.from({ length: rememberedTileCount() }, (_, index) => <KpiTile key={index} status="loading" />)}</KpiRow>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[0, 1].map((index) => <Skeleton key={index} className="h-56 w-full" />)}
      </div>
      <span className="sr-only">Loading your visualizations</span>
    </div>
  );
}

export default function OfficerGraphs() {
  const { status, data, reload } = useOversightBlock(loadGraphs);

  if (status === 'error') {
    return (
      <div role="alert" className="rounded-card border border-line bg-surface px-4">
        <ErrorState title="Your visualizations could not load" description="Check your connection and try again." onRetry={reload} />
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
      <WorkSummary tiles={officerKpis(data)} />
      <div className="grid grid-cols-1 gap-4 sm:grid-flow-dense sm:grid-cols-2">
        {finance && <FinanceGraphs finance={finance} />}
        {tasks && (
          <>
            <ChartPanel
              title="What is the state of my tasks?"
              empty={states.some((state) => state.value > 0) ? null : 'You have no tasks yet.'}
              emptyAction={<PanelLink to="/dashboard/tasks/assigned-tasks">Open my tasks</PanelLink>}
              summary={taskStateSummary(tasks.by_status)}
            >
              <Donut segments={states} centerLabel="Tasks" />
            </ChartPanel>
            <ChartPanel
              title="How many tasks did I finish each month?"
              caption={SIX_MONTH_CAPTION}
              empty={hasAnyAmount(completed, ['completed']) ? null : 'You finished no tasks in the last 6 months.'}
              emptyAction={<PanelLink to="/dashboard/tasks/assigned-tasks">Open my tasks</PanelLink>}
              summary={countSummary(completed, 'completed', 'task')}
            >
              <ColumnChart columns={monthColumns(completed, ['completed'])} series={COMPLETED} integer showValues />
            </ChartPanel>
          </>
        )}
        {events && (
          <ChartPanel
            title="How many events did I handle each month?"
            caption={SIX_MONTH_CAPTION}
            empty={hasAnyAmount(handled, ['events']) ? null : 'No events you handle in the last 6 months.'}
            emptyAction={<PanelLink to="/dashboard/events/activity-calendar">Open calendar</PanelLink>}
            summary={countSummary(handled, 'events', 'event')}
            className="sm:col-span-2"
          >
            <ColumnChart columns={monthColumns(handled, ['events'])} series={EVENTS} integer showValues />
          </ChartPanel>
        )}
      </div>
    </div>
  );
}
