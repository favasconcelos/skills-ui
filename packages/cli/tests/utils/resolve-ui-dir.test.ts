import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, test } from 'vite-plus/test';

import { resolveUiDir } from '#src/utils/resolve-ui-dir.ts';

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'sm-uidir-'));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

async function makeUi(path: string): Promise<void> {
  await mkdir(path, { recursive: true });
  await writeFile(join(path, 'index.html'), '');
}

test('resolveUiDir: prefers the environment override', async () => {
  // Arrange
  const override = join(dir, 'override');
  await makeUi(override);
  await makeUi(join(dir, 'bundle', 'ui'));

  // Act
  const result = resolveUiDir({ SKILLS_MANAGER_UI_DIR: override }, join(dir, 'bundle'));

  // Assert
  expect(result).toBe(override);
});

test('resolveUiDir: falls back to a ui folder next to the bundle', async () => {
  // Arrange
  await makeUi(join(dir, 'bundle', 'ui'));

  // Act
  const result = resolveUiDir({}, join(dir, 'bundle'));

  // Assert
  expect(result).toBe(join(dir, 'bundle', 'ui'));
});

test('resolveUiDir: returns undefined when nothing is built', () => {
  // Arrange / Act / Assert
  expect(resolveUiDir({}, join(dir, 'bundle', 'dist'))).toBeUndefined();
});
