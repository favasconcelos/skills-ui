import { parseCheckOutput } from '#src/check-parser.ts';
import { createJobManager } from '#src/job-manager.ts';
import { createMutex } from '#src/mutex.ts';
import { createSearchClient } from '#src/search-client.ts';
import { defaultSkillsLib } from '#src/skills-lib.ts';
import { buildCheckArgs, buildUpdateArgs, createSkillsRunner } from '#src/skills-runner.ts';
import { createSkillsService } from '#src/skills-service.ts';
import { createSourceCache } from '#src/source-cache.ts';
import { createSourceService } from '#src/source-service.ts';

import type { CheckRequest, InstallRequest, Job, UpdateRequest } from '@skills-manager/shared';
import type { JobContext, JobManager } from '#src/job-manager.ts';
import type { SearchClient, SearchClientOptions } from '#src/search-client.ts';
import type { SkillsLib } from '#src/skills-lib.ts';
import type { SkillsRunner } from '#src/skills-runner.ts';
import type { SkillsService } from '#src/skills-service.ts';
import type { SourceService } from '#src/source-service.ts';

export interface CoreOptions {
  cwd: string;
  /** Overrides for tests. */
  lib?: SkillsLib;
  runner?: SkillsRunner;
  search?: SearchClientOptions;
  sourceTtlMs?: number;
}

export interface Core {
  cwd: string;
  skillsVersion: string;
  skills: SkillsService;
  sources: SourceService;
  search: SearchClient;
  jobs: JobManager;
  install(request: InstallRequest): Job;
  update(request: UpdateRequest): Job;
  check(request: CheckRequest): Job;
  dispose(): Promise<void>;
}

/**
 * Wires the core services together. Library calls cover list, install and remove;
 * check and update go through the `skills` CLI as a child process.
 * @param options - Project directory plus optional test overrides.
 */
export function createCore({
  cwd,
  lib = defaultSkillsLib,
  runner = createSkillsRunner({ cwd }),
  search,
  sourceTtlMs,
}: CoreOptions): Core {
  const mutex = createMutex();
  const cache = createSourceCache(sourceTtlMs);
  const jobs = createJobManager(mutex);
  const sources = createSourceService({ cwd, lib, cache });

  async function runCli(
    args: string[],
    context: JobContext,
    okExitCodes: readonly number[] = [0],
  ): Promise<string[]> {
    const lines: string[] = [];
    context.log(`$ skills ${args.join(' ')}`);
    const { exitCode } = await runner.run(args, (line) => {
      lines.push(line);
      context.log(line);
    });
    if (!okExitCodes.includes(exitCode)) throw new Error(`skills exited with code ${exitCode}`);
    return lines;
  }

  return {
    cwd,
    skillsVersion: lib.version,
    skills: createSkillsService({ cwd, lib, mutex }),
    sources,
    search: createSearchClient(search),
    jobs,

    install(request) {
      return jobs.submit(
        {
          kind: 'install',
          label: `Install ${request.skills.join(', ')}`,
          scope: request.scope,
          targets: request.skills,
        },
        (context) => sources.install(request, (line) => context.log(line)),
      );
    },

    update({ scope, names }) {
      const args = buildUpdateArgs(scope, names);
      const label = names?.length ? `Update ${names.join(', ')}` : 'Update all skills';
      return jobs.submit(
        { kind: 'update', label, scope, targets: names ?? [] },
        async (context) => {
          await runCli(args, context);
        },
      );
    },

    check({ scope }) {
      const args = buildCheckArgs(scope);
      return jobs.submit(
        { kind: 'check', label: 'Check for updates', scope, targets: [] },
        async (context) => {
          // `skills check` exits 1 when updates or local changes exist.
          const lines = await runCli(args, context, [0, 1]);
          context.setCheckResult(parseCheckOutput(lines));
        },
      );
    },

    dispose: () => cache.disposeAll(),
  };
}
