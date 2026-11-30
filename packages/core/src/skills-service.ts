import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

import type {
  Agent,
  RemoveRequest,
  RemoveResponse,
  Scope,
  Skill,
  SkillDetail,
} from '@skills-manager/shared';

import { CoreError } from '#src/errors.ts';
import { readLock } from '#src/lock-reader.ts';
import type { Mutex } from '#src/mutex.ts';
import type { SkillsLib } from '#src/skills-lib.ts';

const MAX_FILES = 200;
const MAX_DEPTH = 4;
const IGNORED_DIRS = new Set(['.git', 'node_modules', '__pycache__']);

export interface SkillsService {
  list(scope: Scope): Promise<Skill[]>;
  detail(scope: Scope, name: string): Promise<SkillDetail>;
  agents(): Promise<Agent[]>;
  remove(request: RemoveRequest): Promise<RemoveResponse>;
}

export interface SkillsServiceOptions {
  cwd: string;
  lib: SkillsLib;
  mutex: Mutex;
}

async function listFiles(root: string): Promise<string[]> {
  const files: string[] = [];

  async function walk(dir: string, depth: number): Promise<void> {
    if (depth > MAX_DEPTH || files.length >= MAX_FILES) return;
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      if (files.length >= MAX_FILES) return;
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) await walk(join(dir, entry.name), depth + 1);
      } else {
        files.push(relative(root, join(dir, entry.name)));
      }
    }
  }

  await walk(root, 0);
  return files.sort((a, b) => a.localeCompare(b));
}

/**
 * Creates the service that lists, inspects and removes installed skills.
 * @param options - Project directory, the `skills` library and the shared write mutex.
 */
export function createSkillsService({ cwd, lib, mutex }: SkillsServiceOptions): SkillsService {
  async function list(scope: Scope): Promise<Skill[]> {
    const [{ skills }, lock] = await Promise.all([
      lib.listSkills({ cwd, scope, config: { telemetry: false } }),
      readLock(scope, cwd),
    ]);

    return skills
      .map((skill): Skill => {
        const entry = lock.get(skill.name);
        return {
          name: skill.name,
          description: skill.description,
          scope: skill.scope,
          path: skill.path,
          agents: [...skill.agents],
          status: entry ? 'tracked' : 'untracked',
          source: skill.source ?? entry?.source ?? null,
          sourceType: entry?.sourceType ?? null,
          sourceUrl: entry?.sourceUrl ?? null,
          renamedFrom: skill.renamedFrom ?? null,
          pluginName: entry?.pluginName ?? null,
          commit: entry?.commit ?? null,
          installedAt: entry?.installedAt ?? null,
          updatedAt: entry?.updatedAt ?? null,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  return {
    list,

    async detail(scope, name) {
      const skill = (await list(scope)).find((item) => item.name === name);
      if (!skill) throw new CoreError('NOT_FOUND', `Skill "${name}" is not installed.`);

      const [content, files] = await Promise.all([
        readFile(join(skill.path, 'SKILL.md'), 'utf-8').catch(() => ''),
        listFiles(skill.path),
      ]);
      return { skill, content, files };
    },

    async agents() {
      const { agents: detected } = await lib.detectAgents({ cwd });
      const detectedIds = new Set(detected.map((agent) => agent.id));

      return lib.getSupportedAgents().map((agent) => ({
        id: agent.id,
        name: agent.name,
        detected: detectedIds.has(agent.id),
        universal: agent.universal,
        supportsGlobal: agent.globalSkillsDir !== null,
      }));
    },

    remove({ scope, names, agents }) {
      return mutex.run(async () => {
        const result = await lib.removeSkills(names, {
          cwd,
          scope,
          agents,
          config: { telemetry: false },
          telemetry: false,
        });
        return {
          removed: [...result.removed],
          notFound: [...result.notFound],
          failed: result.failed.map((failure) => ({
            skill: failure.skill,
            message: failure.message,
          })),
        };
      });
    },
  };
}
