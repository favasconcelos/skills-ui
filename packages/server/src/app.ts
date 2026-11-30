import { Hono } from 'hono';

import { mapError } from '#src/errors.ts';
import { configRoutes } from '#src/routes/config-routes.ts';
import { jobsRoutes } from '#src/routes/jobs-routes.ts';
import { searchRoutes } from '#src/routes/search-routes.ts';
import { skillsRoutes } from '#src/routes/skills-routes.ts';
import { sourcesRoutes } from '#src/routes/sources-routes.ts';
import { hostGuard, requireToken, tokenBootstrap } from '#src/security.ts';
import { createStaticHandler } from '#src/static-files.ts';

import type { Core } from '@skills-manager/core';
import type { Scope } from '@skills-manager/shared';

export interface AppOptions {
  core: Core;
  scopes: readonly Scope[];
  token: string;
  /** Absolute directory with the built UI. */
  uiDir?: string;
  /** Whether the UI checks for updates by itself when it opens. Defaults to true. */
  autoCheck?: boolean;
}

/**
 * Builds the Hono app: guarded JSON API under `/api` plus the static UI.
 * @param options - Core services, enabled scopes, access token, UI directory and auto-check flag.
 */
export function createApp({ core, scopes, token, uiDir, autoCheck = true }: AppOptions): Hono {
  const app = new Hono();
  const deps = { core, scopes, autoCheck };

  app.use('*', hostGuard());
  app.use('*', tokenBootstrap(token));

  const api = new Hono();
  api.use('*', requireToken(token));
  api.use('*', async (c, next) => {
    await next();
    c.header('Cache-Control', 'no-store');
  });
  api.route('/', configRoutes(deps));
  api.route('/', skillsRoutes(deps));
  api.route('/', searchRoutes(deps));
  api.route('/', sourcesRoutes(deps));
  api.route('/', jobsRoutes(deps));
  api.all('*', (c) => c.json({ error: { code: 'NOT_FOUND', message: 'Unknown API route.' } }, 404));

  app.route('/api', api);
  app.get('*', createStaticHandler(uiDir));

  app.onError((error, c) => {
    const { status, body } = mapError(error);
    if (status === 500) console.error(error);
    return c.json(body, status);
  });

  return app;
}
