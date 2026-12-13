import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, test } from 'vite-plus/test';

import { fakeLib, fakeRunner, createTestApp } from './helpers.ts';

function post(body: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}

test('GET /api/config: reports enabled scopes with the first as default', async () => {
  // Arrange
  const { request } = createTestApp({ scopes: ['project', 'global'] });

  // Act
  const response = await request('/api/config');

  // Assert
  expect(await response.json()).toMatchObject({
    scopes: ['project', 'global'],
    defaultScope: 'project',
    skillsVersion: '0.0.0-test',
  });
});

test('GET /api/config: auto-check is on by default and can be turned off', async () => {
  // Arrange
  const on = createTestApp();
  const off = createTestApp({ autoCheck: false });

  // Act
  const enabled = (await (await on.request('/api/config')).json()) as { autoCheck: boolean };
  const disabled = (await (await off.request('/api/config')).json()) as { autoCheck: boolean };

  // Assert
  expect(enabled.autoCheck).toBe(true);
  expect(disabled.autoCheck).toBe(false);
});

test('GET /api/skills: lists skills and marks untracked ones', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/skills?scope=global');
  const body = (await response.json()) as { skills: { name: string; status: string }[] };

  // Assert
  expect(response.status).toBe(200);
  expect(body.skills).toMatchObject([{ name: 'demo', status: expect.any(String) }]);
});

test('GET /api/skills: rejects a scope that is not enabled', async () => {
  // Arrange
  const { request } = createTestApp({ scopes: ['global'] });

  // Act
  const response = await request('/api/skills?scope=project');

  // Assert
  expect(response.status).toBe(403);
  expect(await response.json()).toMatchObject({ error: { code: 'SCOPE_DISABLED' } });
});

test('GET /api/skills: rejects an invalid scope value', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/skills?scope=nope');

  // Assert
  expect(response.status).toBe(400);
});

test('GET /api/skills/:name: returns 404 for an unknown skill', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/skills/missing?scope=global');

  // Assert
  expect(response.status).toBe(404);
  expect(await response.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
});

test('GET /api/skills/:name: returns the skill detail and its files', async () => {
  // Arrange
  const path = await mkdtemp(join(tmpdir(), 'sm-detail-'));
  await writeFile(join(path, 'SKILL.md'), '# Demo skill\n');
  const lib = fakeLib({
    listSkills: async () => ({
      skills: [
        {
          name: 'demo',
          description: 'Demo skill',
          scope: 'global',
          path,
          agents: ['claude-code'],
          source: 'a/b',
          status: 'tracked',
          targets: [],
        },
      ],
      lockFiles: {
        project: join(path, 'skills-lock.json'),
        global: join(path, '.skill-lock.json'),
      },
    }),
  });
  const { request } = createTestApp({ lib });

  try {
    // Act
    const response = await request('/api/skills/demo?scope=global');
    const body = (await response.json()) as { content: string; files: string[] };

    // Assert
    expect(response.status).toBe(200);
    expect(body.content).toContain('# Demo skill');
    expect(body.files).toEqual(['SKILL.md']);
  } finally {
    await rm(path, { recursive: true, force: true });
  }
});

test('GET /api/agents: marks which supported agents are detected', async () => {
  // Arrange
  const lib = fakeLib({
    detectAgents: async () => ({
      agents: [
        {
          id: 'claude-code',
          name: 'Claude Code',
          projectSkillsDir: '.claude/skills',
          globalSkillsDir: '/home/.claude/skills',
          universal: false,
        },
      ],
    }),
    getSupportedAgents: () => [
      {
        id: 'claude-code',
        name: 'Claude Code',
        projectSkillsDir: '.claude/skills',
        globalSkillsDir: '/home/.claude/skills',
        universal: false,
      },
      {
        id: 'codex',
        name: 'Codex',
        projectSkillsDir: '.codex/skills',
        globalSkillsDir: null,
        universal: true,
      },
    ],
  });
  const { request } = createTestApp({ lib });

  // Act
  const response = await request('/api/agents');

  // Assert
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    agents: [
      {
        id: 'claude-code',
        name: 'Claude Code',
        detected: true,
        universal: false,
        supportsGlobal: true,
      },
      {
        id: 'codex',
        name: 'Codex',
        detected: false,
        universal: true,
        supportsGlobal: false,
      },
    ],
  });
});

test('POST /api/skills/remove: validates the body', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/skills/remove', post({ scope: 'global', names: [] }));

  // Assert
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({ error: { code: 'INVALID_REQUEST' } });
});

test('POST /api/skills/remove: removes the named skills', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/skills/remove', post({ scope: 'global', names: ['demo'] }));

  // Assert
  expect(await response.json()).toEqual({ removed: ['demo'], notFound: [], failed: [] });
});

test('GET /api/search: requires a query of at least two characters', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/search?q=a');

  // Assert
  expect(response.status).toBe(400);
});

test('unknown API routes return a JSON 404', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/nope');

  // Assert
  expect(response.status).toBe(404);
  expect(await response.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
});

test('POST /api/check + SSE: streams the log and finishes with the parsed result', async () => {
  // Arrange
  const { request } = createTestApp({
    runner: fakeRunner(['↑ demo has an update'], 1),
  });

  // Act
  const started = await request('/api/check', post({ scope: 'global' }));
  const { job } = (await started.json()) as { job: { id: string } };
  const stream = await request(`/api/jobs/${job.id}/events`);
  const text = await stream.text();
  const final = await request(`/api/jobs/${job.id}`);

  // Assert
  expect(started.status).toBe(202);
  expect(text).toContain('↑ demo has an update');
  expect(text).toContain('"status":"succeeded"');
  expect(await final.json()).toMatchObject({
    job: { status: 'succeeded', checkResult: { outdated: ['demo'], modified: [] } },
  });
});

test('POST /api/update: a failing CLI run ends the job as failed', async () => {
  // Arrange
  const { request } = createTestApp({ runner: fakeRunner(['boom'], 2) });

  // Act
  const started = await request('/api/update', post({ scope: 'global', names: ['demo'] }));
  const { job } = (await started.json()) as { job: { id: string } };
  const text = await (await request(`/api/jobs/${job.id}/events`)).text();

  // Assert
  expect(text).toContain('"status":"failed"');
  expect(text).toContain('skills exited with code 2');
});

test('POST /api/update: rejects names that look like CLI options', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/update', post({ scope: 'global', names: ['--all'] }));

  // Assert
  expect(response.status).toBe(400);
});
