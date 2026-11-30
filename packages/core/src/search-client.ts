import { z } from 'zod';

import { CoreError } from '#src/errors.ts';

import type { SearchResponse } from '@skills-manager/shared';

const DEFAULT_BASE_URL = 'https://skills.sh';
const TIMEOUT_MS = 10_000;

const upstreamSchema = z.object({
  skills: z.array(
    z.object({
      id: z.string(),
      source: z.string(),
      skillId: z.string(),
      name: z.string(),
      installs: z.number().default(0),
    }),
  ),
});

export interface SearchClient {
  search(query: string, limit?: number): Promise<SearchResponse>;
}

export interface SearchClientOptions {
  fetch?: typeof globalThis.fetch;
  baseUrl?: string;
}

/**
 * Creates the client for the skills.sh search API.
 * @param options - Optional fetch implementation and base URL, for tests.
 */
export function createSearchClient({
  fetch = globalThis.fetch,
  baseUrl = DEFAULT_BASE_URL,
}: SearchClientOptions = {}): SearchClient {
  return {
    async search(query, limit = 20) {
      const url = new URL('/api/search', baseUrl);
      url.searchParams.set('q', query);
      url.searchParams.set('limit', String(limit));

      let response: Response;
      try {
        response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch (error) {
        throw new CoreError('UPSTREAM', `skills.sh is unreachable: ${String(error)}`);
      }
      if (!response.ok) {
        throw new CoreError('UPSTREAM', `skills.sh responded with ${response.status}.`);
      }

      const parsed = upstreamSchema.safeParse(await response.json().catch(() => null));
      if (!parsed.success) {
        throw new CoreError('UPSTREAM', 'skills.sh returned an unexpected response.');
      }
      return { query, results: parsed.data.skills };
    },
  };
}
