import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, ErrorState, Skeleton, SkeletonStat, Stat } from '../ui';

// A figure on an oversight home page. It loads, fails and retries on its own, so one broken source never blanks the row.
export function MetricCard({ label, status, value, context, to, onRetry }) {
  if (status === 'loading') return <SkeletonStat className="p-3! sm:p-4!" />;
  if (status === 'error') {
    return (
      <div className="rounded-card border border-line bg-surface p-3 sm:p-4">
        <p className="text-xs font-medium text-ink-muted">{label}</p>
        <p className="mt-1.5 text-sm font-medium text-ink">Could not load</p>
        <Button variant="secondary" onClick={onRetry} className="mt-2">Try again</Button>
      </div>
    );
  }
  return <Stat className="p-3! sm:p-4!" label={label} value={value} context={context} to={to} />;
}

export function MetricRow({ label, children }) {
  return <section aria-label={label} className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">{children}</section>;
}

// A titled list with its own loading, error and empty state. `footer` is the one link to the full page.
export function ListBlock({ id, title, status, onRetry, errorTitle, empty, footer, children }) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col rounded-card border border-line bg-surface">
      <h2 id={id} className="border-b border-line px-4 py-3 text-base font-semibold text-ink sm:px-5">{title}</h2>
      <div className="flex-1 px-4 sm:px-5">
        {status === 'loading' && (
          <div role="status" aria-label={`Loading ${title}`} className="space-y-2 py-4">
            {[0, 1, 2].map((key) => <Skeleton key={key} className="h-10 w-full" />)}
          </div>
        )}
        {status === 'error' && <ErrorState title={errorTitle} description="Check your connection and try again." onRetry={onRetry} />}
        {status === 'ready' && (empty || children)}
      </div>
      {status === 'ready' && footer && (
        <div className="border-t border-line px-4 sm:px-5">
          <Link to={footer.to} className="inline-flex min-h-11 items-center rounded-control text-sm font-medium text-brand-700 hover:underline">{footer.label}</Link>
        </div>
      )}
    </section>
  );
}

// One row that is a whole link: text on the left, an optional figure on the right.
export function LinkRow({ to, children, figure }) {
  return (
    <li>
      <Link to={to} className="-mx-1 flex min-h-14 items-center gap-3 rounded-control px-1 py-2.5 transition-colors duration-150 hover:bg-subtle">
        <span className="min-w-0 flex-1">{children}</span>
        {figure}
        <ChevronRight size={16} className="shrink-0 text-ink-soft" aria-hidden="true" />
      </Link>
    </li>
  );
}
