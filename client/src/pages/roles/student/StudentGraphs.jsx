import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getStudentFeed } from '../../../services/studentFeedService';
import { getInvoices } from '../../../services/financeService';
import { getPersonalAttendance } from '../../../services/eventService';
import { Button } from '../../../components/ui';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import { SIX_MONTH_CAPTION } from '../../../components/dashboard/captions';
import kpiChange from '../../../components/dashboard/kpiChange';
import { ColumnChart, Meter } from '../../../components/charts';
import { formatDisplayText } from '../../../utils/displayText.js';
import { peso } from '../../../lib/format';
import { attendanceSummary, feesSummary, formatCloseDate, hasAttendance, monthLabel, monthlyRates, monthsSummary } from './studentGraphsModel';

const FEED_PAGE_SIZE = 20;

const sum = (rows, field) => rows.reduce((total, row) => total + (Number(row[field]) || 0), 0);

async function loadFees() {
  const response = await getInvoices();
  const invoices = Array.isArray(response.data) ? response.data : [];
  return { owed: sum(invoices, 'remaining_balance'), paid: sum(invoices, 'amount_paid') };
}

async function loadAttendance() {
  const response = await getPersonalAttendance({ graphs: 1, per_page: 1 });
  const summary = response.data?.summary ?? {};
  return {
    attended: Number(summary.attended) || 0,
    missed: Number(summary.missed) || 0,
    rate: summary.rate ?? null,
    byMonth: Array.isArray(response.data?.graphs?.by_month) ? response.data.graphs.by_month : [],
  };
}

async function loadElection() {
  const response = await getStudentFeed(1, FEED_PAGE_SIZE);
  return response.sidebar?.active_election ?? null;
}

// One request per source, so a failing request leaves the other panels working and retries only its own.
function useBlock(load) {
  const [result, setResult] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => { if (current) setResult({ status: 'ready', data }); },
      () => { if (current) setResult({ status: 'error' }); },
    );
    return () => { current = false; };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setResult({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);
  return [result, retry];
}

const percentText = (value) => `${value}%`;
const pointsText = (value) => `${value} pts`;

function feesTile(fees, retry) {
  if (fees.status !== 'ready') return { status: fees.status, onRetry: retry };
  const { owed, paid } = fees.data;
  return {
    value: peso(owed),
    context: paid + owed > 0 ? `${peso(paid)} paid of ${peso(paid + owed)} charged` : 'No fees charged',
  };
}

// The rate moved by points, never a percent of a percent. With no earlier month to compare, a line says what the rate is made of.
function attendanceTile(attendance, retry) {
  if (attendance.status !== 'ready') return { status: attendance.status, onRetry: retry };
  const { rate, attended, missed, byMonth } = attendance.data;
  const rates = monthlyRates(byMonth);
  const change = rates ? kpiChange(rates.current, rates.previous, { format: pointsText, absolute: true }) : {};
  return {
    value: rate === null ? 'No events yet' : percentText(rate),
    change,
    context: change.delta ? undefined : (rate === null ? 'No attendance recorded yet' : `${attended} of ${attended + missed} recorded events`),
  };
}

// An open election the student has not voted in is the one thing to do here, so its tile goes straight to the ballot.
function electionTile(election, retry) {
  if (election.status !== 'ready') return { status: election.status, onRetry: retry };
  const open = election.data;
  if (!open) return { value: 'None', context: 'No election is open' };
  const closes = formatCloseDate(open.end_time);
  const title = formatDisplayText(open.title);
  return {
    value: 'Open',
    context: closes ? `${title}. Voting closes ${closes}` : title,
    to: open.has_voted ? undefined : votePath(open),
  };
}

const votePath = (election) => `/elections/${election.id}/vote`;

function VotePanel({ election, retry }) {
  const open = election.status === 'ready' ? election.data : null;
  const closes = open ? formatCloseDate(open.end_time) : '';
  return (
    <ChartPanel
      title="Is there a vote waiting for me?"
      status={election.status}
      empty={election.status === 'ready' && !open ? 'No election is open.' : null}
      onRetry={retry}
    >
      {open && (
        <div className="space-y-2">
          <p className="line-clamp-2 text-base font-semibold text-ink">{formatDisplayText(open.title)}</p>
          {closes && <p className="text-sm text-ink-muted">Voting closes {closes}</p>}
          {open.has_voted
            ? <p className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-success-strong"><ShieldCheck size={16} aria-hidden="true" /> Vote submitted</p>
            : <Button to={votePath(open)} className="w-full sm:w-auto">Cast vote</Button>}
        </div>
      )}
    </ChartPanel>
  );
}

export default function StudentGraphs() {
  const [fees, retryFees] = useBlock(loadFees);
  const [attendance, retryAttendance] = useBlock(loadAttendance);
  const [election, retryElection] = useBlock(loadElection);

  const paid = fees.status === 'ready' ? fees.data.paid : 0;
  const owed = fees.status === 'ready' ? fees.data.owed : 0;
  const data = attendance.status === 'ready' ? attendance.data : null;
  const attendanceEmpty = data && data.attended + data.missed === 0;
  const monthsEmpty = data && !hasAttendance(data.byMonth);
  const monthsReason = attendanceEmpty ? 'No attendance has been recorded for you yet.' : monthsEmpty ? 'No events with attendance in the last 6 months.' : null;
  const voteWaiting = election.status === 'ready' && Boolean(election.data) && !election.data.has_voted;

  const votePanel = <VotePanel key="vote" election={election} retry={retryElection} />;

  return (
    <div className="space-y-4 sm:space-y-5">
      <KpiRow label="Your figures at a glance">
        <KpiTile label="Fees owed" {...feesTile(fees, retryFees)} to="/dashboard/finance/statement-of-account" />
        <KpiTile label="Attendance rate" {...attendanceTile(attendance, retryAttendance)} />
        <KpiTile label="Election" {...electionTile(election, retryElection)} />
      </KpiRow>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {voteWaiting && votePanel}

        <ChartPanel
          title="How much of my fees have I paid?"
          status={fees.status}
          empty={fees.status === 'ready' && paid + owed === 0 ? 'No fees have been charged to you.' : null}
          summary={feesSummary({ paid, owed })}
          onRetry={retryFees}
        >
          <Meter label="Paid so far" value={paid} limit={paid + owed} format={peso} tone={owed <= 0.005 ? 'success' : 'neutral'} showState={false} />
        </ChartPanel>

        {!voteWaiting && votePanel}

        <ChartPanel
          title="Which months did I attend events?"
          caption={SIX_MONTH_CAPTION}
          className="sm:col-span-2"
          status={attendance.status}
          empty={monthsReason}
          summary={data && !monthsReason ? `${attendanceSummary({ attended: data.attended, missed: data.missed, rate: data.rate })} ${monthsSummary(data.byMonth)}` : undefined}
          onRetry={retryAttendance}
        >
          {data && (
            <ColumnChart
              integer
              showValues
              hideEmptySeries
              columns={data.byMonth.map((month) => ({ label: monthLabel(month.period), values: { attended: month.attended, missed: month.missed } }))}
              series={[
                { key: 'attended', label: 'Attended', tone: 'success' },
                { key: 'missed', label: 'Missed', tone: 'danger' },
              ]}
            />
          )}
        </ChartPanel>
      </div>
    </div>
  );
}
