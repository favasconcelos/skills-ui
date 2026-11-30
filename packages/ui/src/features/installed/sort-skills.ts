import type { Skill } from '@skills-manager/shared';

import type { UpdateState } from '#src/features/installed/skill-update-state.ts';
import { compareText, nullsLast } from '#src/lib/sort.ts';
import type { FirstDirections, Sort } from '#src/lib/sort.ts';

export type SkillSortKey = 'name' | 'source' | 'updated' | 'status';

export type SkillSort = Sort<SkillSortKey>;

export const DEFAULT_SKILL_SORT: SkillSort = { key: 'name', direction: 'asc' };

/** Dates are most useful newest-first. */
export const SKILL_FIRST_DIRECTIONS: FirstDirections<SkillSortKey> = {
  updated: 'desc',
};

/** Ascending status order lists what needs attention first. */
const STATUS_RANK: Record<UpdateState, number> = {
  outdated: 0,
  modified: 1,
  unchecked: 2,
  current: 3,
  untracked: 4,
};

/**
 * Sorts skills by a column; the name is always the tie-breaker so order is stable.
 * @param skills - Skills to sort.
 * @param sort - Active sort, or null to keep the given order.
 * @param states - Update state per skill name, used by the status column.
 */
export function sortSkills(
  skills: readonly Skill[],
  sort: SkillSort | null,
  states: ReadonlyMap<string, UpdateState>,
): Skill[] {
  if (!sort) return [...skills];
  const { key, direction } = sort;
  const text = nullsLast(compareText, direction);
  const number = nullsLast((a: number, b: number) => a - b, direction);

  function compare(a: Skill, b: Skill): number {
    switch (key) {
      case 'name':
        return text(a.name, b.name);
      case 'source':
        return text(a.source, b.source);
      case 'updated':
        return text(a.updatedAt, b.updatedAt);
      case 'status':
        return number(
          STATUS_RANK[states.get(a.name) ?? 'unchecked'],
          STATUS_RANK[states.get(b.name) ?? 'unchecked'],
        );
    }
  }

  return [...skills].sort((a, b) => compare(a, b) || compareText(a.name, b.name));
}
