import { peso } from '../../../lib/format';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthLabel(period) {
  const month = Number(String(period).slice(5, 7));
  return MONTHS[month - 1] ?? String(period);
}

export function formatCloseDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

const total = (month) => (Number(month?.attended) || 0) + (Number(month?.missed) || 0);
const rateOf = (month) => Math.round(((Number(month.attended) || 0) * 100) / total(month));

export function hasAttendance(byMonth) {
  return byMonth.some((month) => total(month) > 0);
}

// The change row of the attendance KPI needs a rate in both months; a month with no recorded events has no rate.
export function monthlyRates(byMonth) {
  const [previous, current] = byMonth.slice(-2);
  if (!previous || !current || total(previous) === 0 || total(current) === 0) return null;
  return { current: rateOf(current), previous: rateOf(previous) };
}

export function feesSummary({ paid, owed }) {
  return `You have paid ${peso(paid)} of the ${peso(paid + owed)} charged to you, and ${peso(owed)} is still owed.`;
}

export function attendanceSummary({ attended, missed, rate }) {
  return `You attended ${attended} of ${attended + missed} recorded events, a rate of ${rate}%, and missed ${missed}.`;
}

export function monthsSummary(byMonth) {
  if (byMonth.length === 0) return '';
  const parts = byMonth.map((month) => `${monthLabel(month.period)} ${month.attended} attended and ${month.missed} missed`);
  const last = monthLabel(byMonth[byMonth.length - 1].period);
  return `Events by month, oldest first: ${parts.join(', ')}. ${last} is the month so far.`;
}
