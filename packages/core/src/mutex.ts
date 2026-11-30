export interface Mutex {
  run<T>(task: () => Promise<T>): Promise<T>;
}

/**
 * Creates a FIFO mutex so write operations never overlap.
 * Every write touches the same lock file, so they are serialized.
 */
export function createMutex(): Mutex {
  let tail: Promise<unknown> = Promise.resolve();

  return {
    run<T>(task: () => Promise<T>): Promise<T> {
      const result = tail.then(task, task);
      tail = result.catch(() => undefined);
      return result;
    },
  };
}
