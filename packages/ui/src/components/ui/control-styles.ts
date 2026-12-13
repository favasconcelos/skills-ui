import { cva } from 'class-variance-authority';

/**
 * Single height and text scale shared by every field-like control so toolbar
 * rows, filters and buttons line up across pages.
 */
export const controlHeight = {
  xs: 'h-6',
  sm: 'h-8',
  md: 'h-9',
  lg: 'h-10',
} as const;

export const controlText = {
  xs: 'text-xs',
  sm: 'text-[13px]',
  md: 'text-sm',
  lg: 'text-sm',
} as const;

export const controlSize = cva('', {
  variants: {
    size: {
      xs: `${controlHeight.xs} gap-1 px-2 ${controlText.xs}`,
      sm: `${controlHeight.sm} gap-1.5 px-3 ${controlText.sm}`,
      md: `${controlHeight.md} gap-2 px-3.5 ${controlText.md}`,
      lg: `${controlHeight.lg} gap-2 px-4 ${controlText.lg}`,
    },
  },
  defaultVariants: { size: 'md' },
});

export const focusStyles =
  'outline-none focus-visible:border-focus focus-visible:ring-2 focus-visible:ring-focus/20';

export const fieldStyles =
  'w-full rounded-control border border-border-control bg-surface text-foreground placeholder:text-placeholder transition-colors hover:border-border-hover disabled:opacity-50';

/** Leading icon inset and matching input padding for search-style fields. */
export const fieldIcon = cva('pointer-events-none absolute top-1/2 -translate-y-1/2 text-faint', {
  variants: {
    size: {
      xs: 'left-2 size-3.5',
      sm: 'left-3 size-4',
      md: 'left-3.5 size-4',
      lg: 'left-4 size-4',
    },
  },
  defaultVariants: { size: 'md' },
});

export const fieldIconPadding = cva('', {
  variants: {
    size: {
      xs: 'pl-7',
      sm: 'pl-9',
      md: 'pl-10',
      lg: 'pl-10',
    },
  },
  defaultVariants: { size: 'md' },
});

/** Trailing chevron inset and matching select padding. */
export const fieldChevron = cva(
  'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted transition-colors',
  {
    variants: {
      size: {
        xs: 'right-2 size-3.5',
        sm: 'right-3 size-4',
        md: 'right-3.5 size-4',
        lg: 'right-4 size-4',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

export const fieldChevronPadding = cva('', {
  variants: {
    size: {
      xs: 'pr-7',
      sm: 'pr-9',
      md: 'pr-9',
      lg: 'pr-10',
    },
  },
  defaultVariants: { size: 'md' },
});

/**
 * Zebra striping for list rows. It is a background *image* layered over the background
 * colour, so it combines with status tints and hover colours instead of replacing them.
 */
export const zebraStyles = 'even:bg-[image:linear-gradient(var(--stripe),var(--stripe))]';
