import { Layers } from 'lucide-react';

import { SegmentedControl } from '#src/components/ui/segmented-control.tsx';
import { cn } from '#src/lib/cn.ts';

import type { Scope } from '@skills-ui/shared';
import type { ReactElement } from 'react';

export type View = 'installed' | 'add';

const VIEWS: readonly { value: View; label: string }[] = [
  { value: 'installed', label: 'Installed' },
  { value: 'add', label: 'Add skills' },
];

const SCOPE_LABEL: Record<Scope, string> = { global: 'Global', project: 'Project' };

export interface AppHeaderProps {
  view: View;
  onViewChange: (view: View) => void;
  scopes: readonly Scope[];
  scope: Scope;
  onScopeChange: (scope: Scope) => void;
  skillsVersion: string | undefined;
}

/**
 * Top bar with the view switcher, scope switcher and skills version.
 * @param props - Current view, scope and their change handlers.
 */
export function AppHeader({
  view,
  onViewChange,
  scopes,
  scope,
  onScopeChange,
  skillsVersion,
}: AppHeaderProps): ReactElement {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6">
        <div className="flex items-center gap-2 font-semibold tracking-tight">
          <Layers aria-hidden className="size-5" />
          skills manager
        </div>

        <nav aria-label="Views" className="flex h-full items-stretch gap-1">
          {VIEWS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-current={view === value ? 'page' : undefined}
              onClick={() => onViewChange(value)}
              className={cn(
                'relative rounded-sm px-2 text-sm transition-colors outline-none focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-focus/20',
                view === value ? 'text-foreground' : 'text-muted hover:text-foreground',
              )}
            >
              {label}
              {view === value ? (
                <span className="absolute inset-x-2 bottom-0 h-0.5 bg-foreground" />
              ) : null}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          {scopes.length > 1 ? (
            <SegmentedControl
              label="Scope"
              value={scope}
              onChange={onScopeChange}
              options={scopes.map((value) => ({ value, label: SCOPE_LABEL[value] }))}
            />
          ) : (
            <span className="text-[13px] text-muted">{SCOPE_LABEL[scope]} skills</span>
          )}
          {skillsVersion ? (
            <span className="hidden font-mono text-xs text-faint sm:inline">
              skills@{skillsVersion}
            </span>
          ) : null}
        </div>
      </div>
    </header>
  );
}
