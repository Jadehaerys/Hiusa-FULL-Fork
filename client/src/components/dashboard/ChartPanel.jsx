import { useId } from 'react';
import { ChartColumn } from 'lucide-react';
import { ErrorState, Skeleton } from '../ui';

// The frame every chart of the Visualization view sits in. The title is a plain question the chart answers; the four states
// (loading, error, empty with a one-line reason, ready) are the same everywhere. The chart inside is given no title of
// its own. `summary` is one sentence with the chart's key numbers, read aloud before the chart's own table.
// `caption` is one short line under the title (what the period is). `emptyAction` is a link or button under the empty reason.
export default function ChartPanel({ title, status = 'ready', empty = null, summary, caption, emptyAction, onRetry, className = '', children }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={`flex min-w-0 flex-col rounded-card border border-line bg-surface p-4 sm:p-5 ${className}`}>
      <h2 id={headingId} className="text-base font-semibold text-ink">{title}</h2>
      {caption && <p className="mt-0.5 text-xs text-ink-muted">{caption}</p>}
      <div className="mt-3 flex flex-1 flex-col">
        {status === 'loading' && (
          <div role="status" className="space-y-2 py-1">
            <Skeleton className="h-40 w-full" />
            <span className="sr-only">Loading {title}</span>
          </div>
        )}
        {status === 'error' && <ErrorState title={`${title} could not load`} description="Check your connection and try again." onRetry={onRetry} className="py-2!" />}
        {status === 'ready' && empty && (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <ChartColumn size={36} className="text-ink-soft" aria-hidden="true" />
            <p className="text-sm font-medium text-ink-muted">{empty}</p>
            {emptyAction && <div>{emptyAction}</div>}
          </div>
        )}
        {status === 'ready' && !empty && (
          <>
            {summary && <p className="sr-only">{summary}</p>}
            {children}
          </>
        )}
      </div>
    </section>
  );
}
