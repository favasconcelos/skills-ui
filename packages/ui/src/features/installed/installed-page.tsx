import type { Scope, Skill } from '@skills-manager/shared';
import { RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PageShell } from '#src/components/layout/page-shell.tsx';
import { Button } from '#src/components/ui/button.tsx';
import { EmptyState } from '#src/components/ui/empty-state.tsx';
import { filterSkills } from '#src/features/installed/filter-skills.ts';
import type { SkillFilters } from '#src/features/installed/filter-skills.ts';
import { RemoveSkillDialog } from '#src/features/installed/remove-skill-dialog.tsx';
import { SkillDetailDrawer } from '#src/features/installed/skill-detail-drawer.tsx';
import { SkillRow } from '#src/features/installed/skill-row.tsx';
import { getUpdateState } from '#src/features/installed/skill-update-state.ts';
import type { UpdateState } from '#src/features/installed/skill-update-state.ts';
import { SkillsTableHeader } from '#src/features/installed/skills-table-header.tsx';
import { SkillsToolbar } from '#src/features/installed/skills-toolbar.tsx';
import {
  DEFAULT_SKILL_SORT,
  SKILL_FIRST_DIRECTIONS,
  sortSkills,
} from '#src/features/installed/sort-skills.ts';
import type { SkillSortKey } from '#src/features/installed/sort-skills.ts';
import { useAgents } from '#src/hooks/use-agents.ts';
import { useAutoCheck } from '#src/hooks/use-auto-check.ts';
import { useCheckUpdates } from '#src/hooks/use-check-updates.ts';
import { useJobs } from '#src/hooks/use-jobs.ts';
import { useSkills } from '#src/hooks/use-skills.ts';
import { useSort } from '#src/hooks/use-sort.ts';
import { useUpdateSkills } from '#src/hooks/use-update-skills.ts';
import { useUpdateStatus } from '#src/hooks/use-update-status.ts';
import { formatRelative } from '#src/lib/format.ts';

const INITIAL_FILTERS: SkillFilters = { query: '', agent: '', status: 'all' };

export function InstalledPage({ scope }: { scope: Scope }) {
  const skills = useSkills(scope);
  const agents = useAgents();
  const jobs = useJobs();
  const updateStatus = useUpdateStatus(scope);
  const check = useCheckUpdates();
  const update = useUpdateSkills();

  const { sort, toggle } = useSort<SkillSortKey>(DEFAULT_SKILL_SORT, SKILL_FIRST_DIRECTIONS);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [openName, setOpenName] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Skill | null>(null);

  const agentList = agents.data ?? [];
  const states = useMemo(
    () =>
      new Map<string, UpdateState>(
        (skills.data ?? []).map((skill) => [skill.name, getUpdateState(skill, updateStatus)]),
      ),
    [skills.data, updateStatus],
  );
  const outdatedCount = useMemo(
    () => [...states.values()].filter((state) => state === 'outdated').length,
    [states],
  );
  const visible = useMemo(
    () => sortSkills(filterSkills(skills.data ?? [], filters, states), sort, states),
    [skills.data, filters, states, sort],
  );
  const active = (jobs.data ?? []).filter(
    (job) => job.scope === scope && (job.status === 'queued' || job.status === 'running'),
  );
  const checking = active.some((job) => job.kind === 'check');
  const busy = active.some((job) => job.kind !== 'check');
  const total = skills.data?.length ?? 0;

  useAutoCheck(
    scope,
    (skills.data ?? []).some((skill) => skill.status === 'tracked'),
  );

  return (
    <PageShell
      title="Installed skills"
      description={
        checking
          ? 'Checking for updates…'
          : updateStatus.checkedAt
            ? `${total} skills · ${
                outdatedCount === 0 ? 'all up to date' : `${outdatedCount} with updates`
              } · checked ${formatRelative(updateStatus.checkedAt)}`
            : `${total} skills · not checked for updates yet`
      }
      loading={skills.isLoading}
      error={skills.error ?? check.error ?? update.error}
      actions={
        <>
          <Button
            size="sm"
            disabled={busy}
            loading={check.isPending || checking}
            onClick={() => check.mutate({ scope })}
          >
            <RefreshCw className="size-3.5" /> Check for updates
          </Button>
          <Button
            size="sm"
            variant={outdatedCount > 0 ? 'primary' : 'secondary'}
            disabled={busy}
            loading={update.isPending}
            onClick={() => update.mutate({ scope })}
          >
            Update all
          </Button>
        </>
      }
    >
      <SkillsToolbar filters={filters} onChange={setFilters} agents={agentList} />

      {visible.length === 0 ? (
        <EmptyState
          title={total === 0 ? 'No skills installed' : 'No skills match the filters'}
          description={
            total === 0
              ? `Nothing is installed in the ${scope} scope yet. Use "Add skills" to install some.`
              : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-control border border-border">
          <SkillsTableHeader sort={sort} onSort={toggle} />
          <ul className="divide-y divide-border">
            {visible.map((skill) => (
              <SkillRow
                key={skill.name}
                skill={skill}
                state={states.get(skill.name) ?? 'unchecked'}
                checking={checking}
                busy={busy}
                onOpen={(item) => setOpenName(item.name)}
                onUpdate={(item) => update.mutate({ scope, names: [item.name] })}
                onRemove={setRemoving}
              />
            ))}
          </ul>
        </div>
      )}

      <SkillDetailDrawer
        name={openName}
        scope={scope}
        agents={agentList}
        onClose={() => setOpenName(null)}
      />
      <RemoveSkillDialog skill={removing} scope={scope} onClose={() => setRemoving(null)} />
    </PageShell>
  );
}
