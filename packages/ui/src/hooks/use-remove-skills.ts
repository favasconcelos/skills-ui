import { removeResponseSchema } from '@skills-manager/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { RemoveRequest, RemoveResponse } from '@skills-manager/shared';
import type { UseMutationResult } from '@tanstack/react-query';

/**
 * Removes skills and refreshes the skills queries.
 */
export function useRemoveSkills(): UseMutationResult<RemoveResponse, Error, RemoveRequest> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RemoveRequest) =>
      apiRequest('/skills/remove', removeResponseSchema, { method: 'POST', body: request }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.skills.root }),
  });
}
