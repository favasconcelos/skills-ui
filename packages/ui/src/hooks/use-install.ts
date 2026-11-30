import { jobResponseSchema } from '@skills-manager/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useActiveJob } from '#src/hooks/use-active-job.ts';
import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { InstallRequest } from '@skills-manager/shared';

export function useInstall() {
  const queryClient = useQueryClient();
  const { openJob } = useActiveJob();

  return useMutation({
    mutationFn: (request: InstallRequest) =>
      apiRequest('/install', jobResponseSchema, { method: 'POST', body: request }),
    onSuccess: ({ job }) => {
      openJob(job.id);
      return queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
    },
  });
}
