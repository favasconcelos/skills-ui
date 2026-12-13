import { resolvedSourceSchema } from '@skills-ui/shared';
import { useMutation } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';

import type { ResolveSourceRequest, ResolvedSource } from '@skills-ui/shared';
import type { UseMutationResult } from '@tanstack/react-query';

/**
 * Resolves a source string to the skills it contains.
 */
export function useResolveSource(): UseMutationResult<ResolvedSource, Error, ResolveSourceRequest> {
  return useMutation({
    mutationFn: (request: ResolveSourceRequest) =>
      apiRequest('/sources/resolve', resolvedSourceSchema, { method: 'POST', body: request }),
  });
}
