import { useRef } from 'react';

const OPTIONS = [
  { value: 'overview', label: 'Overview' },
  { value: 'visualization', label: 'Visualization' },
];

// Two views of one home page, never two pages: "Overview" is the page as it always was, "Visualization" is the same
// numbers drawn over time. A radio group because exactly one is chosen and the arrow keys move between them.
export default function DashboardViewSwitch({ value, onChange, className = '' }) {
  const refs = useRef([]);

  function select(index) {
    const option = OPTIONS[index];
    if (!option) return;
    onChange(option.value);
    refs.current[index]?.focus();
  }

  function handleKeyDown(event, index) {
    const last = OPTIONS.length - 1;
    const target = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
  }

  return (
    <div role="radiogroup" aria-label="Dashboard view" className={`inline-flex w-full items-stretch gap-1 rounded-control border border-line bg-surface p-1 sm:w-auto ${className}`}>
      {OPTIONS.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => { refs.current[index] = node; }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => select(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`h-11 flex-1 rounded-[4px] px-5 text-sm font-medium transition-colors duration-150 sm:flex-none ${active ? 'bg-brand-700 text-white' : 'text-ink-muted-strong hover:bg-subtle hover:text-ink'}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
