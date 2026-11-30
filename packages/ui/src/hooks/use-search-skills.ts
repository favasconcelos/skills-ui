import { searchResponseSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { STALE, queryKeys } from '#src/lib/query-keys.ts';

export function useSearchSkills(query: string) {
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
