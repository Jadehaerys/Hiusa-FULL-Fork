import { useCallback, useEffect, useState } from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getStudentFeed } from '../../../services/studentFeedService';
import { getInvoices } from '../../../services/financeService';
import { getOrders } from '../../../services/orderService';
import { getApiErrorMessage } from '../../../utils/apiError';
import { Button, ErrorState, Skeleton, StatusBadge } from '../../../components/ui';
import { formatDisplayText } from '../../../utils/displayText.js';
import { peso } from '../../../lib/format';
import { viewsClosedSemester } from '../../../utils/academicPeriodStore';
import DashboardViewSwitch from '../../../components/dashboard/DashboardViewSwitch';
import PageHeader from '../../../components/ui/PageHeader';
import useDashboardView from '../../../components/dashboard/useDashboardView';
import StudentGraphs from './StudentGraphs';

const LIST_LIMIT = 3;
// Announcements share the feed with events and elections, so ask for a full page to still find three of them.
const FEED_PAGE_SIZE = 20;
const ORDER_RANK = { pending: 0, paid: 0, claimed: 1 };

function formatShortDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);

async function loadFees() {
  const response = await getInvoices();
  const invoices = Array.isArray(response.data) ? response.data : [];
  return {
    owed: sum(invoices, 'remaining_balance'),
    paid: sum(invoices, 'amount_paid'),
    unpaidCount: invoices.filter((invoice) => Number(invoice.remaining_balance) > 0.005).length,
  };
}

async function loadOrders() {
  const response = await getOrders();
  const rows = Array.isArray(response.data?.data) ? response.data.data : [];
  return rows
    .filter((order) => order.status in ORDER_RANK)
    .sort((a, b) => ORDER_RANK[a.status] - ORDER_RANK[b.status])
    .slice(0, LIST_LIMIT);
}

async function loadFeed() {
  const response = await getStudentFeed(1, FEED_PAGE_SIZE);
  const items = Array.isArray(response.items) ? response.items : [];
  const events = Array.isArray(response.sidebar?.upcoming_events) ? response.sidebar.upcoming_events : [];
  return {
    election: response.sidebar?.active_election ?? null,
    events: events.slice(0, LIST_LIMIT),
    announcements: items.filter((item) => item.type === 'announcement').slice(0, LIST_LIMIT),
  };
}

