import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

import { z } from 'zod';

import type { Scope } from '@skills-manager/shared';

const lockEntrySchema = z.looseObject({
  source: z.string().optional(),
  sourceType: z.string().optional(),
  sourceUrl: z.string().optional(),
  pluginName: z.string().optional(),
  commit: z.string().optional(),
  installedAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

const lockFileSchema = z.looseObject({
  skills: z.record(z.string(), z.unknown()).default({}),
});

export type LockEntry = z.infer<typeof lockEntrySchema>;

/**
 * Resolves the global lock path the same way the `skills` package does.
 * @param env - Environment to read `XDG_STATE_HOME` from.
 */
export function getGlobalLockPath(env: NodeJS.ProcessEnv = process.env): string {
  const xdgStateHome = env.XDG_STATE_HOME;
  if (xdgStateHome) return join(xdgStateHome, 'skills', '.skill-lock.json');
  return join(homedir(), '.agents', '.skill-lock.json');
}

/**
 * Reads the lock entries for a scope. A missing or unreadable file yields an empty map
 * so listing still works; the `skills` library reports lock problems on writes.
 * @param scope - Which lock file to read.
 * @param cwd - Project directory, used for the project scope.
 */
export async function readLock(scope: Scope, cwd: string): Promise<Map<string, LockEntry>> {
  const path = scope === 'global' ? getGlobalLockPath() : join(cwd, 'skills-lock.json');
  const entries = new Map<string, LockEntry>();

  try {
    const parsed = lockFileSchema.parse(JSON.parse(await readFile(path, 'utf-8')));
    for (const [name, value] of Object.entries(parsed.skills)) {
      const entry = lockEntrySchema.safeParse(value);
      entries.set(name, entry.success ? entry.data : {});
    }
  } catch {
    return entries;
  }

  return entries;
}
