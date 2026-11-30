import { skillListResponseSchema } from '@skills-manager/shared';
import type { Scope } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

export function useSkills(scope: Scope) {
  return useQuery({
    queryKey: queryKeys.skills.list(scope),
    queryFn: ({ signal }) =>
      apiRequest(`/skills?scope=${scope}`, skillListResponseSchema, { signal }),
    select: (data) => data.skills,
  });
}