// One request per source, so a failing request names only the blocks it feeds and retries only those.
function useBlock(load, failure) {
  const [result, setResult] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => { if (current) setResult({ status: 'ready', data }); },
      (error) => { if (current) setResult({ status: 'error', message: getApiErrorMessage(error, failure) }); },
    );
    return () => { current = false; };
  }, [load, failure, attempt]);

  const retry = useCallback(() => {
    setResult({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);
  return [result, retry];
}

function BlockLoading({ label, lines = 2 }) {
  return (
    <div role="status" className="space-y-2">
      {Array.from({ length: lines }, (_, index) => <Skeleton key={index} className={index === 0 ? 'h-5 w-2/3' : 'h-3 w-1/2'} />)}
      <span className="sr-only">Loading {label}</span>
    </div>
  );
}

function BlockError({ title, message, onRetry }) {
  return <ErrorState title={title} description={message} onRetry={onRetry} className="py-1!" />;
}

function MetricCard({ label, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-card border border-line bg-surface p-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      {children}
    </div>
  );
}

function FeeCards({ fees, retry }) {
  if (fees.status !== 'ready') {
    return ['Fees owed', 'Fees paid'].map((label) => (
      <MetricCard key={label} label={label}>
        {fees.status === 'loading'
          ? <BlockLoading label={label.toLowerCase()} />
          : <BlockError title={`Could not load ${label.toLowerCase()}`} message={fees.message} onRetry={retry} />}
      </MetricCard>
    ));
  }
  const { owed, paid, unpaidCount } = fees.data;
  return (
    <>
      <MetricCard label="Fees owed">
        <p className="text-2xl font-semibold tabular-nums text-ink">{peso(owed)}</p>
        <p className="text-xs text-ink-muted">{owed > 0 ? `${unpaidCount} unpaid ${unpaidCount === 1 ? 'invoice' : 'invoices'}` : 'Nothing owed'}</p>
        {owed > 0 && <Button to="/dashboard/finance/statement-of-account" variant="secondary" className="mt-auto w-full sm:w-auto sm:self-start">Pay fees</Button>}
      </MetricCard>
      <MetricCard label="Fees paid">
        <p className="text-2xl font-semibold tabular-nums text-ink">{peso(paid)}</p>
        <p className="text-xs text-ink-muted">{paid > 0 ? 'Approved payments' : 'No payments yet'}</p>
      </MetricCard>
    </>
  );
}

function ElectionCard({ feed, retry }) {
  const election = feed.status === 'ready' ? feed.data.election : null;
  return (
    <MetricCard label="Election">
      {feed.status === 'loading' && <BlockLoading label="election" />}
      {feed.status === 'error' && <BlockError title="Could not load the election" message={feed.message} onRetry={retry} />}
      {feed.status === 'ready' && !election && (
        <>
          <p className="text-base font-semibold text-ink">No election is open</p>
          <p className="text-xs text-ink-muted">Voting shows here when your organization holds one.</p>
        </>
      )}
      {election && (
        <>
          <p className="line-clamp-2 text-base font-semibold text-ink">{formatDisplayText(election.title)}</p>
          {election.end_time && <p className="text-xs text-ink-muted">Voting closes {formatShortDate(election.end_time)}</p>}
          {election.has_voted
            ? <p className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-success-strong"><ShieldCheck size={16} aria-hidden="true" /> Vote submitted</p>
            : <Button to={`/elections/${election.id}/vote`} className="mt-auto w-full sm:w-auto sm:self-start">Cast vote</Button>}
        </>
      )}
    </MetricCard>
  );
}

function OrderRow({ order }) {
  const ready = order.status === 'paid';
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{formatDisplayText(order.merchandise?.name) || 'Unavailable item'}</p>
        <p className="mt-0.5 text-xs text-ink-muted">{order.quantity} x {peso(Number(order.total_price) / Math.max(Number(order.quantity) || 1, 1))}</p>
        {ready && order.claim_token && <p className="mt-1 break-all font-mono text-sm font-semibold text-ink">Claim token {order.claim_token}</p>}
      </div>
      <StatusBadge status={order.status} label={ready ? 'Ready to claim' : undefined} />
    </li>
  );
}

const MORE_LINK = 'mt-1 inline-flex min-h-11 items-center gap-1 rounded-control text-sm font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800';

function OrdersSection({ orders, retry }) {
  return (
    <section aria-labelledby="student-orders-title" className="min-w-0 rounded-card border border-line bg-surface p-4">
      <h2 id="student-orders-title" className="text-sm font-semibold text-ink">Your orders</h2>
      <div className="mt-3">
        {orders.status === 'loading' && <BlockLoading label="orders" lines={3} />}
        {orders.status === 'error' && <BlockError title="Could not load your orders" message={orders.message} onRetry={retry} />}
        {orders.status === 'ready' && orders.data.length === 0 && <p className="py-2 text-sm text-ink-muted">You have no merchandise orders yet.</p>}
        {orders.status === 'ready' && orders.data.length > 0 && <ul className="divide-y divide-line-soft">{orders.data.map((order) => <OrderRow key={order.id} order={order} />)}</ul>}
      </div>
      <Link to="/dashboard/merchandise/my-orders" className={MORE_LINK}>All my orders <ChevronRight size={14} aria-hidden="true" /></Link>
    </section>
  );
}

function FeedGroup({ title, feed, retry, emptyText, link, rows }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-ink-muted">{title}</h3>
      <div className="mt-2">
        {feed.status === 'loading' && <BlockLoading label={title.toLowerCase()} lines={3} />}
        {feed.status === 'error' && <BlockError title={`Could not load ${title.toLowerCase()}`} message={feed.message} onRetry={retry} />}
        {feed.status === 'ready' && rows.length === 0 && <p className="py-2 text-sm text-ink-muted">{emptyText}</p>}
        {feed.status === 'ready' && rows.length > 0 && <ul className="divide-y divide-line-soft">{rows}</ul>}
      </div>
      <Link to={link.to} className={MORE_LINK}>{link.label} <ChevronRight size={14} aria-hidden="true" /></Link>
    </div>
  );
}

