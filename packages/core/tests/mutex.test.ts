import { expect, test } from 'vite-plus/test';

import { createMutex } from '#src/mutex.ts';

test('createMutex: runs tasks one at a time in submission order', async () => {
  // Arrange
  const mutex = createMutex();
  const events: string[] = [];
  const task = (name: string, ms: number) => async () => {
    events.push(`start ${name}`);
    await new Promise((resolve) => setTimeout(resolve, ms));
    events.push(`end ${name}`);
  };

  // Act
  await Promise.all([mutex.run(task('a', 20)), mutex.run(task('b', 1))]);

  // Assert
  expect(events).toEqual(['start a', 'end a', 'start b', 'end b']);
});

test('createMutex: keeps running after a task fails', async () => {
  // Arrange
  const mutex = createMutex();

  // Act
  const failed = mutex.run(() => Promise.reject(new Error('boom')));
  const next = mutex.run(() => Promise.resolve('ok'));

  // Assert
  await expect(failed).rejects.toThrow('boom');
  await expect(next).resolves.toBe('ok');
});
