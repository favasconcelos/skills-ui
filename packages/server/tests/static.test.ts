import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, expect, test } from 'vite-plus/test';

import { createTestApp } from './helpers.ts';

import type { TestApp } from './helpers.ts';

let dir: string;
let app: TestApp;

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'sm-ui-'));
  await mkdir(join(dir, 'assets'));
  await writeFile(join(dir, 'index.html'), '<html>app</html>');
  await writeFile(join(dir, 'assets', 'a.js'), 'console.log(1)');
  await writeFile(join(dir, '..', 'sm-secret.txt'), 'secret').catch(() => undefined);
  app = createTestApp({ uiDir: dir });
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

test('static: serves index.html at the root and as an SPA fallback', async () => {
  // Arrange / Act
  const root = await app.request('/', { token: false });
  const nested = await app.request('/some/route', { token: false });

  // Assert
  expect(await root.text()).toBe('<html>app</html>');
  expect(await nested.text()).toBe('<html>app</html>');
});

test('static: serves hashed assets with an immutable cache header', async () => {
  // Arrange / Act
  const response = await app.request('/assets/a.js', { token: false });

  // Assert
  expect(response.headers.get('content-type')).toContain('javascript');
  expect(response.headers.get('cache-control')).toContain('immutable');
});

test('static: does not serve files outside the UI directory', async () => {
  // Arrange / Act
  const response = await app.request('/..%2F..%2Fetc%2Fhosts.txt', { token: false });

  // Assert
  expect(response.status).toBe(404);
});

test('static: returns 503 with a hint when the UI is not built', async () => {
  // Arrange
  const missing = createTestApp();

  // Act
  const response = await missing.request('/', { token: false });

  // Assert
  expect(response.status).toBe(503);
});
