import { useCallback, useMemo } from 'react';
import { getApprovalRequests } from '../../../services/approvalService';
import { getCollegeDashboard } from '../../../services/collegeOrganizationService';
import { getOrganizationApplications } from '../../../services/organizationApplicationService';
import { listMeta, unwrapList } from '../../../services/pagination';
import { LinkRow, ListBlock, MetricCard, MetricRow } from '../../../components/dashboard/OversightBlocks';
import { Button, EmptyState, StatusBadge } from '../../../components/ui';
import useActiveSubAccount from '../../../hooks/useActiveSubAccount';
import useOversightBlock from '../../../hooks/useOversightBlock';
import { formatDisplayText } from '../../../utils/displayText.js';

const APPROVALS_PATH = '/dashboard/department-head/approvals';
const APPLICATIONS_PATH = '/dashboard/organization-applications';
const ORGANIZATIONS_PATH = '/dashboard/department-head/organizations';
const LISTED_APPROVALS = 5;
const LISTED_ORGANIZATIONS = 8;
const TYPE_LABEL = { event: 'Event', budget: 'Budget', election: 'Election', announcement: 'Announcement', payment: 'Payment', financial_report: 'Financial report' };

const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });

function waitingFor(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (!Number.isFinite(days)) return null;
  if (days < 1) return 'today';
  return days === 1 ? '1 day' : `${days} days`;
}

function problemsOf(organization) {
  return [
    organization.report_overdue && { label: 'Report overdue', tone: 'danger' },
    organization.returned_items > 0 && { label: organization.returned_items === 1 ? 'Returned item' : `${organization.returned_items} returned items`, tone: 'warning' },
    organization.lifecycle_status === 'active' && !organization.is_active && { label: 'Inactive', tone: 'neutral' },
    organization.needs_administrator && { label: 'No administrator', tone: 'warning' },
  ].filter(Boolean);
}

function combined(...blocks) {
  if (blocks.some((block) => block.status === 'error')) return 'error';
  return blocks.every((block) => block.status === 'ready') ? 'ready' : 'loading';
}

