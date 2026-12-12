import { BarList, ColumnChart, Donut, TONE } from '../../../components/charts';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import PanelLink from '../../../components/dashboard/PanelLink';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import { SIX_MONTH_CAPTION } from '../../../components/dashboard/captions';
import kpiChange, { PARTIAL_MONTH_PERIOD } from '../../../components/dashboard/kpiChange';
import { ErrorState } from '../../../components/ui';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { getSystemOverview } from '../../../services/systemAdministrationService';
import { applicationsSummary, applicationTotal, approvalsSummary, collegesSummary, monthLabel, organizationsSummary, sumValues } from './superAdminGraphSummaries';

const ORGANIZATIONS_PATH = '/dashboard/super-admin/organizations';
const APPLICATIONS_PATH = '/dashboard/organization-applications';
const APPROVALS_PATH = '/dashboard/super-admin/organization-approvals';
const TITLES = {
  applications: 'Are applications arriving and getting through?',
  states: 'How many organizations are in each state?',
  colleges: 'Which colleges have the most active organizations?',
  approvals: 'How did the SAO approvals go?',
};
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
        <ChartPanel title={TITLES.applications} status="loading" className="sm:col-span-2" />
        <ChartPanel title={TITLES.states} status="loading" />
        <ChartPanel title={TITLES.colleges} status="loading" />
        <ChartPanel title={TITLES.approvals} status="loading" />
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
        <ErrorState title="Your visualizations could not load" description="Check your connection and try again." onRetry={graphs.reload} />
      </div>
    );
  }

  const { organizations_by_status: organizations, colleges_total: collegesTotal, applications_by_month: months, colleges, approvals_by_status: approvals, waiting } = graphs.data;
  const thisMonth = applicationTotal(months.at(-1));
  const lastMonth = applicationTotal(months.at(-2));
  const noApplications = months.every((month) => applicationTotal(month) === 0);
  // The graphs data does not split applications by stage, so any application still in review sends the SAO to the
  // applications page; otherwise what waits is approval requests, and the queue for those is the better first stop.
  const applicationsInReview = months.reduce((total, month) => total + month.in_review, 0);
  const leading = colleges[0];

  return (
    <div className="space-y-6">
      <KpiRow label="Key figures">
        <KpiTile
          label="Waiting on the SAO"
          value={waiting}
          context={waiting === 0 ? 'Nothing waiting' : 'applications and approvals'}
          to={applicationsInReview > 0 ? APPLICATIONS_PATH : APPROVALS_PATH}
        />
        <KpiTile label="Active organizations" value={organizations.active} context={`of ${sumValues(organizations)} organizations`} to={`${ORGANIZATIONS_PATH}?status=active`} />
        <KpiTile label="Applications this month" value={thisMonth} change={kpiChange(thisMonth, lastMonth, { higherIsBetter: null, period: PARTIAL_MONTH_PERIOD })} to={APPLICATIONS_PATH} />
        <KpiTile label="Colleges" value={collegesTotal} context={leading ? `${leading.code} leads, ${leading.active} active` : 'No active organizations yet'} to="/dashboard/super-admin/colleges" />
      </KpiRow>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ChartPanel
          title={TITLES.applications}
          caption={SIX_MONTH_CAPTION}
          className="sm:col-span-2"
          summary={applicationsSummary(months)}
          empty={noApplications ? 'No organization applications were submitted in the last 6 months.' : null}
          emptyAction={<PanelLink to="/dashboard/organization-applications">Open applications</PanelLink>}
        >
          <ColumnChart stacked integer series={APPLICATION_SERIES} columns={months.map((month) => ({ label: monthLabel(month.period), values: month }))} />
        </ChartPanel>

        <ChartPanel
          title={TITLES.states}
          summary={organizationsSummary(organizations)}
          empty={sumValues(organizations) === 0 ? 'No student organizations are registered yet.' : null}
        >
          <Donut segments={organizationSegments(organizations)} centerLabel="Organizations" />
        </ChartPanel>

        <ChartPanel
          title={TITLES.approvals}
          caption={SIX_MONTH_CAPTION}
          summary={approvalsSummary(approvals)}
          empty={sumValues(approvals) === 0 ? 'No approval requests reached the SAO in the last 6 months.' : null}
          emptyAction={<PanelLink to="/dashboard/super-admin/organization-approvals">Open approvals</PanelLink>}
        >
          <Donut segments={approvalSegments(approvals)} centerLabel="Requests" />
        </ChartPanel>

        <ChartPanel
          title={TITLES.colleges}
          className="sm:col-span-2"
          summary={colleges.length > 0 ? collegesSummary(colleges) : undefined}
          empty={colleges.length === 0 ? 'No college has an active organization yet.' : null}
        >
          <BarList items={colleges.map((college) => ({ label: college.code, title: college.name, value: college.active, tone: 'brand' }))} />
        </ChartPanel>
      </div>
    </div>
  );
}
