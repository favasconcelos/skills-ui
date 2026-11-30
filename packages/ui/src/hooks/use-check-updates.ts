import { jobResponseSchema } from '@skills-manager/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useActiveJob } from '#src/hooks/use-active-job.ts';
import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { CheckRequest, JobResponse } from '@skills-manager/shared';
import type { UseMutationResult } from '@tanstack/react-query';

export interface UseCheckUpdatesOptions {
  /** Open the activity panel on the new job. Defaults to true. */
  openPanel?: boolean;
}

/**
 * Starts an update check job.
 * @param options - Whether to open the activity panel on the new job.
 */
export function useCheckUpdates({
  openPanel = true,
}: UseCheckUpdatesOptions = {}): UseMutationResult<JobResponse, Error, CheckRequest> {
  const queryClient = useQueryClient();
  const { openJob } = useActiveJob();

  return useMutation({
    mutationFn: (request: CheckRequest) =>
      apiRequest('/check', jobResponseSchema, { method: 'POST', body: request }),
    onSuccess: ({ job }) => {
      if (openPanel) openJob(job.id);
      return queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
    },
  });
}
