import type { Job, Scope } from '@skills-manager/shared';

/** A check newer than this is reused instead of running another one on page load. */
export const AUTO_CHECK_TTL_MS = 10 * 60_000;

/**
 * Decides whether opening the page should start a check. Any check for the scope started
 * within the TTL counts, whatever its outcome, so a failing network is not retried in a loop
 * and reloading the page does not re-clone every source.
 * @param jobs - Jobs known to the server.
 * @param scope - Scope being viewed.
 * @param now - Current time in ms; injectable for tests.
 */
export function shouldAutoCheck(jobs: readonly Job[], scope: Scope, now = Date.now()): boolean {
  return !jobs.some(
    (job) =>
      job.kind === 'check' &&
      job.scope === scope &&
      now - new Date(job.createdAt).getTime() < AUTO_CHECK_TTL_MS,
  );
}
