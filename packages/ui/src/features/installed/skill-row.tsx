import { Trash2 } from 'lucide-react';

import { Badge } from '#src/components/ui/badge.tsx';
import { Button } from '#src/components/ui/button.tsx';
import { zebraStyles } from '#src/components/ui/control-styles.ts';
import { IconButton } from '#src/components/ui/icon-button.tsx';
import { Spinner } from '#src/components/ui/spinner.tsx';
import { COLUMNS } from '#src/features/installed/skills-columns.ts';
import { cn } from '#src/lib/cn.ts';
import { formatRelative, sourceHref } from '#src/lib/format.ts';

import type { Skill } from '@skills-manager/shared';
import type { ReactElement } from 'react';
import type { UpdateState } from '#src/features/installed/skill-update-state.ts';

const ROW_TONE: Record<UpdateState, string> = {
  outdated: 'bg-warning/10 shadow-[inset_2px_0_0_var(--warning)] hover:bg-warning/15',
  current: 'bg-success/10 hover:bg-success/15',
  modified: 'bg-info/10 shadow-[inset_2px_0_0_var(--info)] hover:bg-info/15',
  untracked: 'hover:bg-surface-hover',
  unchecked: 'hover:bg-surface-hover',
};

function StateBadge({ state, checking }: { state: UpdateState; checking: boolean }) {
  switch (state) {
    case 'outdated':
      return <Badge tone="warning">Update available</Badge>;
    case 'current':
      return <Badge tone="success">Up to date</Badge>;
    case 'modified':
      return <Badge tone="info">Local changes</Badge>;
    case 'untracked':
      return (
        <Badge title="Not recorded in the lock file, so it cannot be updated">Untracked</Badge>
      );
    case 'unchecked':
      return checking ? (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-faint">
          <Spinner className="size-3" /> Checking…
        </span>
      ) : (
        <span className="text-[13px] text-faint">Not checked</span>
      );
  }
}

export interface SkillRowProps {
  skill: Skill;
  state: UpdateState;
  /** A check is running, so unchecked skills will get a status shortly. */
  checking?: boolean;
  busy: boolean;
  onOpen: (skill: Skill) => void;
  onUpdate: (skill: Skill) => void;
  onRemove: (skill: Skill) => void;
}

/**
 * One row of the installed skills table.
 * @param props - Skill, update state, busy flag and action handlers.
 */
export function SkillRow({
  skill,
  state,
  checking = false,
  busy,
  onOpen,
  onUpdate,
  onRemove,
}: SkillRowProps): ReactElement {
  const href = sourceHref(skill.source, skill.sourceUrl);

  return (
    <li
      className={cn(
        'flex items-center gap-4 px-4 py-3 transition-colors',
        zebraStyles,
        ROW_TONE[state],
      )}
      data-state={state}
    >
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onOpen(skill)}
          className="block max-w-full truncate rounded-sm font-medium outline-none hover:underline focus-visible:underline"
        >
          {skill.name}
        </button>
        <p className="mt-0.5 line-clamp-1 text-[13px] text-muted">{skill.description}</p>
      </div>

      <div className={cn(COLUMNS.source, 'text-[13px]')}>
        {skill.source ? (
          href ? (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-muted hover:text-foreground hover:underline"
              title={skill.source}
            >
              {skill.source}
            </a>
          ) : (
            <span className="block truncate text-muted" title={skill.source}>
              {skill.source}
            </span>
          )
        ) : (
          <span className="text-faint">Local</span>
        )}
      </div>

      <span className={cn(COLUMNS.updated, 'text-[13px] text-muted')}>
        {skill.updatedAt ? formatRelative(skill.updatedAt) : <span className="text-faint">—</span>}
      </span>

      <div className={COLUMNS.status}>
        <StateBadge state={state} checking={checking} />
      </div>

      <div className={cn(COLUMNS.actions, 'flex items-center justify-end gap-1')}>
        {state === 'outdated' ? (
          <Button
            size="xs"
            variant="secondary"
            aria-label={`Update ${skill.name}`}
            disabled={busy}
            onClick={() => onUpdate(skill)}
          >
            Update
          </Button>
        ) : null}
        <IconButton
          label={`Remove ${skill.name}`}
          disabled={busy}
          onClick={() => onRemove(skill)}
          className="hover:text-danger"
        >
          <Trash2 className="size-4" />
        </IconButton>
      </div>
    </li>
  );
}
