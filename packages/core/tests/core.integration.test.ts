import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, expect, test, vi } from 'vite-plus/test';

import type { Core } from '#src/create-core.ts';

let home: string;
let source: string;
let core: Core;

async function waitForJob(id: string): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const status = core.jobs.get(id)?.status;
    if (status === 'succeeded' || status === 'failed') return;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error('Job did not finish.');
}

beforeAll(async () => {
  home = await mkdtemp(join(tmpdir(), 'sm-home-'));
  source = join(home, 'fixture-skills');
  await mkdir(join(home, '.claude'), { recursive: true });
  await mkdir(join(source, 'demo-skill'), { recursive: true });
  await writeFile(
    join(source, 'demo-skill', 'SKILL.md'),
    '---\nname: demo-skill\ndescription: A demo skill used in tests.\n---\n\n# Demo\n',
  );

  vi.stubEnv('HOME', home);
  vi.stubEnv('XDG_STATE_HOME', '');
  vi.stubEnv('XDG_CONFIG_HOME', '');
  vi.stubEnv('DISABLE_TELEMETRY', '1');
  vi.resetModules();
  const { createCore } = await import('#src/create-core.ts');
  core = createCore({ cwd: home });
});

afterAll(async () => {
  await core.dispose();
  vi.unstubAllEnvs();
  await rm(home, { recursive: true, force: true });
});

test('core: installs a local source, lists it, reads its detail and removes it (temp HOME)', async () => {
  // Arrange
  const resolved = await core.sources.resolve({ source: source });
  expect(resolved.skills.map((skill) => skill.name)).toEqual(['demo-skill']);

  // Act
  const job = core.install({
    sourceId: resolved.sourceId,
    scope: 'global',
    skills: ['demo-skill'],
    agents: ['claude-code'],
  });
  await waitForJob(job.id);

  // Assert
  expect(core.jobs.get(job.id)?.status).toBe('succeeded');
  const listed = await core.skills.list('global');
  expect(listed.map((skill) => skill.name)).toEqual(['demo-skill']);
  expect(listed[0]?.status).toBe('tracked');
  expect(listed[0]?.path.startsWith(home)).toBe(true);

  const detail = await core.skills.detail('global', 'demo-skill');
  expect(detail.content).toContain('# Demo');
  expect(detail.files).toContain('SKILL.md');

  const removed = await core.skills.remove({ scope: 'global', names: ['demo-skill'] });
  expect(removed.removed).toEqual(['demo-skill']);
  expect(await core.skills.list('global')).toEqual([]);
});

test('core: reports a missing skill as NOT_FOUND', async () => {
  // Arrange / Act / Assert
  await expect(core.skills.detail('global', 'nope')).rejects.toMatchObject({ code: 'NOT_FOUND' });
});

test('core: fails an install job when the source preview is unknown', async () => {
  // Arrange / Act
  const job = core.install({
    sourceId: 'unknown',
    scope: 'global',
    skills: ['x'],
    agents: ['claude-code'],
  });
  await waitForJob(job.id);

  // Assert
  expect(core.jobs.get(job.id)).toMatchObject({ status: 'failed' });
});
