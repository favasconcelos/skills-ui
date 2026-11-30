import { checkRequestSchema, updateRequestSchema } from '@skills-manager/shared';
import { Hono } from 'hono';
import { streamSSE } from 'hono/streaming';

import { AppError } from '#src/errors.ts';
import { parseBody } from '#src/parse.ts';
import { assertScopeEnabled } from '#src/scope-guard.ts';

import type { JobEvent, JobListResponse, JobResponse } from '@skills-manager/shared';
import type { RouteDeps } from '#src/deps.ts';

function isFinished(event: JobEvent): boolean {
  return (
    event.type === 'status' && (event.job.status === 'succeeded' || event.job.status === 'failed')
  );
}

/**
 * Routes that start update and check jobs and read or stream job state.
 * @param deps - Core services and allowed scopes.
 */
export function jobsRoutes({ core, scopes }: RouteDeps): Hono {
  const app = new Hono();

  app.post('/update', async (c) => {
    const request = await parseBody(c, updateRequestSchema);
    assertScopeEnabled(request.scope, scopes);
    const body: JobResponse = { job: core.update(request) };
    return c.json(body, 202);
  });

  app.post('/check', async (c) => {
    const request = await parseBody(c, checkRequestSchema);
    assertScopeEnabled(request.scope, scopes);
    const body: JobResponse = { job: core.check(request) };
    return c.json(body, 202);
  });

  app.get('/jobs', (c) => {
    const body: JobListResponse = { jobs: core.jobs.list() };
    return c.json(body);
  });

  app.get('/jobs/:id', (c) => {
    const job = core.jobs.get(c.req.param('id'));
    if (!job) throw new AppError(404, 'NOT_FOUND', 'Job not found.');
    const body: JobResponse = { job };
    return c.json(body);
  });

  app.get('/jobs/:id/events', (c) => {
    const id = c.req.param('id');
    if (!core.jobs.get(id)) throw new AppError(404, 'NOT_FOUND', 'Job not found.');

    return streamSSE(c, async (stream) => {
      const queue: JobEvent[] = [];
      let wake: (() => void) | undefined;
      let finished = false;
      let aborted = false;

      const unsubscribe = core.jobs.subscribe(id, (event) => {
        queue.push(event);
        if (isFinished(event)) finished = true;
        wake?.();
      });
      stream.onAbort(() => {
        aborted = true;
        wake?.();
      });

      try {
        for (;;) {
          for (let event = queue.shift(); event; event = queue.shift()) {
            await stream.writeSSE({ event: event.type, data: JSON.stringify(event) });
          }
          if (finished || aborted) break;
          await new Promise<void>((resolve) => {
            wake = resolve;
          });
        }
      } finally {
        unsubscribe?.();
      }
    });
  });

  return app;
}
