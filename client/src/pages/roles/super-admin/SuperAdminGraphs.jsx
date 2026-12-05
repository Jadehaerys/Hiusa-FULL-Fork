import { BarList, ColumnChart, Donut, TONE } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import kpiChange from '../../../components/dashboard/kpiChange';
import { ErrorState } from '../../../components/ui';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { getSystemOverview } from '../../../services/systemAdministrationService';
import { applicationsSummary, applicationTotal, approvalsSummary, collegesSummary, monthLabel, organizationsSummary, sumValues } from './superAdminGraphSummaries';

const ORGANIZATIONS_PATH = '/dashboard/super-admin/organizations';
const APPLICATION_SERIES = [
  { key: 'in_review', label: 'In review', tone: 'warning' },
  { key: 'approved', label: 'Approved', tone: 'success' },
  { key: 'not_approved', label: 'Not approved', tone: 'danger' },
];

const fetchGraphs = () => getSystemOverview({ graphs: 1 }).then((data) => data.graphs);

function organizationSegments(counts) {
  return [
    { label: 'Active', value: counts.active, color: '#16A34A' },
    { label: 'Pending', value: counts.pending, color: '#F59E0B' },
    { label: 'Returned', value: counts.returned, color: '#0B8ED0' },
    { label: 'Archived', value: counts.archived, color: '#94A3B8' },
  ];
}

function approvalSegments(counts) {
  return [
    { label: 'Pending', value: counts.pending, color: TONE.warning.fill },
    { label: 'Approved', value: counts.approved, color: TONE.success.fill },
    { label: 'Rejected', value: counts.rejected, color: TONE.danger.fill },
  ];
}

function LoadingGraphs() {
  return (
    <div className="space-y-6">
      <KpiRow label="Key figures">
        {[0, 1, 2, 3].map((key) => <KpiTile key={key} status="loading" />)}
      </KpiRow>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ChartPanel title="Are applications arriving and getting through in the last 6 months?" status="loading" className="sm:col-span-2" />
        <ChartPanel title="How many organizations are in each state?" status="loading" />
        <ChartPanel title="Which colleges have the most active organizations?" status="loading" />
        <ChartPanel title="How did the SAO approvals go in the last 6 months?" status="loading" />
      </div>
    </div>
  );
}

export default function SuperAdminGraphs() {
  const graphs = useOversightBlock(fetchGraphs);

  if (graphs.status === 'loading') return <LoadingGraphs />;
  if (graphs.status === 'error' || !graphs.data) {
    return (
      <div role="alert" className="rounded-card border border-line bg-surface px-4">
        <ErrorState title="Your graphs could not load" description="Check your connection and try again." onRetry={graphs.reload} />
      </div>
    );
  }

  const { organizations_by_status: organizations, colleges_total: collegesTotal, applications_by_month: months, colleges, approvals_by_status: approvals, waiting } = graphs.data;
  const thisMonth = applicationTotal(months.at(-1));
  const lastMonth = applicationTotal(months.at(-2));
  const noApplications = months.every((month) => applicationTotal(month) === 0);

  return (
    <div className="space-y-6">
      <KpiRow label="Key figures">
        <KpiTile label="Active organizations" value={organizations.active} context={`of ${sumValues(organizations)} organizations`} to={`${ORGANIZATIONS_PATH}?status=active`} />
        <KpiTile label="Applications this month" value={thisMonth} change={kpiChange(thisMonth, lastMonth, { higherIsBetter: null })} to="/dashboard/organization-applications" />
        <KpiTile label="Waiting on the SAO" value={waiting} context={waiting === 0 ? 'Nothing waiting' : undefined} to="/dashboard/super-admin?view=overview" />
        <KpiTile label="Colleges" value={collegesTotal} to="/dashboard/super-admin/colleges" />
      </KpiRow>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ChartPanel
          title="Are applications arriving and getting through in the last 6 months?"
          className="sm:col-span-2"
          summary={applicationsSummary(months)}
          empty={noApplications ? 'No organization applications were submitted in the last 6 months.' : null}
        >
          <ColumnChart stacked integer series={APPLICATION_SERIES} columns={months.map((month) => ({ label: monthLabel(month.period), values: month }))} />
        </ChartPanel>

        <ChartPanel
          title="How many organizations are in each state?"
          summary={organizationsSummary(organizations)}
          empty={sumValues(organizations) === 0 ? 'No student organizations are registered yet.' : null}
        >
          <Donut segments={organizationSegments(organizations)} centerLabel="Total" />
        </ChartPanel>

        <ChartPanel
          title="Which colleges have the most active organizations?"
          summary={colleges.length > 0 ? collegesSummary(colleges) : undefined}
          empty={colleges.length === 0 ? 'No college has an active organization yet.' : null}
        >
          <BarList items={colleges.map((college) => ({ label: college.code, title: college.name, value: college.active, tone: 'brand' }))} />
        </ChartPanel>

        <ChartPanel
          title="How did the SAO approvals go in the last 6 months?"
          summary={approvalsSummary(approvals)}
          empty={sumValues(approvals) === 0 ? 'No approval requests reached the SAO in the last 6 months.' : null}
        >
          <Donut segments={approvalSegments(approvals)} centerLabel="Requests" />
        </ChartPanel>
      </div>
    </div>
  );
}
