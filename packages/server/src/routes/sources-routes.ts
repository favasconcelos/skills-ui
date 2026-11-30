import { installRequestSchema, resolveSourceRequestSchema } from '@skills-manager/shared';
import { Hono } from 'hono';

import { parseBody } from '#src/parse.ts';
import { assertScopeEnabled } from '#src/scope-guard.ts';

import type { JobResponse, ResolvedSource } from '@skills-manager/shared';
import type { RouteDeps } from '#src/deps.ts';

/**
 * Routes that resolve a skill source and install skills from it.
 * @param deps - Core services and allowed scopes.
 */
export function sourcesRoutes({ core, scopes }: RouteDeps): Hono {
  const app = new Hono();

  app.post('/sources/resolve', async (c) => {
    const request = await parseBody(c, resolveSourceRequestSchema);
    const body: ResolvedSource = await core.sources.resolve(request);
    return c.json(body);
  });

  app.post('/install', async (c) => {
    const request = await parseBody(c, installRequestSchema);
    assertScopeEnabled(request.scope, scopes);
    const body: JobResponse = { job: core.install(request) };
    return c.json(body, 202);
  });

  return app;
}
