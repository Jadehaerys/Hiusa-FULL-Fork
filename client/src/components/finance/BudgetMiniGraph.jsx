import { BarList } from '../charts';
import { peso } from '../../lib/format';
import { BUDGET_COLORS, budgetAdvice } from './BudgetForecastChart';
import { budgetFigures } from './BudgetFigures';

// One budget's Predicted, Allocated and Spent on a shared scale, inside its card. Predicted is the forecast's
// recommended allocation and counts only while the advice is current, the rule BudgetForecastChart uses. Spent is left
// out for a budget that has not been released and has no entries, as the card's own figures leave it out.
export default function BudgetMiniGraph({ budget, className = '' }) {
  const figures = budgetFigures(budget);
  const { predicted, stale } = budgetAdvice(budget);
  const items = [
    ...(predicted == null ? [] : [{ label: 'Predicted', value: predicted, color: BUDGET_COLORS.predicted }]),
    { label: 'Allocated', value: Math.max(0, figures.allocated), color: BUDGET_COLORS.allocated },
    ...(figures.hasBreakdown ? [{ label: 'Spent', value: Math.max(0, figures.spent), color: BUDGET_COLORS.spent }] : []),
  ];

  return (
    <section aria-label="Predicted, allocated and spent" className={className}>
      <BarList items={items} valueFormat={peso} />
      {predicted == null && (
        <p className="mt-2 text-xs text-ink-muted">{stale ? 'Forecast out of date. Use Get advice to refresh it.' : 'No forecast yet'}</p>
      )}
    </section>
  );
}
