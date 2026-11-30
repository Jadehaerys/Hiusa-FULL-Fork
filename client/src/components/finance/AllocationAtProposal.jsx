import { peso } from '../../lib/format';

function difference(gap) {
  if (gap > 0) return `${peso(gap)} above`;
  if (gap < 0) return `${peso(-gap)} below`;
  return 'None';
}

// What the advisory rules recommended when the Admin proposed the budget, set against what was proposed.
// A budget proposed before this was kept carries nothing, so nothing is shown for it.
export default function AllocationAtProposal({ advice }) {
  if (!advice || advice.proposed_amount == null || advice.recommended_allocation == null) return null;

  const gap = Math.round((Number(advice.proposed_amount) - Number(advice.recommended_allocation)) * 100) / 100;
  const items = [
    ['Proposed', peso(advice.proposed_amount)],
    ['Recommended at proposal', peso(advice.recommended_allocation)],
    ['Difference', difference(gap)],
  ];

  return (
    <section aria-label="Allocation at proposal" className="space-y-2">
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold text-ink-muted-strong">{label}</dt>
            <dd className={`mt-1 font-semibold tabular-nums ${label === 'Difference' && gap > 0 ? 'text-warning-strong' : 'text-ink'}`}>{value}</dd>
          </div>
        ))}
      </dl>
      {advice.forecast_status === 'missing' && (
        <p className="text-xs text-ink-muted-strong">No forecast existed at proposal, so the recommendation used the ledger alone.</p>
      )}
    </section>
  );
}
