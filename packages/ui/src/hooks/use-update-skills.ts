import { jobResponseSchema } from '@skills-manager/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useActiveJob } from '#src/hooks/use-active-job.ts';
import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { JobResponse, UpdateRequest } from '@skills-manager/shared';
import type { UseMutationResult } from '@tanstack/react-query';

/**
 * Starts an update job and opens it in the activity panel.
 */
export function useUpdateSkills(): UseMutationResult<JobResponse, Error, UpdateRequest> {
  const queryClient = useQueryClient();
  const { openJob } = useActiveJob();

  return useMutation({
    mutationFn: (request: UpdateRequest) =>
      apiRequest('/update', jobResponseSchema, { method: 'POST', body: request }),
    onSuccess: ({ job }) => {
      openJob(job.id);
      return queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
    },
  });
}
