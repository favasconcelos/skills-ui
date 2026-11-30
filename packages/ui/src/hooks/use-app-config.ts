import { appConfigSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { STALE, queryKeys } from '#src/lib/query-keys.ts';

export function useAppConfig() {
  return useQuery({
    queryKey: queryKeys.config,
    queryFn: ({ signal }) => apiRequest('/config', appConfigSchema, { signal }),
    staleTime: STALE.static,
  });
}
