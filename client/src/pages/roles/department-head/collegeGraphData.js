import { peso } from '../../../lib/format';

export const WAITING_KINDS = ['event', 'budget', 'election', 'announcement', 'payment', 'financial_report', 'organization_application'];
export const KIND_LABEL = {
  event: 'Event',
  budget: 'Budget',
  election: 'Election',
  announcement: 'Announcement',
  payment: 'Payment',
  financial_report: 'Financial report',
  organization_application: 'Application',
};
export const STANDING = [
  { key: 'active', label: 'Active', color: '#16A34A' },
  { key: 'pending', label: 'Pending', color: '#F59E0B' },
  { key: 'returned', label: 'Returned', color: '#0B8ED0' },
  { key: 'archived', label: 'Archived', color: '#94A3B8' },
];
export const SPENDING_LISTED = 6;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const count = (value, noun, nouns = `${noun}s`) => `${value} ${value === 1 ? noun : nouns}`;
const sum = (rows, key) => rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

export function monthName(period) {
  return MONTHS[Number(String(period).slice(5, 7)) - 1] ?? String(period);
}

export function monthLabel(period) {
  return monthName(period).slice(0, 3);
}

export function standingCounts(organizations) {
  return STANDING.map(({ key, label, color }) => ({ label, color, value: organizations.filter((organization) => organization.lifecycle_status === key).length }));
}

export function waitingSegments(waitingByKind = {}) {
  return WAITING_KINDS.map((kind) => ({ label: KIND_LABEL[kind], value: Number(waitingByKind[kind]) || 0 })).filter((segment) => segment.value > 0);
}

export function waitingTotal(waitingByKind = {}) {
  return WAITING_KINDS.reduce((total, kind) => total + (Number(waitingByKind[kind]) || 0), 0);
}

export function waitingPath(waitingByKind = {}, approvalsPath, applicationsPath) {
  const applications = Number(waitingByKind.organization_application) || 0;
  return waitingTotal(waitingByKind) - applications > 0 || applications === 0 ? approvalsPath : applicationsPath;
}

// The one line under the Waiting tile: the two biggest kinds of request, so the number is never bare.
export function waitingContext(segments = []) {
  if (segments.length === 0) return 'Nothing waiting';
  const named = [...segments].sort((a, b) => b.value - a.value).slice(0, 2).map((segment) => `${segment.value} ${segment.label.toLowerCase()}${segment.value === 1 ? '' : 's'}`);
  return `${named.join(', ')}${segments.length > 2 ? ' and others' : ''}`;
}

export function spendingRows(organizations) {
  return organizations
    .filter((organization) => organization.budget_allocated > 0)
    .map((organization) => ({
      id: organization.id,
      label: organization.acronym || organization.name,
      spent: organization.budget_spent,
      allocated: organization.budget_allocated,
      ratio: organization.budget_spent / organization.budget_allocated,
    }))
    .sort((a, b) => b.ratio - a.ratio)
    .slice(0, SPENDING_LISTED);
}

export function standingSummary(segments) {
  const total = sum(segments, 'value');
  return `${count(total, 'student organization')} in the college: ${segments.filter((segment) => segment.value > 0).map((segment) => `${segment.value} ${segment.label.toLowerCase()}`).join(', ')}.`;
}

export function eventsSummary(series) {
  const months = series.map((row) => `${monthName(row.period)} ${row.events}`).join(', ');
  const last = series[series.length - 1];
  return `Approved events held each month: ${months}. ${last ? `${monthName(last.period)} is the month so far.` : ''}`.trim();
}

export function spendingSummary(rows) {
  const spent = rows.map((row) => `${row.label} ${Math.round(row.ratio * 100)}% (${peso(row.spent)} of ${peso(row.allocated)})`).join(', ');
  return `Share of the approved budget spent, highest first: ${spent}.`;
}

export function waitingSummary(segments) {
  const total = sum(segments, 'value');
  return `${total} ${total === 1 ? 'item waits' : 'items wait'} on you: ${segments.map((segment) => `${segment.value} ${segment.label.toLowerCase()}`).join(', ')}.`;
}
