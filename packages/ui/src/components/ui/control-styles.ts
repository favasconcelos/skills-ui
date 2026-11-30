import { cva } from 'class-variance-authority';

/** Single height scale shared by every field-like control so toolbar rows align. */
export const controlSize = cva('', {
  variants: {
    size: {
      xs: 'h-6 gap-1 px-2 text-xs',
      sm: 'h-8 gap-1.5 px-3 text-[13px]',
      md: 'h-9 gap-2 px-3.5 text-sm',
      lg: 'h-10 gap-2 px-4 text-sm',
    },
  },
  defaultVariants: { size: 'md' },
});

export const focusStyles =
  'outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus/20';

export const fieldStyles =
  'w-full rounded-control border border-border-control bg-surface text-foreground placeholder:text-placeholder transition-colors hover:border-border-hover disabled:opacity-50';

/**
 * Zebra striping for list rows. It is a background *image* layered over the background
 * colour, so it combines with status tints and hover colours instead of replacing them.
 */
export const zebraStyles = 'even:bg-[image:linear-gradient(var(--stripe),var(--stripe))]';
