import { useEffect, useRef, useState } from 'react';
import { Button, StatusBadge } from '../ui';
import { getAllocationPreview } from '../../services/financeService';
import { peso } from '../../lib/format';

const DEBOUNCE_MS = 400;

const RISK = {
  low: { tone: 'success', label: 'Low risk' },
  medium: { tone: 'warning', label: 'Medium risk' },
  high: { tone: 'danger', label: 'High risk' },
};

// What the budget advisory rules recommend before the budget is proposed. Read only: the Admin still types the amount.
export default function AllocationRecommendation({ amount, eventId, onUseRecommended, onOpenForecasting }) {
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const request = latest.current + 1;
    latest.current = request;
    setStatus((current) => (current === 'ready' ? current : 'loading'));

    const timer = setTimeout(() => {
      const proposed = Number(amount);
      const params = { amount: Number.isFinite(proposed) && proposed > 0 ? proposed : 0 };
      if (eventId) params.event_id = eventId;

      getAllocationPreview(params)
        .then((response) => {
          if (latest.current !== request) return;
          setPreview(response.data);
          setStatus('ready');
        })
        .catch(() => {
          if (latest.current !== request) return;
          setStatus('error');
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [amount, eventId, attempt]);

  const heading = <h3 className="text-sm font-semibold text-ink">Recommended allocation</h3>;
  let body;

  if (status === 'error') {
    body = (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-sm font-semibold text-danger-strong">The recommendation could not be loaded.</p>
        <Button type="button" size="sm" variant="secondary" onClick={() => { setStatus('loading'); setAttempt((count) => count + 1); }}>Retry</Button>
      </div>
    );
  } else if (!preview) {
    body = <p role="status" className="text-sm text-ink-muted-strong">Checking the recommendation...</p>;
  } else if (preview.forecast_status === 'missing') {
    body = (
      <div className="space-y-3">
        <p className="text-sm text-ink-muted-strong">No forecast yet. Generate one on the Forecast page to see a recommended allocation.</p>
        {onOpenForecasting && <Button type="button" size="sm" variant="secondary" onClick={onOpenForecasting}>Open Forecast</Button>}
      </div>
    );
  } else {
    const recommended = Number(preview.recommended_allocation);
    const gap = Math.round((Number(amount) - recommended) * 100) / 100;
    const risk = RISK[preview.risk_level] || RISK.medium;
    const figures = [
      ['Recommended allocation', preview.recommended_allocation],
      ['Safe spending limit', preview.safe_spending_limit],
      ['Reserve', preview.reserve_amount],
    ];

    body = (
      <div className="space-y-3">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          {figures.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold text-ink-muted-strong">{label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-ink">{peso(value)}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone={risk.tone} label={risk.label} />
          {preview.forecast_period && <span className="text-xs text-ink-muted-strong">From the {preview.forecast_period} forecast</span>}
        </div>
        {gap > 0 && (
          <p role="status" className="rounded-control border border-warning/40 bg-warning-tint px-3 py-2 text-sm text-ink">
            This amount is {peso(gap)} above the recommended allocation.
          </p>
        )}
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={recommended <= 0 || Number(amount) === recommended}
          onClick={() => onUseRecommended(String(recommended))}
        >
          Use recommended amount
        </Button>
      </div>
    );
  }

  return (
    <section aria-label="Allocation recommendation" className="space-y-3 rounded-control border border-line p-4">
      {heading}
      {body}
    </section>
  );
}
