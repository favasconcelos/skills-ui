import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test';

import { getGlobalLockPath, readLock } from '#src/lock-reader.ts';

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'sm-lock-'));
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dir, { recursive: true, force: true });
});

test('getGlobalLockPath: honours XDG_STATE_HOME like the skills CLI', () => {
  // Arrange / Act
  const path = getGlobalLockPath({ XDG_STATE_HOME: '/state' });

  // Assert
  expect(path).toBe('/state/skills/.skill-lock.json');
});

test('readLock: reads global entries from the lock file', async () => {
  // Arrange
  await mkdir(join(dir, 'skills'), { recursive: true });
  await writeFile(
    join(dir, 'skills', '.skill-lock.json'),
    JSON.stringify({ version: 3, skills: { demo: { source: 'a/b', commit: 'abc' } } }),
  );
  vi.stubEnv('XDG_STATE_HOME', dir);

  // Act
  const lock = await readLock('global', dir);

  // Assert
  expect(lock.get('demo')).toMatchObject({ source: 'a/b', commit: 'abc' });
});

test('readLock: reads the project lock from the working directory', async () => {
  // Arrange
  await writeFile(
    join(dir, 'skills-lock.json'),
    JSON.stringify({ version: 2, skills: { local: { source: 'x/y' } } }),
  );

  // Act
  const lock = await readLock('project', dir);

  // Assert
  expect([...lock.keys()]).toEqual(['local']);
});

test('readLock: returns an empty map when the file is missing or invalid', async () => {
  // Arrange
  await writeFile(join(dir, 'skills-lock.json'), 'not json');

  // Act / Assert
  expect((await readLock('project', dir)).size).toBe(0);
  expect((await readLock('project', join(dir, 'missing'))).size).toBe(0);
});
