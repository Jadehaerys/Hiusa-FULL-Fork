import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getBriefing } from '../../../services/dashboardService';
import { getElections } from '../../../services/electionService';
import { getActiveAcademicPeriod, getSystemAgency } from '../../../services/systemAdministrationService';
import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import PageHeader from '../../../components/ui/PageHeader';
import { ListBlock, MetricCard, MetricRow } from '../../../components/dashboard/OversightBlocks';
import ReviewInbox from '../../../components/dashboard/ReviewInbox';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import { buildReviewAreas } from '../../../components/dashboard/reviewQueues';
import { ProcessTracker } from '../../../components/process';
import { Button, Skeleton } from '../../../components/ui';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { unwrapList } from '../../../services/pagination';
import SuperAdminGraphs from './SuperAdminGraphs';

const ORGANIZATIONS_PATH = '/dashboard/super-admin/organizations';
const LIFECYCLE_CARDS = [
  ['active', 'Active organizations'],
  ['pending', 'Pending review'],
  ['returned', 'Returned'],
  ['archived', 'Archived'],
];

const fetchBriefing = () => getBriefing().then((response) => response.data);
const fetchAgency = () => getSystemAgency({ summary: 1 });
const fetchSemester = () => getActiveAcademicPeriod();
const fetchElections = () => getElections().then(unwrapList);

// The financial report deadline is one date for every organization, so an organization is overdue only once it has passed.
function overdueReports(attention = []) {
  const overdue = attention.filter((item) => item.type === 'financial_report_due' && item.due_at && new Date(item.due_at).getTime() < Date.now());
  return Math.max(overdue.length, ...overdue.map((item) => item.type_total ?? 0));
}

function semesterLabel(period) {
  if (!period) return 'None active';
  return `${period.number === 1 ? '1st' : '2nd'} Semester, AY ${period.academic_year?.label ?? ''}`.trim();
}

function electionLabel(elections) {
  const live = elections.filter((election) => !election.cancelled_at);
  const open = live.filter((election) => election.status === 'active').length;
  const upcoming = live.filter((election) => election.status === 'upcoming').length;
  if (open === 0 && upcoming === 0) return 'None open or upcoming';
  return [open > 0 && `${open} open`, upcoming > 0 && `${upcoming} upcoming`].filter(Boolean).join(', ');
}

// Each state row keeps its own loading and error, and its figure links to the page that holds the thing.
function StateRow({ label, block, to, text }) {
  return (
    <li>
      <div className="flex min-h-14 items-center gap-3 py-2.5">
        <span className="min-w-0 flex-1 text-sm font-medium text-ink">{label}</span>
        {block.status === 'loading' && <Skeleton className="h-4 w-28" />}
        {block.status === 'error' && <Button variant="secondary" size="sm" onClick={block.reload} aria-label={`Try loading ${label} again`}>Try again</Button>}
        {block.status === 'ready' && (
          <Link to={to} className="inline-flex min-h-11 items-center gap-1 rounded-control text-sm font-semibold text-brand-700 hover:underline">
            {text(block.data)}
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </li>
  );
}

function SuperAdminOverview() {
  const briefing = useOversightBlock(fetchBriefing);
  const agency = useOversightBlock(fetchAgency);
  const semester = useOversightBlock(fetchSemester);
  const elections = useOversightBlock(fetchElections);

  const byStatus = agency.data?.totals?.by_lifecycle_status ?? {};
  const areas = buildReviewAreas(briefing.data?.attention).filter((area) => area.key !== 'reports-overdue');
  const overdue = { ...briefing, data: briefing.data ? overdueReports(briefing.data.attention) : null };

  return (
    <div className="w-full space-y-6">
      <ProcessTracker />
      <MetricRow label="Organizations by status">
        {LIFECYCLE_CARDS.map(([status, label]) => (
          <MetricCard key={status} label={label} status={agency.status} value={byStatus[status] ?? 0} to={`${ORGANIZATIONS_PATH}?status=${status}`} onRetry={agency.reload} />
        ))}
      </MetricRow>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ListBlock id="sao-needs-action" title="Needs your action" status={briefing.status} onRetry={briefing.reload} errorTitle="Your review queues could not load">
          <ReviewInbox areas={areas} />
        </ListBlock>
        <ListBlock id="sao-state" title="Where things stand" status="ready">
          <ul className="divide-y divide-line-soft">
            <StateRow label="Active semester" block={semester} to="/dashboard/super-admin/academic-years" text={semesterLabel} />
            <StateRow label="Elections" block={elections} to="/dashboard/elections/election-results" text={electionLabel} />
            <StateRow label="Colleges" block={agency} to="/dashboard/super-admin/colleges" text={(data) => String(data?.totals?.colleges ?? 0)} />
            <StateRow label="Organizations with overdue financial reports" block={overdue} to="/dashboard/super-admin/compliance?tab=financial" text={(count) => (count === 0 ? 'None overdue' : String(count))} />
          </ul>
        </ListBlock>
      </div>
    </div>
  );
}

export default function SuperAdminHomePage() {
  const [view, setView] = useDashboardView();

  return (
    <div className="w-full space-y-6">
      <PageHeader actions={<DashboardViewSwitch value={view} onChange={setView} />} actionsClassName="w-full sm:w-auto" />
      {view === 'visualization' ? <SuperAdminGraphs /> : <SuperAdminOverview />}
    </div>
  );
}
