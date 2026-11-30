import { removeResponseSchema } from '@skills-manager/shared';
import type { RemoveRequest } from '@skills-manager/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

export function useRemoveSkills() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: RemoveRequest) =>
      apiRequest('/skills/remove', removeResponseSchema, { method: 'POST', body: request }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.skills.root }),
  });
}
