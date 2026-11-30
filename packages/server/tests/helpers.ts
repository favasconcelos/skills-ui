import { createCore } from '@skills-manager/core';

import { createApp } from '#src/app.ts';
import { TOKEN_HEADER } from '#src/security.ts';

import type { Core, SkillsLib, SkillsRunner } from '@skills-manager/core';
import type { Scope } from '@skills-manager/shared';

export const TOKEN = 'test-token-0123456789';

export function fakeLib(overrides: Partial<SkillsLib> = {}): SkillsLib {
  return {
    version: '0.0.0-test',
    listSkills: async () => ({
      skills: [
        {
          name: 'demo',
          description: 'Demo skill',
          scope: 'global',
          path: '/nonexistent/demo',
          agents: ['claude-code'],
          source: 'a/b',
        },
      ],
    }),
    installSkills: async () => {
      throw new Error('not used');
    },
    removeSkills: async (names) => ({ removed: [...names], notFound: [], failed: [] }),
    resolveSource: async () => {
      throw new Error('not used');
    },
    detectAgents: async () => ({ agents: [] }),
    getSupportedAgents: () => [],
    ...overrides,
  } as SkillsLib;
}

export function fakeRunner(lines: string[], exitCode = 0): SkillsRunner {
  return {
    run: async (_args, onLine) => {
      for (const line of lines) onLine(line);
      return { exitCode };
    },
  };
}

type TestRequestInit = RequestInit & { token?: boolean };

export interface TestApp {
  core: Core;
  request: (path: string, init?: TestRequestInit) => Promise<Response>;
}

export function createTestApp(
  options: {
    scopes?: Scope[];
    lib?: SkillsLib;
    runner?: SkillsRunner;
    uiDir?: string;
    autoCheck?: boolean;
  } = {},
): TestApp {
  const core = createCore({
    cwd: '/tmp',
    lib: options.lib ?? fakeLib(),
    runner: options.runner ?? fakeRunner([]),
  });
  const app = createApp({
    core,
    scopes: options.scopes ?? ['global'],
    token: TOKEN,
    uiDir: options.uiDir,
    autoCheck: options.autoCheck,
  });

  return {
    core,
    request: async (path: string, { token = true, headers, ...init }: TestRequestInit = {}) => {
      const merged = new Headers({ host: '127.0.0.1:4000' });
      if (token) merged.set(TOKEN_HEADER, TOKEN);
      new Headers(headers).forEach((value, key) => merged.set(key, value));
      return await app.request(`http://127.0.0.1:4000${path}`, { ...init, headers: merged });
    },
  };
}