function OrganizationSection({ feed, retry }) {
  const data = feed.status === 'ready' ? feed.data : { events: [], announcements: [] };
  const eventRows = data.events.map((event) => (
    <li key={event.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <span className="w-14 shrink-0 text-xs font-medium text-ink-muted-strong">{formatShortDate(event.start_time)}</span>
      <div className="min-w-0">
        <p className="line-clamp-2 text-sm font-medium text-ink">{formatDisplayText(event.title)}</p>
        {event.location && <p className="mt-0.5 truncate text-xs text-ink-muted">{event.location}</p>}
      </div>
    </li>
  ));
  const announcementRows = data.announcements.map((item) => (
    <li key={item.key} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
      <span className="w-14 shrink-0 text-xs font-medium text-ink-muted-strong">{formatShortDate(item.data.published_at ?? item.data.created_at)}</span>
      <p className="line-clamp-2 min-w-0 text-sm font-medium text-ink">{formatDisplayText(item.data.title)}</p>
      {item.data.is_important && <StatusBadge tone="warning" label="Important" className="ml-auto shrink-0" />}
    </li>
  ));

  return (
    <section aria-labelledby="student-organization-title" className="min-w-0 space-y-4 rounded-card border border-line bg-surface p-4">
      <h2 id="student-organization-title" className="text-sm font-semibold text-ink">From your organization</h2>
      <FeedGroup title="Next events" feed={feed} retry={retry} rows={eventRows} emptyText="No upcoming events yet." link={{ to: '/dashboard/events/activity-calendar', label: 'Open activity calendar' }} />
      <FeedGroup title="Latest announcements" feed={feed} retry={retry} rows={announcementRows} emptyText="No announcements yet." link={{ to: '/dashboard/announcements/view-announcements', label: 'All announcements' }} />
    </section>
  );
}

function CurrentSemesterHome() {
  const [fees, retryFees] = useBlock(loadFees, 'Unable to load your fees.');
  const [orders, retryOrders] = useBlock(loadOrders, 'Unable to load your orders.');
  const [feed, retryFeed] = useBlock(loadFeed, 'Unable to load your organization.');

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      <section aria-label="Your account at a glance" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FeeCards fees={fees} retry={retryFees} />
        <ElectionCard feed={feed} retry={retryFeed} />
      </section>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <OrdersSection orders={orders} retry={retryOrders} />
        <OrganizationSection feed={feed} retry={retryFeed} />
      </div>
    </div>
  );
}

// The fees, the voting card and the lists are all about the current semester, so a closed semester gets a plain
// notice and the read-only pages instead of actions the student can no longer take.
function ClosedSemesterHome() {
  return (
    <div className="w-full space-y-4">
      <section aria-labelledby="student-closed-title" className="rounded-card border border-line bg-surface p-4 sm:p-5">
        <h2 id="student-closed-title" className="text-base font-semibold text-ink">You are viewing a closed semester</h2>
        <p className="mt-1 max-w-prose text-sm text-ink-muted-strong">This semester is read only. Use Back to current semester above to see what needs you now.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button to="/dashboard/events/activity-calendar" variant="secondary">Activity calendar</Button>
          <Button to="/dashboard/elections/election-results" variant="secondary">Election results</Button>
        </div>
      </section>
    </div>
  );
}

function StudentCurrentHome() {
  const [view, setView] = useDashboardView();
  return (
    <div className="w-full space-y-4 sm:space-y-5">
      <PageHeader actions={<DashboardViewSwitch value={view} onChange={setView} />} actionsClassName="w-full sm:w-auto" />
      {view === 'visualization' ? <StudentGraphs /> : <CurrentSemesterHome />}
    </div>
  );
}

export default function StudentHomePage() {
  return viewsClosedSemester('STUDENT') ? <ClosedSemesterHome /> : <StudentCurrentHome />;
}
