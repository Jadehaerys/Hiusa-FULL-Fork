// Said by every KPI that sets the month so far against a whole last month, so the drop it shows is never read as a collapse.
export const PARTIAL_MONTH_PERIOD = 'so far, vs all of last month';

const isNumber = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));

// The props a KPI tile needs to say how a figure moved against the period before it. Percent when there was something
// to compare with, the plain difference when the earlier figure was zero (a percent of zero means nothing), and a
// plain sentence when the server sent no earlier figure at all. `higherIsBetter` decides the colour (null keeps it neutral,
// for a count that is neither good nor bad); the arrow and the
// signed text carry the direction too, so colour is never the only signal. `absolute` prints the signed difference through
// `format` instead of a percent, for a figure that is already a rate (a percent of a percent means nothing).
export default function kpiChange(current, previous, { higherIsBetter = true, format = (value) => String(value), period = 'vs last month', absolute = false } = {}) {
  if (!isNumber(current) || !isNumber(previous)) return { context: 'No earlier figure to compare' };

  const now = Number(current);
  const before = Number(previous);
  const difference = now - before;
  if (difference === 0) return { context: `No change ${period}` };

  const sign = difference > 0 ? '+' : '-';
  const size = before > 0 && !absolute ? `${Math.round((Math.abs(difference) / before) * 100)}%` : format(Math.abs(difference));
  const tone = higherIsBetter === null ? 'neutral' : (higherIsBetter ? difference > 0 : difference < 0) ? 'positive' : 'negative';

  return { delta: `${sign}${size}`, deltaDirection: difference > 0 ? 'up' : 'down', deltaTone: tone, period };
}
