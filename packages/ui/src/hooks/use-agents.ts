import { agentListResponseSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { STALE, queryKeys } from '#src/lib/query-keys.ts';

import type { Agent } from '@skills-manager/shared';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Lists the agents the skills CLI can install to.
 */
export function useAgents(): UseQueryResult<Agent[]> {
  return useQuery({
    queryKey: queryKeys.agents,
    queryFn: ({ signal }) => apiRequest('/agents', agentListResponseSchema, { signal }),
    staleTime: STALE.static,
    select: (data) => data.agents,
  });
}
