import { resolvedSourceSchema } from '@skills-manager/shared';
import { useMutation } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';

import type { ResolveSourceRequest } from '@skills-manager/shared';

export function useResolveSource() {
  return useMutation({
    mutationFn: (request: ResolveSourceRequest) =>
      apiRequest('/sources/resolve', resolvedSourceSchema, { method: 'POST', body: request }),
  });
}
