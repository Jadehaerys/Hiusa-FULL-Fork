import { useCallback, useMemo } from 'react';
import { ColumnChart, Donut, Meter } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import PanelLink from '../../../components/dashboard/PanelLink';
import { SIX_MONTH_CAPTION } from '../../../components/dashboard/captions';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import kpiChange, { PARTIAL_MONTH_PERIOD } from '../../../components/dashboard/kpiChange';
import { ErrorState } from '../../../components/ui';
import useActiveSubAccount from '../../../hooks/useActiveSubAccount';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { peso } from '../../../lib/format';
import { getCollegeDashboard } from '../../../services/collegeOrganizationService';
import { formatDisplayText } from '../../../utils/displayText.js';
import {
  eventsSummary,
  monthLabel,
  spendingRows,
  spendingSummary,
  standingCounts,
  standingSummary,
  waitingPath,
  waitingSegments,
  waitingContext,
  waitingSummary,
  waitingTotal,
} from './collegeGraphData';

const APPROVALS_PATH = '/dashboard/department-head/approvals';
const APPLICATIONS_PATH = '/dashboard/organization-applications';

const TITLES = {
  standing: 'Are my organizations in good standing?',
  events: 'How many events did the college hold each month?',
  spending: 'Which organizations are spending their approved budget?',
  waiting: 'What is waiting on me?',
};

const noun = (total) => (total === 1 ? 'organization' : 'organizations');

// The dean's Visualization view, and the one office staff share: the same college numbers the Overview shows, drawn as
// charts. One request feeds every tile and panel, so a failure is one error for the whole view.
export default function CollegeGraphs() {
  const { subAccountId } = useActiveSubAccount();
  const scope = useMemo(() => (subAccountId ? { organization_id: subAccountId } : {}), [subAccountId]);
  const fetchGraphs = useCallback(() => getCollegeDashboard({ ...scope, graphs: 1 }).then((response) => response.data), [scope]);
  const { status, data, reload } = useOversightBlock(fetchGraphs);

  const organizations = useMemo(() => data?.organizations ?? [], [data]);
  const current = useMemo(() => organizations.filter((organization) => organization.lifecycle_status !== 'archived'), [organizations]);
  const events = data?.graphs?.events_by_month ?? [];
  const waitingByKind = data?.graphs?.waiting_by_kind ?? {};

  if (status === 'error') {
    return (
      <div role="alert" className="rounded-card border border-line bg-surface px-4">
        <ErrorState title="Your visualizations could not load" description="Check your connection and try again." onRetry={reload} />
      </div>
    );
  }

  const loading = status !== 'ready';
  const standing = standingCounts(organizations);
  const thisMonth = events[events.length - 1];
  const lastMonth = events[events.length - 2];
  const spending = spendingRows(current);
  const waiting = waitingSegments(waitingByKind);
  const waitingCount = waitingTotal(waitingByKind);
  const spentTotal = current.reduce((total, organization) => total + organization.budget_spent, 0);
  const approvedTotal = current.reduce((total, organization) => total + organization.budget_allocated, 0);
  const panelStatus = loading ? 'loading' : 'ready';

  return (
    <>
      <KpiRow label="College figures">
        <KpiTile
          label="Waiting on you"
          status={panelStatus}
          value={waitingCount}
          context={waitingContext(waiting)}
          to={waitingPath(waitingByKind, APPROVALS_PATH, APPLICATIONS_PATH)}
        />
        <KpiTile
          label="Spent of approved budget"
          status={panelStatus}
          value={peso(spentTotal)}
          context={`of ${peso(approvedTotal)} approved${approvedTotal > 0 ? `, ${Math.round((spentTotal / approvedTotal) * 100)}%` : ''}`}
          to="/dashboard/finance/budget-allocation"
        />
        <KpiTile
          label="Active organizations"
          status={panelStatus}
          value={current.filter((organization) => organization.lifecycle_status === 'active').length}
          context={`of ${current.length} ${noun(current.length)}`}
          to="/dashboard/department-head/organizations"
        />
        <KpiTile
          label="Events this month"
          status={panelStatus}
          value={thisMonth?.events ?? 0}
          change={kpiChange(thisMonth?.events, lastMonth?.events, { higherIsBetter: null, period: PARTIAL_MONTH_PERIOD })}
          to="/dashboard/events"
        />
      </KpiRow>

      <div className="grid grid-cols-1 gap-4 sm:grid-flow-dense sm:grid-cols-2">
        <ChartPanel
          title={TITLES.waiting}
          status={panelStatus}
          empty={waitingCount === 0 ? 'Nothing is waiting on you.' : null}
          summary={waitingCount > 0 ? waitingSummary(waiting) : undefined}
        >
          <Donut segments={waiting} centerLabel="Waiting" />
        </ChartPanel>

        <ChartPanel
          title={TITLES.spending}
          status={panelStatus}
          className="sm:col-span-2"
          empty={spending.length === 0 ? 'No organization has an approved budget yet.' : null}
          summary={spending.length > 0 ? spendingSummary(spending) : undefined}
        >
          <ul className={`grid gap-x-8 gap-y-4 ${spending.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {spending.map((row) => (
              <li key={row.id}><Meter label={formatDisplayText(row.label)} value={row.spent} limit={row.allocated} format={peso} /></li>
            ))}
          </ul>
        </ChartPanel>

        <ChartPanel
          title={TITLES.events}
          caption={SIX_MONTH_CAPTION}
          status={panelStatus}
          className="sm:col-span-2"
          empty={events.every((row) => row.events === 0) ? 'No approved events were held in the last 6 months.' : null}
          emptyAction={<PanelLink to="/dashboard/events">Open calendar</PanelLink>}
          summary={events.length > 0 ? eventsSummary(events) : undefined}
        >
          <ColumnChart
            columns={events.map((row) => ({ label: monthLabel(row.period), values: { events: row.events } }))}
            series={[{ key: 'events', label: 'Events', tone: 'brand' }]}
            integer
            showValues
          />
        </ChartPanel>

        <ChartPanel
          title={TITLES.standing}
          status={panelStatus}
          empty={organizations.length === 0 ? 'No student organizations in this college yet.' : null}
          summary={organizations.length > 0 ? standingSummary(standing) : undefined}
        >
          <Donut segments={standing} centerLabel="Total" />
        </ChartPanel>
      </div>
    </>
  );
}
