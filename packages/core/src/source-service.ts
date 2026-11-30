import type { InstallRequest, ResolveSourceRequest, ResolvedSource } from '@skills-manager/shared';

import { CoreError } from '#src/errors.ts';
import type { SkillsLib } from '#src/skills-lib.ts';
import type { SourceCache } from '#src/source-cache.ts';

export interface SourceService {
  resolve(request: ResolveSourceRequest): Promise<ResolvedSource>;
  install(request: InstallRequest, log: (line: string) => void): Promise<void>;
}

export interface SourceServiceOptions {
  cwd: string;
  lib: SkillsLib;
  cache: SourceCache;
}

/**
 * Creates the service that previews a source and installs skills from it.
 * @param options - Project directory, the `skills` library and the resolved-source cache.
 */
export function createSourceService({ cwd, lib, cache }: SourceServiceOptions): SourceService {
  return {
    async resolve({ source, ref }) {
      const resolved = await lib.resolveSource(source, { cwd, ref });
      const sourceId = cache.add(resolved);

      return {
        sourceId,
        input: resolved.source.input,
        type: resolved.source.type,
        url: resolved.source.url,
        ref: resolved.source.ref ?? null,
        commit: resolved.source.commit ?? null,
        skills: resolved.skills.map((skill) => ({
          name: skill.name,
          description: skill.description,
          path: skill.path ?? null,
          pluginName: skill.pluginName ?? null,
        })),
      };
    },

    async install({ sourceId, scope, skills, agents }, log) {
      const source = cache.get(sourceId);
      if (!source) {
        throw new CoreError('NOT_FOUND', 'The source preview expired. Resolve it again.');
      }

      log(`Installing ${skills.join(', ')} to ${agents.join(', ')} (${scope})`);
      const result = await lib.installSkills(source, {
        cwd,
        scope,
        skills,
        agents,
        telemetry: false,
        config: { telemetry: false },
        onWarning: (warning) => log(`warning: ${warning.message}`),
      });

      for (const target of result.installed) {
        log(`installed ${target.skill} -> ${target.agent} (${target.mode})`);
      }
      for (const target of result.skipped) {
        log(`skipped ${target.skill} -> ${target.agent}: ${target.reason}`);
      }
      for (const failure of result.failed) {
        log(`failed ${failure.skill} -> ${failure.agent}: ${failure.message}`);
      }

      if (result.installed.length === 0 && result.failed.length > 0) {
        throw new CoreError('UPSTREAM', result.failed.map((failure) => failure.message).join('; '));
      }
    },
  };
}
