const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/**
 * Formats an ISO timestamp as relative time, e.g. "3 days ago".
 * @param iso - ISO date string.
 * @param now - Reference time in ms; injectable for tests.
 */
export function formatRelative(iso: string, now = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit);
  }
  return 'just now';
}

/**
 * Formats an install count compactly, e.g. 1.2K.
 * @param value - Number of installs.
 */
export function formatCount(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  );
}

/**
 * Builds a browsable URL for a skill source, when it is a known git host.
 * @param source - Source string from the lock file.
 * @param sourceUrl - Clone URL from the lock file.
 */
export function sourceHref(source: string | null, sourceUrl: string | null): string | null {
  if (sourceUrl?.startsWith('https://')) return sourceUrl.replace(/\.git$/, '');
  if (source && /^[\w.-]+\/[\w.-]+$/.test(source)) return `https://github.com/${source}`;
  return null;
}
