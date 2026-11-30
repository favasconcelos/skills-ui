import { useEffect, useRef } from 'react';

import { useAppConfig } from '#src/hooks/use-app-config.ts';
import { useCheckUpdates } from '#src/hooks/use-check-updates.ts';
import { useJobs } from '#src/hooks/use-jobs.ts';
import { shouldAutoCheck } from '#src/lib/auto-check.ts';

import type { Scope } from '@skills-manager/shared';

/**
 * Starts one update check when a scope is first shown, unless a recent one exists or the
 * server was started with `--no-check`. The activity panel stays closed.
 * @param scope - Scope being viewed.
 * @param hasTrackedSkills - Whether there is anything a check could cover.
 */
export function useAutoCheck(scope: Scope, hasTrackedSkills: boolean): void {
  const config = useAppConfig();
  const jobs = useJobs();
  const { mutate } = useCheckUpdates({ openPanel: false });
  const requested = useRef(new Set<Scope>());

  const enabled = config.data?.autoCheck === true;
  const knownJobs = jobs.data;

  useEffect(() => {
    if (!enabled || !hasTrackedSkills || !knownJobs || requested.current.has(scope)) return;
    if (!shouldAutoCheck(knownJobs, scope)) return;
    requested.current.add(scope);
    mutate({ scope });
  }, [enabled, hasTrackedSkills, knownJobs, scope, mutate]);
}
