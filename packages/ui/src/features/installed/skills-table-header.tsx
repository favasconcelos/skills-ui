import { SortHeader } from '#src/components/ui/sort-header.tsx';
import { COLUMNS } from '#src/features/installed/skills-columns.ts';

import type { SkillSort, SkillSortKey } from '#src/features/installed/sort-skills.ts';

export interface SkillsTableHeaderProps {
  sort: SkillSort | null;
  onSort: (key: SkillSortKey) => void;
}

export function SkillsTableHeader({ sort, onSort }: SkillsTableHeaderProps) {
  const header = { sort, onSort };

  return (
    <div className="flex items-center gap-4 border-b border-border bg-background-subtle px-4 py-2">
      <SortHeader {...header} label="Skill" sortKey="name" className="min-w-0 flex-1" />
      <SortHeader {...header} label="Source" sortKey="source" className={COLUMNS.source} />
      <SortHeader {...header} label="Updated" sortKey="updated" className={COLUMNS.updated} />
      <SortHeader {...header} label="Status" sortKey="status" className={COLUMNS.status} />
      <div className={COLUMNS.actions} />
    </div>
  );
}
