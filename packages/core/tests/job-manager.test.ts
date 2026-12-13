import { expect, test, vi } from 'vite-plus/test';

import { createJobManager } from '#src/job-manager.ts';
import { createMutex } from '#src/mutex.ts';

import type { JobEvent } from '@skills-ui/shared';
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

test('createJobManager: prunes to the newest 50 jobs, newest first', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());
  const ids: string[] = [];

  // Act
  for (let index = 0; index < 51; index++) {
    ids.push(jobs.submit(spec, async () => {}).id);
  }
  await vi.waitFor(() => expect(jobs.get(ids.at(-1) ?? '')?.status).toBe('succeeded'));

  // Assert
  const listed = jobs.list();
  expect(listed).toHaveLength(50);
  expect(jobs.get(ids[0] ?? '')).toBeUndefined();
  expect(listed[0]?.id).toBe(ids.at(-1));
  expect(listed.at(-1)?.id).toBe(ids[1]);
});

test('createJobManager: keeps only the newest 2000 log lines', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());

  // Act
  const job = jobs.submit(spec, async (context) => {
    for (let index = 0; index < 2005; index++) context.log(`line ${index}`);
  });
  await vi.waitFor(() => expect(jobs.get(job.id)?.status).toBe('succeeded'));

  // Assert
  const events: JobEvent[] = [];
  jobs.subscribe(job.id, (event) => events.push(event));
  const lines = events.flatMap((event) => (event.type === 'log' ? [event.line] : []));
  expect(lines).toHaveLength(2000);
  expect(lines[0]).toBe('line 5');
  expect(lines.at(-1)).toBe('line 2004');
});

test('createJobManager: subscribe replays and unsubscribe stops further events', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const job = jobs.submit(spec, async (context) => {
    context.log('first');
    await gate;
    context.log('second');
  });
  await vi.waitFor(() => expect(jobs.get(job.id)?.status).toBe('running'));

  // Act
  const events: JobEvent[] = [];
  const unsubscribe = jobs.subscribe(job.id, (event) => events.push(event));
  if (!unsubscribe) throw new Error('Expected an unsubscribe function.');
  unsubscribe();
  release();
  await vi.waitFor(() => expect(jobs.get(job.id)?.status).toBe('succeeded'));

  // Assert
  expect(events).toHaveLength(2);
  expect(events[0]).toEqual({ type: 'log', line: 'first' });
  expect(events[1]).toMatchObject({ type: 'status', job: { status: 'running' } });
});

test('createJobManager: keeps the check result on the succeeded job', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());
  const checkResult = { outdated: ['alpha'], modified: ['beta'] };

  // Act
  const job = jobs.submit({ ...spec, kind: 'check', label: 'Check skills' }, async (context) => {
    context.setCheckResult(checkResult);
  });
  await vi.waitFor(() => expect(jobs.get(job.id)?.status).toBe('succeeded'));

  // Assert
  expect(jobs.get(job.id)).toMatchObject({ status: 'succeeded', checkResult });
  const events: JobEvent[] = [];
  jobs.subscribe(job.id, (event) => events.push(event));
  expect(events.at(-1)).toMatchObject({ type: 'status', job: { checkResult } });
});

test('createJobManager: stringifies a non-Error thrown value', async () => {
  // Arrange
  const jobs = createJobManager(createMutex());

  // Act
  const job = jobs.submit(spec, () => Promise.reject('plain failure'));
  await vi.waitFor(() => expect(jobs.get(job.id)?.status).toBe('failed'));

  // Assert
  expect(jobs.get(job.id)).toMatchObject({ status: 'failed', error: 'plain failure' });
  const events: JobEvent[] = [];
  jobs.subscribe(job.id, (event) => events.push(event));
  expect(events[0]).toEqual({ type: 'log', line: 'error: plain failure' });
});
