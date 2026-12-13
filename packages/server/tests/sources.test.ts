import { expect, test, vi } from 'vite-plus/test';

import { createTestApp, fakeLib } from './helpers.ts';

import type { SkillsLib } from '@skills-ui/core';
import type { Job } from '@skills-ui/shared';
import type { InstallResult, SkillSource } from 'skills';
import type { TestApp } from './helpers.ts';

function post(body: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}

const SOURCE_INFO = {
  input: 'owner/repo',
  type: 'github',
  url: 'https://github.com/owner/repo',
  ref: 'main',
  commit: 'abc123',
} as const;

const RESOLVED: SkillSource = {
  source: SOURCE_INFO,
  skills: [{ name: 'alpha', description: 'A demo skill', path: 'alpha' }],
  dispose: async () => {},
};

function installResult(overrides: Partial<InstallResult> = {}): InstallResult {
  return {
    source: SOURCE_INFO,
    installed: [
      {
        skill: 'alpha',
        agent: 'claude-code',
        scope: 'global',
        mode: 'symlink',
        path: '/home/.claude/skills/alpha',
      },
    ],
    skipped: [],
    failed: [],
    ...overrides,
  };
}

function libWith(overrides: Partial<SkillsLib>): SkillsLib {
  return fakeLib({
    resolveSource: async () => RESOLVED,
    ...overrides,
  });
}

async function waitForJob(core: TestApp['core'], id: string): Promise<Job> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const job = core.jobs.get(id);
    if (job && (job.status === 'succeeded' || job.status === 'failed')) return job;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('Job did not finish.');
}

async function resolveSource(request: TestApp['request']): Promise<string> {
  const response = await request(
    '/api/sources/resolve',
    post({ source: 'owner/repo', ref: 'main' }),
  );
  const body = (await response.json()) as { sourceId: string };
  return body.sourceId;
}

test('POST /api/sources/resolve: maps the resolved source and its skills', async () => {
  // Arrange
  const { request } = createTestApp({ lib: libWith({}) });

  // Act
  const response = await request(
    '/api/sources/resolve',
    post({ source: 'owner/repo', ref: 'main' }),
  );
  const body = (await response.json()) as { sourceId: string };

  // Assert
  expect(response.status).toBe(200);
  expect(body).toMatchObject({
    input: 'owner/repo',
    type: 'github',
    url: 'https://github.com/owner/repo',
    ref: 'main',
    commit: 'abc123',
    skills: [{ name: 'alpha', description: 'A demo skill', path: 'alpha', pluginName: null }],
  });
  expect(typeof body.sourceId).toBe('string');
});

test('POST /api/sources/resolve: rejects an empty source', async () => {
  // Arrange
  const { request } = createTestApp({ lib: libWith({}) });

  // Act
  const response = await request('/api/sources/resolve', post({ source: '  ' }));

  // Assert
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({ error: { code: 'INVALID_REQUEST' } });
});

test('POST /api/install: installs the selected skills from the resolved source', async () => {
  // Arrange
  const installSkills = vi.fn<SkillsLib['installSkills']>(async () => installResult());
  const { request, core } = createTestApp({ lib: libWith({ installSkills }) });
  const sourceId = await resolveSource(request);

  // Act
  const response = await request(
    '/api/install',
    post({ sourceId, scope: 'global', skills: ['alpha'], agents: ['claude-code'] }),
  );
  const { job } = (await response.json()) as { job: Job };
  const finished = await waitForJob(core, job.id);

  // Assert
  expect(response.status).toBe(202);
  expect(finished).toMatchObject({
    kind: 'install',
    status: 'succeeded',
    targets: ['alpha'],
  });
  expect(installSkills).toHaveBeenCalledWith(
    RESOLVED,
    expect.objectContaining({
      scope: 'global',
      skills: ['alpha'],
      agents: ['claude-code'],
      telemetry: false,
    }),
  );

  const events: string[] = [];
  core.jobs.subscribe(job.id, (event) => {
    if (event.type === 'log') events.push(event.line);
  });
  expect(events).toContain('Installing alpha to claude-code (global)');
  expect(events).toContain('installed alpha -> claude-code (symlink)');
});

test('POST /api/install: fails the job when the source preview expired', async () => {
  // Arrange
  const { request, core } = createTestApp({ lib: libWith({}) });

  // Act
  const response = await request(
    '/api/install',
    post({ sourceId: 'missing', scope: 'global', skills: ['alpha'], agents: ['claude-code'] }),
  );
  const { job } = (await response.json()) as { job: Job };
  const finished = await waitForJob(core, job.id);

  // Assert
  expect(finished.status).toBe('failed');
  expect(finished.error).toContain('source preview expired');
});

test('POST /api/install: fails the job when every target fails', async () => {
  // Arrange
  const installSkills = vi.fn<SkillsLib['installSkills']>(async () =>
    installResult({
      installed: [],
      failed: [
        {
          skill: 'alpha',
          agent: 'claude-code',
          code: 'SKILLS_NO_TARGET_AGENTS',
          message: 'No allowed agents to target.',
        },
      ],
    }),
  );
  const { request, core } = createTestApp({ lib: libWith({ installSkills }) });
  const sourceId = await resolveSource(request);

  // Act
  const response = await request(
    '/api/install',
    post({ sourceId, scope: 'global', skills: ['alpha'], agents: ['claude-code'] }),
  );
  const { job } = (await response.json()) as { job: Job };
  const finished = await waitForJob(core, job.id);

  // Assert
  expect(finished).toMatchObject({
    status: 'failed',
    error: 'No allowed agents to target.',
  });
});

test('POST /api/install: rejects a disabled scope and an empty selection', async () => {
  // Arrange
  const { request } = createTestApp({ lib: libWith({}), scopes: ['global'] });

  // Act
  const disabled = await request(
    '/api/install',
    post({ sourceId: 's', scope: 'project', skills: ['alpha'], agents: ['claude-code'] }),
  );
  const empty = await request(
    '/api/install',
    post({ sourceId: 's', scope: 'global', skills: [], agents: ['claude-code'] }),
  );

  // Assert
  expect(disabled.status).toBe(403);
  expect(await disabled.json()).toMatchObject({ error: { code: 'SCOPE_DISABLED' } });
  expect(empty.status).toBe(400);
});
