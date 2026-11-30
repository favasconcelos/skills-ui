import { searchResponseSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { STALE, queryKeys } from '#src/lib/query-keys.ts';

import type { SearchResult } from '@skills-manager/shared';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Searches the skills registry; waits for at least two characters.
 * @param query - Search text.
 */
export function useSearchSkills(query: string): UseQueryResult<SearchResult[]> {
  const trimmed = query.trim();
  return useQuery({
    queryKey: queryKeys.search(trimmed),
    queryFn: ({ signal }) =>
      apiRequest(`/search?q=${encodeURIComponent(trimmed)}`, searchResponseSchema, { signal }),
    enabled: trimmed.length >= 2,
    staleTime: STALE.static,
    select: (data) => data.results,
  });
}
