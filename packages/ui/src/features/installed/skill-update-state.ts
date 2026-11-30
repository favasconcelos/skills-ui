import type { Skill } from '@skills-manager/shared';

import type { UpdateStatus } from '#src/hooks/use-update-status.ts';

export type UpdateState = 'outdated' | 'current' | 'modified' | 'untracked' | 'unchecked';

/**
 * Derives what the UI knows about a skill's freshness from the latest check.
 * `unchecked` means no check covers the skill yet (never checked, or installed after the check).
 * @param skill - Installed skill.
 * @param status - Result of the latest successful check, minus later updates.
 */
export function getUpdateState(skill: Skill, status: UpdateStatus): UpdateState {
  if (skill.status === 'untracked') return 'untracked';
  const { checkedAt } = status;
  if (!checkedAt) return 'unchecked';
  if (skill.installedAt && skill.installedAt > checkedAt) return 'unchecked';

  if (status.outdated.has(skill.name)) {
    // Updated outside this UI after the check.
    return skill.updatedAt && skill.updatedAt > checkedAt ? 'current' : 'outdated';
  }
  return status.modified.has(skill.name) ? 'modified' : 'current';
}
