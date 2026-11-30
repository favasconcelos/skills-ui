import { focusStyles } from '#src/components/ui/control-styles.ts';
import { cn } from '#src/lib/cn.ts';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        'inline-flex h-8 items-center gap-0.5 rounded-control border border-border-control bg-background-subtle p-0.5',
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'h-full rounded-[4px] px-2.5 text-[13px] font-medium transition-colors',
            focusStyles,
            option.value === value
              ? 'bg-surface text-foreground shadow-[0_0_0_1px_var(--border-control)]'
              : 'text-muted hover:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
