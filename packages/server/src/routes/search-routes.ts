import { Hono } from 'hono';
import { z } from 'zod';

import type { RouteDeps } from '#src/deps.ts';
import { parseQuery } from '#src/parse.ts';

const searchQuerySchema = z.object({ q: z.string().trim().min(2).max(100) });

export function searchRoutes({ core }: RouteDeps): Hono {
  const app = new Hono();

  app.get('/search', async (c) => {
    const { q } = parseQuery(c, searchQuerySchema);
    return c.json(await core.search.search(q));
  });

  return app;
}
