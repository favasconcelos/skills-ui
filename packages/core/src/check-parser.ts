import type { CheckResult } from '@skills-manager/shared';

const OUTDATED = /^↑ (.+) has an update$/;
const MODIFIED = /^✎ (.+) has local changes$/;

/**
 * Parses the human-readable output of `skills check`. The CLI has no JSON mode,
 * so unrecognised lines are ignored and an unexpected format yields an empty result.
 * @param lines - Output lines with ANSI codes already removed.
 */
export function parseCheckOutput(lines: readonly string[]): CheckResult {
  const outdated: string[] = [];
  const modified: string[] = [];

  for (const line of lines) {
    const text = line.trim();
    const outdatedName = OUTDATED.exec(text)?.[1];
    if (outdatedName) outdated.push(outdatedName);
    const modifiedName = MODIFIED.exec(text)?.[1];
    if (modifiedName) modified.push(modifiedName);
  }

  return { outdated, modified };
}
