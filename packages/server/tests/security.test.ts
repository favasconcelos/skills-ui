import { expect, test } from 'vite-plus/test';

import { TOKEN, createTestApp } from './helpers.ts';

test('api: rejects requests without the access token', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/config', { token: false });

  // Assert
  expect(response.status).toBe(401);
  expect(await response.json()).toMatchObject({ error: { code: 'UNAUTHORIZED' } });
});

test('api: accepts the token header', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/config');

  // Assert
  expect(response.status).toBe(200);
});

test('bootstrap: a valid ?t= link sets an HttpOnly strict cookie and redirects', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request(`/?t=${TOKEN}`, { token: false });

  // Assert
  expect(response.status).toBe(302);
  expect(response.headers.get('location')).toBe('/');
  const cookie = response.headers.get('set-cookie') ?? '';
  expect(cookie).toContain(TOKEN);
  expect(cookie).toContain('HttpOnly');
  expect(cookie).toContain('SameSite=Strict');
});

test('bootstrap: an invalid ?t= link does not set the token cookie', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/?t=wrong', { token: false });

  // Assert
  expect(response.headers.get('set-cookie') ?? '').not.toContain(TOKEN);
});

test('hostGuard: rejects a foreign Host header (DNS rebinding)', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/config', { headers: { host: 'evil.example:4000' } });

  // Assert
  expect(response.status).toBe(403);
  expect(await response.json()).toMatchObject({ error: { code: 'FORBIDDEN_HOST' } });
});

test('hostGuard: rejects a cross-origin request even with a valid token', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/skills/remove', {
    method: 'POST',
    headers: { origin: 'http://evil.example', 'content-type': 'application/json' },
    body: JSON.stringify({ scope: 'global', names: ['demo'] }),
  });

  // Assert
  expect(response.status).toBe(403);
  expect(await response.json()).toMatchObject({ error: { code: 'FORBIDDEN_ORIGIN' } });
});

test('hostGuard: allows a same-origin request', async () => {
  // Arrange
  const { request } = createTestApp();

  // Act
  const response = await request('/api/config', {
    headers: { origin: 'http://127.0.0.1:4000' },
  });

  // Assert
  expect(response.status).toBe(200);
});
