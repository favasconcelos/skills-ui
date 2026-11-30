import { appConfigSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { STALE, queryKeys } from '#src/lib/query-keys.ts';

import type { AppConfig } from '@skills-manager/shared';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Reads the server configuration (scopes, working directory, versions).
 */
export function useAppConfig(): UseQueryResult<AppConfig> {
  return useQuery({
    queryKey: queryKeys.config,
    queryFn: ({ signal }) => apiRequest('/config', appConfigSchema, { signal }),
    staleTime: STALE.static,
  });
}