// What the dean and the dean's office staff open first: what waits on them, then how the college's organizations stand.
// Money here is read only and counts approved budgets alone.
export default function CollegeOversightHome() {
  const { subAccountId } = useActiveSubAccount();
  const scope = useMemo(() => (subAccountId ? { organization_id: subAccountId } : {}), [subAccountId]);

  const fetchDashboard = useCallback(() => getCollegeDashboard(scope).then((response) => response.data), [scope]);
  const fetchApprovals = useCallback(() => getApprovalRequests({ status: 'pending', sort: 'oldest', per_page: LISTED_APPROVALS, ...scope })
    .then((response) => ({ rows: unwrapList(response.data), total: listMeta(response.data).total })), [scope]);
  const fetchApplications = useCallback(() => getOrganizationApplications({ status: 'pending_dean', per_page: 100 })
    .then((response) => {
      const submitted = unwrapList(response.data).map((application) => application.submitted_at).filter(Boolean).sort();
      return { total: Number(response.data?.counts?.pending_dean ?? 0), oldest: submitted[0] ?? null };
    }), []);

  const dashboard = useOversightBlock(fetchDashboard);
  const approvals = useOversightBlock(fetchApprovals);
  const applications = useOversightBlock(fetchApplications);

  const waitingStatus = combined(approvals, applications);
  const reloadWaiting = () => { approvals.reload(); applications.reload(); };
  const waitingCount = waitingStatus === 'ready' ? approvals.data.total + applications.data.total : 0;
  const oldestWaiting = waitingStatus === 'ready'
    ? [approvals.data.rows[0]?.requested_at, applications.data.oldest].filter(Boolean).sort()[0] ?? null
    : null;

  const organizations = useMemo(() => (dashboard.data?.organizations ?? []).filter((organization) => organization.lifecycle_status !== 'archived'), [dashboard.data]);
  const named = useMemo(() => Object.fromEntries(organizations.map((organization) => [organization.id, organization.acronym || organization.name])), [organizations]);
  const withProblems = organizations.filter((organization) => problemsOf(organization).length > 0).length;
  const allocated = organizations.reduce((sum, organization) => sum + organization.budget_allocated, 0);
  const spent = organizations.reduce((sum, organization) => sum + organization.budget_spent, 0);
  const week = dashboard.data?.events_this_week;
  const listed = [...organizations].sort((a, b) => problemsOf(b).length - problemsOf(a).length).slice(0, LISTED_ORGANIZATIONS);
  const age = oldestWaiting ? waitingFor(oldestWaiting) : null;

  return (
    <>
      <MetricRow label="College overview">
        <MetricCard
          label="Waiting on you"
          status={waitingStatus}
          value={waitingCount}
          context={waitingCount > 0 && age ? `Oldest waiting ${age}` : undefined}
          to={approvals.data?.total > 0 || applications.data?.total === 0 ? APPROVALS_PATH : APPLICATIONS_PATH}
          onRetry={reloadWaiting}
        />
        <MetricCard
          label="Organizations to check"
          status={dashboard.status}
          value={withProblems}
          context={`of ${organizations.length} ${organizations.length === 1 ? 'organization' : 'organizations'}`}
          to={ORGANIZATIONS_PATH}
          onRetry={dashboard.reload}
        />
        <MetricCard
          label="Events this week"
          status={dashboard.status}
          value={week?.total ?? 0}
          context={week?.next?.[0] ? `Next: ${formatDisplayText(week.next[0].title)}` : undefined}
          to="/dashboard/events"
          onRetry={dashboard.reload}
        />
        <MetricCard
          label="Spent of approved budget"
          status={dashboard.status}
          value={peso.format(spent)}
          context={`of ${peso.format(allocated)} approved`}
          to="/dashboard/finance/budget-allocation"
          onRetry={dashboard.reload}
        />
      </MetricRow>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ListBlock
          id="college-waiting"
          title="Waiting on you"
          status={waitingStatus}
          onRetry={reloadWaiting}
          errorTitle="Your approvals could not load"
          footer={waitingCount > 0 ? { to: APPROVALS_PATH, label: 'All approvals' } : null}
          empty={waitingCount === 0 ? <EmptyState title="Nothing is waiting on you" description="Applications and approval requests from the college's organizations show here as they arrive." /> : null}
        >
          <ul className="divide-y divide-line-soft">
            {applications.data?.total > 0 && (
              <LinkRow to={APPLICATIONS_PATH}>
                <p className="text-sm font-medium text-ink">{applications.data.total} {applications.data.total === 1 ? 'application' : 'applications'} to review</p>
                {applications.data.oldest && <p className="text-xs text-ink-muted">Oldest waiting {waitingFor(applications.data.oldest)}</p>}
              </LinkRow>
            )}
            {approvals.data?.rows.map((request) => (
              <LinkRow key={request.id} to={APPROVALS_PATH}>
                <p className="truncate text-sm font-medium text-ink">{formatDisplayText(request.title)}</p>
                <p className="truncate text-xs text-ink-muted">
                  {[named[request.organization_id], TYPE_LABEL[request.entity_type] ?? request.entity_type, `waiting ${waitingFor(request.requested_at)}`].filter(Boolean).join(' · ')}
                </p>
              </LinkRow>
            ))}
          </ul>
        </ListBlock>
        <ListBlock
          id="college-organizations"
          title="Your organizations"
          status={dashboard.status}
          onRetry={dashboard.reload}
          errorTitle="Your organizations could not load"
          footer={organizations.length > 0 ? { to: ORGANIZATIONS_PATH, label: 'All organizations' } : null}
          empty={organizations.length === 0 ? (
            <EmptyState
              title="No student organizations yet"
              description="Allow a student to apply. Their application comes to you for review."
              action={<Button variant="secondary" to="/dashboard/department-head/people">Allow a student to apply</Button>}
            />
          ) : null}
        >
          <ul className="divide-y divide-line-soft">
            {listed.map((organization) => (
              <LinkRow
                key={organization.id}
                to={`/dashboard/department-head/org/${organization.id}`}
                figure={<span className="shrink-0 text-right text-xs tabular-nums text-ink-muted">{organization.budget_allocated > 0 ? `${peso.format(organization.budget_spent)} of ${peso.format(organization.budget_allocated)}` : 'No approved budget'}</span>}
              >
                <p className="truncate text-sm font-medium text-ink">{formatDisplayText(organization.name)}</p>
                {problemsOf(organization).length > 0 && (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {problemsOf(organization).map((problem) => <StatusBadge key={problem.label} label={problem.label} tone={problem.tone} />)}
                  </span>
                )}
              </LinkRow>
            ))}
          </ul>
        </ListBlock>
      </div>
    </>
  );
}
