export interface FilterOption<T extends string> {
  value: T;
  label: string;
}

export function FilterPills<T extends string>({
  options,
  value,
  onChange,
  variant = 'solid',
}: {
  options: FilterOption<T>[];
  value: T;
  onChange: (next: T) => void;
  variant?: 'solid' | 'accent';
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {options.map((opt) => {
        const active = opt.value === value;
        const activeCls =
          variant === 'accent'
            ? 'border-accent bg-accent/10 text-accent font-medium'
            : 'border-ink bg-ink text-surface';
        const idleCls =
          variant === 'accent'
            ? 'border-line bg-subtle text-muted hover:text-ink'
            : 'border-line bg-surface text-muted hover:border-faint/60 hover:text-ink';

        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              active ? activeCls : idleCls
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
