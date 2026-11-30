import { skillListResponseSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { Scope, Skill } from '@skills-manager/shared';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Lists installed skills for a scope.
 * @param scope - Scope to list.
 */
export function useSkills(scope: Scope): UseQueryResult<Skill[]> {
  return useQuery({
    queryKey: queryKeys.skills.list(scope),
    queryFn: ({ signal }) =>
      apiRequest(`/skills?scope=${scope}`, skillListResponseSchema, { signal }),
    select: (data) => data.skills,
  });
}
