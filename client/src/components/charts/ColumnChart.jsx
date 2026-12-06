import { useState } from 'react';
import { TONE, seriesColor } from './palette';

const PLOT_HEIGHT = 176;
const LINE_COLOR = '#0F2F62';
// Above this many bars the value labels would crowd each other, so the tooltip and the table carry the figures.
const MAX_LABELLED_BARS = 12;

// Rounds the top of the axis up to 1, 2 or 5 times a power of ten so the gridline labels read as round figures.
function axisMax(value) {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const fraction = value / 10 ** exponent;
  const step = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return step * 10 ** exponent;
}

// A count never reads as half a person: the top is kept even so the middle gridline is a whole number too.
const integerAxisMax = (value) => {
  const top = axisMax(value);
  return top % 2 === 0 ? top : top + 1;
};

// An explicit null is a value that does not exist (no bar, `missingLabel` in the tooltip, label and table); a missing key or a bad number is zero.
const toAmount = (value) => (value === null ? null : Math.max(0, Number(value) || 0));

// Columns per period, drawn as plain blocks so axis text never scales with the screen. Each `column` is
// { label, values: { [seriesKey]: number } }. `stacked` piles the series; otherwise they stand side by side.
// `line` ({ label, values: number[] }, one value per column) draws one trend over the columns on the same scale.
// A series value of `null` draws no bar and reads `missingLabel` instead of an amount.
// `axisFormat` shortens the gridline labels (money axes read better compact); the tooltip and table keep `valueFormat`.
// `integer` is for counts: every gridline label is a whole number.
// `showValues` prints the compact value above each bar when there are 12 bars or fewer (a null bar prints nothing; not for stacked).
// With two or more series the labels show from the sm breakpoint up, where each bar is wide enough to carry one.
// `hideEmptySeries` leaves a series whose every value is 0 or null out of the legend and the plot; its figures stay in the table.
export default function ColumnChart({ columns = [], series = [], line, stacked = false, integer = false, valueFormat, axisFormat, missingLabel = 'No forecast yet', title, description, showValues = false, hideEmptySeries = false }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const formatAmount = valueFormat || ((amount) => String(amount));
  const format = (amount) => (amount === null ? missingLabel : formatAmount(amount));
  const formatAxis = axisFormat || formatAmount;
  const colored = series.map((entry, index) => ({ ...entry, color: (entry.tone && TONE[entry.tone]?.fill) || entry.color || seriesColor(index) }));
  const rows = columns.map((column) => ({
    ...column,
    amounts: colored.map((entry) => toAmount(column.values?.[entry.key])),
  }));
  const lineValues = line ? rows.map((_, index) => toAmount(line.values?.[index])) : [];

  const tallest = Math.max(
    0,
    ...rows.map((row) => (stacked ? row.amounts.reduce((sum, amount) => sum + (amount ?? 0), 0) : Math.max(0, ...row.amounts.map((amount) => amount ?? 0)))),
    ...lineValues,
  );
  const top = integer ? integerAxisMax(tallest) : axisMax(tallest);
  const hasData = tallest > 0;
  const isDrawn = (index) => !hideEmptySeries || rows.some((row) => (row.amounts[index] ?? 0) > 0);
  const legendSeries = colored.filter((_, index) => isDrawn(index));
  const labelBars = showValues && !stacked && rows.length * legendSeries.length <= MAX_LABELLED_BARS;
  const percent = (amount) => `${(amount / top) * 100}%`;
  const linePoints = lineValues.map((amount, index) => `${((index + 0.5) / rows.length) * 100},${100 - (amount / top) * 100}`).join(' ');

  const describeRow = (row, rowIndex) => [
    ...colored.map((entry, index) => `${entry.label} ${format(row.amounts[index])}`),
    ...(line ? [`${line.label} ${format(lineValues[rowIndex])}`] : []),
  ].join(', ');

  return (
    <section aria-label={title}>
      {title && <h3 className="text-sm font-semibold text-ink">{title}</h3>}
      {description && <p className="mt-0.5 text-xs text-ink-muted">{description}</p>}

      {!hasData ? (
        <p className="py-8 text-center text-sm font-medium text-ink-muted">No data for this period yet</p>
      ) : (
        <>
          <div className={`flex gap-2 pt-3 ${title || description ? 'mt-1' : ''}`}>
            <div className="relative min-w-14 shrink-0 text-right text-xs font-medium tabular-nums text-ink-muted" style={{ height: PLOT_HEIGHT }} aria-hidden="true">
              {[1, 0.5, 0].map((share) => (
                <span key={share} className="absolute right-0 -translate-y-1/2 bg-surface pl-1" style={{ top: `${(1 - share) * 100}%` }}>{formatAxis(top * share)}</span>
              ))}
            </div>
            <div className="relative min-w-0 flex-1">
              <div className="relative border-b border-line-soft" style={{ height: PLOT_HEIGHT }}>
                {[0, 0.5].map((share) => <span key={share} className="absolute inset-x-0 border-t border-line-soft" style={{ top: `${share * 100}%` }} aria-hidden="true" />)}
                <div className="absolute inset-0 flex">
                  {rows.map((row, rowIndex) => (
                    <div
                      key={row.label}
                      role="img"
                      tabIndex={0}
                      aria-label={`${row.label}: ${describeRow(row, rowIndex)}`}
                      className="relative flex h-full min-w-0 flex-1 items-end justify-center rounded-control px-1 sm:px-2"
                      onMouseEnter={() => setActiveIndex(rowIndex)}
                      onMouseLeave={() => setActiveIndex(null)}
                      onFocus={() => setActiveIndex(rowIndex)}
                      onBlur={() => setActiveIndex(null)}
                    >
                      <div className={`flex h-full w-full ${labelBars && legendSeries.length > 1 ? 'max-w-24' : 'max-w-14'} items-end ${stacked ? 'flex-col-reverse justify-start' : 'gap-0.5'}`}>
                        {colored.map((entry, index) => isDrawn(index) && (
                          <span
                            key={entry.key}
                            className={`relative block rounded-t-[2px] ${stacked ? 'w-full' : 'min-w-0 flex-1'}`}
                            style={{ height: percent(row.amounts[index] ?? 0), backgroundColor: entry.color }}
                          >
                            {labelBars && row.amounts[index] !== null && (
                              <span className={`pointer-events-none absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold tabular-nums text-ink ${legendSeries.length > 1 ? 'hidden sm:block' : ''}`} aria-hidden="true">{formatAxis(row.amounts[index])}</span>
                            )}
                          </span>
                        ))}
                      </div>
                      {activeIndex === rowIndex && (
                        <div
                          data-chart-tooltip
                          className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink shadow-card"
                        >
                          <p className="font-semibold">{row.label}</p>
                          {colored.map((entry, index) => <p key={entry.key} className="tabular-nums">{entry.label} {format(row.amounts[index])}</p>)}
                          {line && <p className="tabular-nums">{line.label} {format(lineValues[rowIndex])}</p>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {line && (
                  <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <polyline points={linePoints} fill="none" stroke={LINE_COLOR} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                  </svg>
                )}
                {line && lineValues.map((amount, index) => (
                  <span
                    key={rows[index].label}
                    className="pointer-events-none absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full border border-surface"
                    style={{ left: `${((index + 0.5) / rows.length) * 100}%`, bottom: percent(amount), backgroundColor: LINE_COLOR }}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <div className="flex pt-1.5" aria-hidden="true">
                {rows.map((row) => <span key={row.label} className="min-w-0 flex-1 truncate text-center text-xs font-medium text-ink-muted" title={row.label}>{row.label}</span>)}
              </div>
            </div>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {legendSeries.map((entry) => (
              <li key={entry.key} className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <i className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                {entry.label}
              </li>
            ))}
            {line && (
              <li className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <i className="h-0.5 w-3 shrink-0" style={{ backgroundColor: LINE_COLOR }} aria-hidden="true" />
                {line.label}
              </li>
            )}
          </ul>

          <table className="sr-only table-fixed">
            <caption>{title}</caption>
            <thead>
              <tr>
                <th>Period</th>
                {colored.map((entry) => <th key={entry.key}>{entry.label}</th>)}
                {line && <th>{line.label}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  {row.amounts.map((amount, index) => <td key={colored[index].key}>{format(amount)}</td>)}
                  {line && <td>{format(lineValues[rowIndex])}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
