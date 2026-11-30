import type { AgentListResponse, AppConfig } from '@skills-manager/shared';
import { Hono } from 'hono';

import type { RouteDeps } from '#src/deps.ts';

export function configRoutes({ core, scopes, autoCheck }: RouteDeps): Hono {
  const app = new Hono();

  app.get('/config', (c) => {
    const config: AppConfig = {
      scopes: [...scopes],
      defaultScope: scopes[0] ?? 'global',
      cwd: core.cwd,
      skillsVersion: core.skillsVersion,
      autoCheck,
    };
    return c.json(config);
  });

  app.get('/agents', async (c) => {
    const body: AgentListResponse = { agents: await core.skills.agents() };
    return c.json(body);
  });

  return app;
}
