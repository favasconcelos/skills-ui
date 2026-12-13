import { createCore } from '@skills-ui/core';
import { expect, test } from 'vite-plus/test';

import { startServer } from '#src/start-server.ts';

import { TOKEN, fakeLib, fakeRunner } from './helpers.ts';

test('startServer: serves the token bootstrap and authenticates the cookie', async () => {
  // Arrange
  const core = createCore({ cwd: '/tmp', lib: fakeLib(), runner: fakeRunner([]) });
  const server = await startServer({ core, scopes: ['global'], token: TOKEN, port: 0 });

  try {
    // Act — the printed URL is the one-time token link.
    const bootstrap = await fetch(server.url, { redirect: 'manual' });
    const cookie = (bootstrap.headers.get('set-cookie') ?? '').split(';')[0] ?? '';
    const config = await fetch(`http://127.0.0.1:${server.port}/api/config`, {
      headers: { cookie },
    });
    const unauthorized = await fetch(`http://127.0.0.1:${server.port}/api/config`);

    // Assert
    expect(server.url).toBe(`http://127.0.0.1:${server.port}/?t=${TOKEN}`);
    expect(bootstrap.status).toBe(302);
    expect(bootstrap.headers.get('location')).toBe('/');
    expect(cookie).toContain(TOKEN);
    expect(config.status).toBe(200);
    expect(await config.json()).toMatchObject({ scopes: ['global'], defaultScope: 'global' });
    expect(unauthorized.status).toBe(401);
  } finally {
    await server.close();
    await core.dispose();
  }
});
