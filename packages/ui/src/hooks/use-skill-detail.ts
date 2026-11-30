import { skillDetailSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { Scope } from '@skills-manager/shared';

export function useSkillDetail(scope: Scope, name: string | null) {
  return useQuery({
    queryKey: queryKeys.skills.detail(scope, name ?? ''),
    queryFn: ({ signal }) =>
      apiRequest(`/skills/${encodeURIComponent(name ?? '')}?scope=${scope}`, skillDetailSchema, {
        signal,
      }),
    enabled: name !== null,
  });
}
