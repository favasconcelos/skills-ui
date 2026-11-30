import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { IconButton } from '#src/components/ui/icon-button.tsx';
import { cn } from '#src/lib/cn.ts';

import type { ReactElement, ReactNode } from 'react';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** `drawer` slides in from the right; `dialog` is centered. */
  variant?: 'dialog' | 'drawer';
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Dialog or side drawer built on the native `<dialog>` element.
 * @param props - Open flag, close handler, title, variant, content and footer.
 */
export function Modal({
  open,
  onClose,
  title,
  variant = 'dialog',
  children,
  footer,
}: ModalProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        'fixed m-0 max-h-none border-border bg-background p-0 text-foreground backdrop:bg-overlay',
        variant === 'drawer'
          ? 'inset-y-0 right-0 left-auto h-dvh w-[min(640px,100vw)] border-l'
          : 'inset-0 m-auto h-fit max-h-[85dvh] w-[min(440px,calc(100vw-2rem))] rounded-control border',
      )}
    >
      {open ? (
        <div className="flex h-full max-h-[inherit] flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
            <h2 className="truncate font-semibold">{title}</h2>
            <IconButton label="Close" onClick={onClose}>
              <X className="size-4" />
            </IconButton>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer ? (
            <footer className="flex justify-end gap-2 border-t border-border px-5 py-3">
              {footer}
            </footer>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
