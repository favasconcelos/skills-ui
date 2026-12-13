import { SearchField } from '#src/components/ui/search-field.tsx';
import { SegmentedControl } from '#src/components/ui/segmented-control.tsx';
import { SelectField } from '#src/components/ui/select-field.tsx';

import type { Agent } from '@skills-ui/shared';
import type { ReactElement } from 'react';
import type { SkillFilters, StatusFilter } from '#src/features/installed/filter-skills.ts';

const STATUS_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'updates', label: 'Updates' },
  { value: 'untracked', label: 'Untracked' },
];

export interface SkillsToolbarProps {
  filters: SkillFilters;
  onChange: (filters: SkillFilters) => void;
  agents: readonly Agent[];
}

/**
 * Text, agent and status filters above the installed skills table.
 * @param props - Filters, change handler and available agents.
 */
export function SkillsToolbar({ filters, onChange, agents }: SkillsToolbarProps): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchField
        size="sm"
        aria-label="Filter skills"
        placeholder="Filter by name, description or source"
        containerClassName="min-w-56 flex-1"
        value={filters.query}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
      />
      <SelectField
        size="sm"
        aria-label="Filter by agent"
        value={filters.agent}
        onChange={(event) => onChange({ ...filters, agent: event.target.value })}
      >
        <option value="">All agents</option>
        {agents
          .filter((agent) => agent.detected)
          .map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name}
            </option>
          ))}
      </SelectField>
      <SegmentedControl
        label="Status"
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={(status) => onChange({ ...filters, status })}
      />
    </div>
  );
}
