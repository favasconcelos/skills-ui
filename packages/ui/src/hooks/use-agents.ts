import { agentListResponseSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { STALE, queryKeys } from '#src/lib/query-keys.ts';

export function useAgents() {
  return useQuery({
    queryKey: queryKeys.agents,
    queryFn: ({ signal }) => apiRequest('/agents', agentListResponseSchema, { signal }),
    staleTime: STALE.static,
    select: (data) => data.agents,
  });
}
