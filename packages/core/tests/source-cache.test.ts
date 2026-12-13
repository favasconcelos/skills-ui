import { afterEach, expect, test, vi } from 'vite-plus/test';

import { createSourceCache } from '#src/source-cache.ts';

import type { SkillSource } from 'skills';
import type { Mock } from 'vite-plus/test';

interface FakeSource {
  source: SkillSource;
  dispose: Mock<() => Promise<void>>;
}

function createSource(): FakeSource {
  const dispose = vi.fn<() => Promise<void>>(async () => {});
  return {
    source: {
      source: { input: 'a/b', type: 'github', url: 'https://example.test/a/b' },
      skills: [],
      dispose,
    },
    dispose,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

test('createSourceCache: add and get return the same source', async () => {
  // Arrange
  const cache = createSourceCache(1000);
  const { source } = createSource();

  // Act
  const id = cache.add(source);

  // Assert
  expect(cache.get(id)).toBe(source);
  await cache.disposeAll();
});

test('createSourceCache: get refreshes the idle timer', async () => {
  // Arrange
  vi.useFakeTimers();
  const ttlMs = 10;
  const cache = createSourceCache(ttlMs);
  const { source, dispose } = createSource();
  const id = cache.add(source);

  // Act: each get lands before the deadline and pushes it back.
  await vi.advanceTimersByTimeAsync(ttlMs - 4);
  expect(cache.get(id)).toBe(source);
  await vi.advanceTimersByTimeAsync(ttlMs - 4);
  expect(cache.get(id)).toBe(source);

  // Assert
  expect(dispose).not.toHaveBeenCalled();
  await cache.disposeAll();
});

test('createSourceCache: expiry disposes the source and removes it', async () => {
  // Arrange
  vi.useFakeTimers();
  const ttlMs = 10;
  const cache = createSourceCache(ttlMs);
  const { source, dispose } = createSource();
  const id = cache.add(source);

  // Act
  await vi.advanceTimersByTimeAsync(ttlMs + 1);

  // Assert
  expect(dispose).toHaveBeenCalledTimes(1);
  expect(cache.get(id)).toBeUndefined();
  await cache.disposeAll();
  expect(dispose).toHaveBeenCalledTimes(1);
});

test('createSourceCache: disposeAll disposes every source exactly once', async () => {
  // Arrange
  const cache = createSourceCache(1000);
  const first = createSource();
  const second = createSource();
  const firstId = cache.add(first.source);
  const secondId = cache.add(second.source);

  // Act
  await cache.disposeAll();

  // Assert
  expect(first.dispose).toHaveBeenCalledTimes(1);
  expect(second.dispose).toHaveBeenCalledTimes(1);
  expect(cache.get(firstId)).toBeUndefined();
  expect(cache.get(secondId)).toBeUndefined();
  await cache.disposeAll();
  expect(first.dispose).toHaveBeenCalledTimes(1);
  expect(second.dispose).toHaveBeenCalledTimes(1);
});
