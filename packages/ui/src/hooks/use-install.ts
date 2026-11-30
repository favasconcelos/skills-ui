import { jobResponseSchema } from '@skills-manager/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useActiveJob } from '#src/hooks/use-active-job.ts';
import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { InstallRequest, JobResponse } from '@skills-manager/shared';
import type { UseMutationResult } from '@tanstack/react-query';

/**
 * Starts an install job and opens it in the activity panel.
 */
export function useInstall(): UseMutationResult<JobResponse, Error, InstallRequest> {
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
