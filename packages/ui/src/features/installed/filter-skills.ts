import type { Skill } from '@skills-manager/shared';

import type { UpdateState } from '#src/features/installed/skill-update-state.ts';

export type StatusFilter = 'all' | 'updates' | 'untracked';

export interface SkillFilters {
  query: string;
  agent: string;
  status: StatusFilter;
}

/**
 * Applies the toolbar filters to the installed skills.
 * @param skills - All installed skills for the scope.
 * @param filters - Free-text query, agent id (empty for any) and status.
 * @param states - Update state per skill name.
 */
export function filterSkills(
  skills: readonly Skill[],
  { query, agent, status }: SkillFilters,
  states: ReadonlyMap<string, UpdateState>,
): Skill[] {
  const needle = query.trim().toLowerCase();

  return skills.filter((skill) => {
    if (agent && !skill.agents.includes(agent)) return false;
    if (status === 'updates' && states.get(skill.name) !== 'outdated') return false;
    if (status === 'untracked' && skill.status !== 'untracked') return false;
    if (!needle) return true;
    return [skill.name, skill.description, skill.source ?? '']
      .join(' ')
      .toLowerCase()
      .includes(needle);
  });
}
