import { NavLink } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { EmptyState, ErrorState, Skeleton } from '../ui';

/**
 * One list on an organization home: a heading, a link to the page where the work is done, and the three states
 * every block owes the person (loading, the plain reason it is empty, a failure with a retry). The rows are the
 * caller's: a plain <ul>, never a card inside this card.
 */
export default function HomeList({ id, title, viewAll, loading, error, onRetry, empty, isEmpty, children }) {
  const headingId = `${id}-title`;

  let body = children;
  if (loading) {
    body = (
      <div role="status" className="space-y-3 py-1">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <span className="sr-only">Loading {title.toLowerCase()}</span>
      </div>
    );
  } else if (error) {
    body = <div role="alert"><ErrorState title={error} description="Check your connection and try again." onRetry={onRetry} className="py-4" /></div>;
  } else if (isEmpty) {
    body = <EmptyState title={empty.title} description={empty.description} action={empty.action} className="py-4" />;
  }

  return (
    <section aria-labelledby={headingId} className="min-w-0 rounded-card border border-line bg-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={headingId} className="text-base font-semibold text-ink">{title}</h2>
        {viewAll && (
          <NavLink to={viewAll.to} className="inline-flex min-h-11 items-center gap-1 rounded-control text-sm font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800">
            {viewAll.label} <ChevronRight size={13} aria-hidden="true" />
          </NavLink>
        )}
      </div>
      {body}
    </section>
  );
}

/** One row of a HomeList: what it is, one line of where it stands, and a text badge when it needs the person. */
export function HomeRow({ to, title, meta, badge }) {
  return (
    <li className="border-b border-line-soft last:border-b-0">
      <NavLink to={to} className="flex min-h-11 items-center justify-between gap-3 rounded-control py-2 hover:bg-subtle">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-ink">{title}</span>
          {meta && <span className="mt-0.5 block truncate text-xs text-ink-muted-strong">{meta}</span>}
        </span>
        {badge}
      </NavLink>
    </li>
  );
}
