import { expect, test } from 'vite-plus/test';

import { createJobManager } from '#src/job-manager.ts';
import { createMutex } from '#src/mutex.ts';

import type { JobEvent } from '@skills-manager/shared';
import type { JobSpec } from '#src/job-manager.ts';

const spec: JobSpec = { kind: 'update', label: 'Update all skills', scope: 'global', targets: [] };

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 10));
}

test('createJobManager: marks a successful job as succeeded and keeps its log', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());

  // Act
  const job = jobs.submit(spec, async (context) => {
    context.log('hello');
  });
  await settle();

  // Assert
  expect(job.status).toBe('queued');
  expect(jobs.get(job.id)?.status).toBe('succeeded');
  const events: JobEvent[] = [];
  jobs.subscribe(job.id, (event) => events.push(event));
  expect(events[0]).toEqual({ type: 'log', line: 'hello' });
  expect(events.at(-1)?.type).toBe('status');
});

test('createJobManager: marks a throwing job as failed with its message', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());

  // Act
  const job = jobs.submit(spec, () => Promise.reject(new Error('nope')));
  await settle();

  // Assert
  expect(jobs.get(job.id)).toMatchObject({ status: 'failed', error: 'nope' });
});

test('createJobManager: runs jobs sequentially', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());
  const order: string[] = [];

  // Act
  jobs.submit(spec, async () => {
    order.push('a:start');
    await new Promise((resolve) => setTimeout(resolve, 20));
    order.push('a:end');
  });
  jobs.submit(spec, async () => {
    order.push('b:start');
  });
  await new Promise((resolve) => setTimeout(resolve, 60));

  // Assert
  expect(order).toEqual(['a:start', 'a:end', 'b:start']);
});

test('createJobManager: subscribe returns undefined for an unknown job', () => {
  // Arrange
  const jobs = createJobManager(createMutex());

  // Act / Assert
  expect(jobs.subscribe('missing', () => {})).toBeUndefined();
});
