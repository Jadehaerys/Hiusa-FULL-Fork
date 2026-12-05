import { describe, expect, it } from 'vitest';
import {
  eventsSummary,
  monthLabel,
  spendingRows,
  spendingSummary,
  standingCounts,
  standingSummary,
  waitingPath,
  waitingSegments,
  waitingSummary,
  waitingTotal,
} from './collegeGraphData';

describe('collegeGraphData', () => {
  it('labels a period by its short month name', () => {
    expect(monthLabel('2026-10')).toBe('Oct');
    expect(monthLabel('2027-01')).toBe('Jan');
  });

  it('counts organizations by standing and writes a sentence', () => {
    const segments = standingCounts([{ lifecycle_status: 'active' }, { lifecycle_status: 'active' }, { lifecycle_status: 'returned' }]);
    expect(segments.map((segment) => segment.value)).toEqual([2, 0, 1, 0]);
    expect(standingSummary(segments)).toBe('3 student organizations in the college: 2 active, 1 returned.');
  });

  it('says the current month is so far', () => {
    const series = [{ period: '2026-11', events: 0 }, { period: '2026-12', events: 3 }];
    expect(eventsSummary(series)).toBe('Approved events held each month: November 0, December 3. December is the month so far.');
  });

  it('keeps the six organizations with the highest share of their approved budget', () => {
    const organizations = Array.from({ length: 8 }, (_, index) => ({ id: index, name: `Org ${index}`, acronym: index === 7 ? '' : `O${index}`, budget_allocated: 1000, budget_spent: index * 100 }));
    organizations.push({ id: 99, name: 'No budget', acronym: 'NB', budget_allocated: 0, budget_spent: 0 });
    const rows = spendingRows(organizations);

    expect(rows.map((row) => row.label)).toEqual(['Org 7', 'O6', 'O5', 'O4', 'O3', 'O2']);
    expect(spendingSummary(rows.slice(0, 1))).toBe('Share of the approved budget spent, highest first: Org 7 70% (₱700.00 of ₱1,000.00).');
  });

  it('orders what waits by kind, leaves zeros out and picks the link', () => {
    const kinds = { event: 2, budget: 0, organization_application: 1, payment: 1 };
    const segments = waitingSegments(kinds);

    expect(segments).toEqual([{ label: 'Event', value: 2 }, { label: 'Payment', value: 1 }, { label: 'Application', value: 1 }]);
    expect(waitingTotal(kinds)).toBe(4);
    expect(waitingSummary(segments)).toBe('4 items wait on you: 2 event, 1 payment, 1 application.');
    expect(waitingSummary([{ label: 'Budget', value: 1 }])).toBe('1 item waits on you: 1 budget.');
    expect(waitingPath(kinds, '/approvals', '/applications')).toBe('/approvals');
    expect(waitingPath({ organization_application: 2 }, '/approvals', '/applications')).toBe('/applications');
    expect(waitingPath({}, '/approvals', '/applications')).toBe('/approvals');
  });
});
