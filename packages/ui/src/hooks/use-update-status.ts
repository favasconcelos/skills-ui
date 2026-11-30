import { useMemo } from 'react';

import { useJobs } from '#src/hooks/use-jobs.ts';

import type { Scope } from '@skills-manager/shared';

export interface UpdateStatus {
  outdated: ReadonlySet<string>;
  modified: ReadonlySet<string>;
  checkedAt: string | null;
}

const NOT_CHECKED: UpdateStatus = { outdated: new Set(), modified: new Set(), checkedAt: null };

/**
 * Derives which skills have updates from the latest successful check job,
 * minus anything updated successfully after that check.
 * @param scope - Scope to look at.
 */
export function useUpdateStatus(scope: Scope): UpdateStatus {
  const { data: jobs } = useJobs();

  return useMemo(() => {
    const succeeded = (jobs ?? []).filter(
      (job) => job.scope === scope && job.status === 'succeeded',
    );
    const check = succeeded.find((job) => job.kind === 'check');
    if (!check?.checkResult || !check.finishedAt) return NOT_CHECKED;

    const outdated = new Set(check.checkResult.outdated);
    for (const job of succeeded) {
      if (job.kind !== 'update' || !job.finishedAt || job.finishedAt <= check.finishedAt) continue;
      if (job.targets.length === 0) outdated.clear();
      for (const target of job.targets) outdated.delete(target);
    }
    return { outdated, modified: new Set(check.checkResult.modified), checkedAt: check.finishedAt };
  }, [jobs, scope]);
}
