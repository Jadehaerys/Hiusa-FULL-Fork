import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getStudentFeed } from '../../../services/studentFeedService';
import { getInvoices } from '../../../services/financeService';
import { getPersonalAttendance } from '../../../services/eventService';
import { Button } from '../../../components/ui';
import ChartPanel from '../../../components/dashboard/ChartPanel';
import KpiTile, { KpiRow } from '../../../components/dashboard/KpiTile';
import kpiChange from '../../../components/dashboard/kpiChange';
import { ColumnChart, Donut, Meter } from '../../../components/charts';
import { formatDisplayText } from '../../../utils/displayText.js';
import { peso } from '../../../lib/format';
import { attendanceSummary, feesSummary, formatCloseDate, hasAttendance, monthLabel, monthlyRates, monthsSummary } from './studentGraphsModel';

const FEED_PAGE_SIZE = 20;
const ATTENDED_COLOR = '#16A34A';
const MISSED_COLOR = '#DC2626';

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

function attendanceTile(attendance, retry) {
  if (attendance.status !== 'ready') return { status: attendance.status, onRetry: retry };
  const { rate, byMonth } = attendance.data;
  const rates = monthlyRates(byMonth);
  return {
    value: rate === null ? 'No events yet' : percentText(rate),
    change: rates ? kpiChange(rates.current, rates.previous, { format: percentText }) : {},
  };
}

function electionTile(election, retry) {
  if (election.status !== 'ready') return { status: election.status, onRetry: retry };
  const open = election.data;
  if (!open) return { value: 'None', context: 'No election is open' };
  const closes = formatCloseDate(open.end_time);
  const title = formatDisplayText(open.title);
  return { value: 'Open', context: closes ? `${title}. Voting closes ${closes}` : title };
}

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
            : <Button to={`/elections/${open.id}/vote`} className="w-full sm:w-auto">Cast vote</Button>}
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

  return (
    <div className="space-y-4 sm:space-y-5">
      <KpiRow label="Your figures at a glance">
        <KpiTile
          label="Fees owed"
          status={fees.status}
          onRetry={retryFees}
          value={peso(owed)}
          to="/dashboard/finance/statement-of-account"
        />
        <KpiTile label="Fees paid" status={fees.status} onRetry={retryFees} value={peso(paid)} />
        <KpiTile label="Attendance rate" {...attendanceTile(attendance, retryAttendance)} />
        <KpiTile label="Election" {...electionTile(election, retryElection)} />
      </KpiRow>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ChartPanel
          title="How much of my fees have I paid?"
          status={fees.status}
          empty={fees.status === 'ready' && paid + owed === 0 ? 'No fees have been charged to you.' : null}
          summary={feesSummary({ paid, owed })}
          onRetry={retryFees}
        >
          <Meter label="Paid so far" value={paid} limit={paid + owed} format={peso} tone={owed <= 0.005 ? 'success' : 'neutral'} />
        </ChartPanel>

        <ChartPanel
          title="How often have I attended events?"
          status={attendance.status}
          empty={attendanceEmpty ? 'No attendance has been recorded for you yet.' : null}
          summary={data && !attendanceEmpty ? attendanceSummary({ attended: data.attended, missed: data.missed, rate: data.rate }) : undefined}
          onRetry={retryAttendance}
        >
          {data && (
            <Donut
              centerValue={percentText(data.rate ?? 0)}
              centerLabel="Attended"
              segments={[
                { label: 'Attended', value: data.attended, color: ATTENDED_COLOR },
                { label: 'Missed', value: data.missed, color: MISSED_COLOR },
              ]}
            />
          )}
        </ChartPanel>

        <ChartPanel
          title="Which months did I attend events in the last 6 months?"
          className="sm:col-span-2"
          status={attendance.status}
          empty={monthsEmpty ? 'No events with attendance in the last 6 months.' : null}
          summary={data && !monthsEmpty ? monthsSummary(data.byMonth) : undefined}
          onRetry={retryAttendance}
        >
          {data && (
            <ColumnChart
              stacked
              integer
              columns={data.byMonth.map((month) => ({ label: monthLabel(month.period), values: { attended: month.attended, missed: month.missed } }))}
              series={[
                { key: 'attended', label: 'Attended', tone: 'success' },
                { key: 'missed', label: 'Missed', tone: 'danger' },
              ]}
            />
          )}
        </ChartPanel>

        <VotePanel election={election} retry={retryElection} />
      </div>
    </div>
  );
}
