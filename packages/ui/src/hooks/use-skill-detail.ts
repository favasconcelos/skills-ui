import { skillDetailSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { Scope, SkillDetail } from '@skills-manager/shared';
import type { UseQueryResult } from '@tanstack/react-query';

/**
 * Loads one skill's details; disabled while no name is given.
 * @param scope - Scope the skill lives in.
 * @param name - Skill name, or null for none.
 */
export function useSkillDetail(scope: Scope, name: string | null): UseQueryResult<SkillDetail> {
  return useQuery({
    queryKey: queryKeys.skills.detail(scope, name ?? ''),
    queryFn: ({ signal }) =>
      apiRequest(`/skills/${encodeURIComponent(name ?? '')}?scope=${scope}`, skillDetailSchema, {
        signal,
      }),
    enabled: name !== null,
  });
}
