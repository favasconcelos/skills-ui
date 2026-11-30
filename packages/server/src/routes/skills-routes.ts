import { removeRequestSchema, scopeSchema } from '@skills-manager/shared';
import { Hono } from 'hono';
import { z } from 'zod';

import { parseBody, parseQuery } from '#src/parse.ts';
import { assertScopeEnabled } from '#src/scope-guard.ts';

import type { RemoveResponse, SkillDetail, SkillListResponse } from '@skills-manager/shared';
import type { RouteDeps } from '#src/deps.ts';

const scopeQuerySchema = z.object({ scope: scopeSchema });

/**
 * Routes that list, inspect and remove installed skills.
 * @param deps - Core services and allowed scopes.
 */
export function skillsRoutes({ core, scopes }: RouteDeps): Hono {
  const app = new Hono();

  app.get('/skills', async (c) => {
    const { scope } = parseQuery(c, scopeQuerySchema);
    assertScopeEnabled(scope, scopes);
    const body: SkillListResponse = { skills: await core.skills.list(scope) };
    return c.json(body);
  });

  app.get('/skills/:name', async (c) => {
    const { scope } = parseQuery(c, scopeQuerySchema);
    assertScopeEnabled(scope, scopes);
    const body: SkillDetail = await core.skills.detail(scope, c.req.param('name'));
    return c.json(body);
  });

  app.post('/skills/remove', async (c) => {
    const request = await parseBody(c, removeRequestSchema);
    assertScopeEnabled(request.scope, scopes);
    const body: RemoveResponse = await core.skills.remove(request);
    return c.json(body);
  });

  return app;
}
