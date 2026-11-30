import { randomUUID } from 'node:crypto';

import type { SkillSource } from 'skills';

const DEFAULT_TTL_MS = 10 * 60 * 1000;

export interface SourceCache {
  add(source: SkillSource): string;
  get(id: string): SkillSource | undefined;
  disposeAll(): Promise<void>;
}

interface Entry {
  source: SkillSource;
  timer: NodeJS.Timeout;
}

/**
 * Keeps resolved sources (temporary clones) addressable by id for a limited time,
 * so the user can preview a repository and install from it without fetching twice.
 * @param ttlMs - Idle time after which a source is disposed.
 */
export function createSourceCache(ttlMs = DEFAULT_TTL_MS): SourceCache {
  const entries = new Map<string, Entry>();

  function schedule(id: string, source: SkillSource): NodeJS.Timeout {
    const timer = setTimeout(() => {
      entries.delete(id);
      void source.dispose();
    }, ttlMs);
    timer.unref();
    return timer;
  }

  return {
    add(source) {
      const id = randomUUID();
      entries.set(id, { source, timer: schedule(id, source) });
      return id;
    },

    get(id) {
      const entry = entries.get(id);
      if (!entry) return undefined;
      clearTimeout(entry.timer);
      entry.timer = schedule(id, entry.source);
      return entry.source;
    },

    async disposeAll() {
      const all = [...entries.values()];
      entries.clear();
      await Promise.all(
        all.map(async ({ source, timer }) => {
          clearTimeout(timer);
          await source.dispose();
        }),
      );
    },
  };
}
