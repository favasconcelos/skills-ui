import { afterEach, beforeEach, vi } from 'vite-plus/test';

export const PINNED_NOW = '2026-11-30T10:00:00.000Z';

/**
 * Pins `Date` to {@link PINNED_NOW} around each test. Timers stay real so
 * `waitFor` and debounced code keep working.
 */
export function pinClock(): void {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(PINNED_NOW));
  });

  afterEach(() => {
    vi.useRealTimers();
  });
}
