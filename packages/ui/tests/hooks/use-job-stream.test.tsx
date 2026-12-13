import { QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { useJobStream } from '#src/hooks/use-job-stream.ts';
import { createTestQueryClient } from '#tests/helpers/create-test-query-client.ts';
import { FakeEventSource } from '#tests/helpers/fake-event-source.ts';

import type { Job } from '@skills-ui/shared';
import type { ReactNode } from 'react';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  FakeEventSource.reset();
});

function job(overrides: Partial<Job> = {}): Job {
  return {
    id: 'job-1',
    kind: 'install',
    label: 'Install alpha',
    scope: 'global',
    targets: ['alpha'],
    status: 'running',
    createdAt: '2026-11-30T10:00:00.000Z',
    finishedAt: null,
    error: null,
    checkResult: null,
    ...overrides,
  };
}

function setup() {
  vi.stubGlobal('EventSource', FakeEventSource);
  const queryClient = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

test('useJobStream: opens the job stream and collects logs and status events', () => {
  // Arrange
  const { wrapper } = setup();
  const { result } = renderHook(() => useJobStream('job-1'), { wrapper });
  const source = FakeEventSource.last();

  // Act
  act(() => {
    source.emit('log', { type: 'log', line: 'Installing alpha' });
    source.emit('status', { type: 'status', job: job() });
  });

  // Assert
  expect(source.url).toBe('/api/jobs/job-1/events');
  expect(result.current.logs).toEqual(['Installing alpha']);
  expect(result.current.job).toMatchObject({ id: 'job-1', status: 'running' });
});

test('useJobStream: closes on a terminal status and refreshes skills and jobs', () => {
  // Arrange
  const { queryClient, wrapper } = setup();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const { result } = renderHook(() => useJobStream('job-1'), { wrapper });
  const source = FakeEventSource.last();

  // Act
  act(() => {
    source.emit('status', { type: 'status', job: job({ status: 'succeeded' }) });
  });

  // Assert
  expect(result.current.job?.status).toBe('succeeded');
  expect(source.closed).toBe(true);
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['skills'] });
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['jobs'] });
});

test('useJobStream: ignores events that do not match the shared schema', () => {
  // Arrange
  const { wrapper } = setup();
  const { result } = renderHook(() => useJobStream('job-1'), { wrapper });
  const source = FakeEventSource.last();

  // Act
  act(() => {
    source.emit('status', { type: 'unknown' });
    source.emit('log', { type: 'log', line: 42 });
  });

  // Assert
  expect(result.current.job).toBeNull();
  expect(result.current.logs).toEqual([]);
});

test('useJobStream: starts with an empty state when there is no job', () => {
  // Arrange
  const { wrapper } = setup();

  // Act
  const { result } = renderHook(() => useJobStream(null), { wrapper });

  // Assert
  expect(FakeEventSource.instances).toHaveLength(0);
  expect(result.current).toMatchObject({ job: null, logs: [] });
});

test('useJobStream: resets when the followed job changes and closes on unmount', () => {
  // Arrange
  const { wrapper } = setup();
  const { result, rerender, unmount } = renderHook(({ id }: { id: string }) => useJobStream(id), {
    wrapper,
    initialProps: { id: 'job-1' },
  });
  act(() => {
    FakeEventSource.last().emit('log', { type: 'log', line: 'first' });
  });

  // Act
  rerender({ id: 'job-2' });

  // Assert
  expect(result.current.logs).toEqual([]);
  expect(FakeEventSource.last().url).toBe('/api/jobs/job-2/events');

  // Act
  const second = FakeEventSource.last();
  unmount();

  // Assert
  expect(second.closed).toBe(true);
});
