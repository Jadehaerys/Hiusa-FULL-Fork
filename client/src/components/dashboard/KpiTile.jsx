import { Children } from 'react';
import { Button, SkeletonStat, Stat } from '../ui';

// One big figure of the Visualization view, with its own loading and error, so one failing source never blanks the row.
// `change` is the result of kpiChange(), spread onto the Stat as delta, deltaDirection, deltaTone, period or context.
export default function KpiTile({ label, status = 'ready', value, change = {}, context, to, onRetry }) {
  if (status === 'loading') return <SkeletonStat className="min-h-28 p-3! sm:p-4!" />;
  if (status === 'error') {
    return (
      <div className="rounded-card border border-line bg-surface p-3 sm:p-4">
        <p className="text-xs font-medium text-ink-muted">{label}</p>
        <p className="mt-1.5 text-sm font-medium text-ink">Could not load</p>
        {onRetry && <Button variant="secondary" onClick={onRetry} className="mt-2">Try again</Button>}
      </div>
    );
  }
  return <Stat className="min-h-28 p-3! sm:p-4!" label={label} value={value} {...change} context={change.context ?? context} to={to} />;
}

// Three tiles fill a wide row in thirds, and on two columns the third spans both so no cell is left empty; any other count uses four columns.
export function KpiRow({ label, children }) {
  const columns = Children.toArray(children).length === 3 ? 'lg:grid-cols-3 max-lg:[&>:last-child]:col-span-2' : 'lg:grid-cols-4';
  return <section aria-label={label} className={`grid grid-cols-2 gap-2 sm:gap-4 ${columns}`}>{children}</section>;
}
