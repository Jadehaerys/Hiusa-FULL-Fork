const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const monthLabel = (period) => MONTHS[Number(String(period).slice(5, 7)) - 1] ?? String(period);

export const applicationTotal = (month) => (month ? month.in_review + month.approved + month.not_approved : null);

export const sumValues = (counts = {}) => Object.values(counts).reduce((sum, value) => sum + value, 0);

export function organizationsSummary(counts) {
  return `${plural(sumValues(counts), 'student organization')} in all: ${counts.active} active, ${counts.pending} pending review, ${counts.returned} returned, ${counts.archived} archived.`;
}

export function applicationsSummary(months) {
  const total = (key) => months.reduce((sum, month) => sum + month[key], 0);
  const current = months.at(-1);
  const overall = total('in_review') + total('approved') + total('not_approved');
  return `${plural(overall, 'application')} in the last 6 months: ${total('in_review')} in review, ${total('approved')} approved, ${total('not_approved')} not approved. ${monthLabel(current.period)} is the month so far, with ${plural(applicationTotal(current), 'application')}.`;
}

export function collegesSummary(colleges) {
  return `Active organizations by college: ${colleges.map((college) => `${college.name} (${college.code}) ${college.active}`).join(', ')}.`;
}

export function approvalsSummary(counts) {
  return `${plural(sumValues(counts), 'request')} reached the SAO in the last 6 months: ${counts.pending} pending, ${counts.approved} approved, ${counts.rejected} rejected. The current month is counted so far.`;
}
