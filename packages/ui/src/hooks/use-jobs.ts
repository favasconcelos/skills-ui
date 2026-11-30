import { jobListResponseSchema } from '@skills-manager/shared';
import { useQuery } from '@tanstack/react-query';

import { apiRequest } from '#src/lib/api-client.ts';
import { queryKeys } from '#src/lib/query-keys.ts';

import type { Job } from '@skills-manager/shared';
import type { UseQueryResult } from '@tanstack/react-query';

const POLL_MS = 1500;

/**
 * Lists jobs, polling while any job is queued or running.
 */
export function useJobs(): UseQueryResult<Job[]> {
  return useQuery({
    queryKey: queryKeys.jobs,
    queryFn: ({ signal }) => apiRequest('/jobs', jobListResponseSchema, { signal }),
    select: (data) => data.jobs,
    refetchInterval: (query) =>
      query.state.data?.jobs.some((job) => job.status === 'queued' || job.status === 'running')
        ? POLL_MS
        : false,
  });
}
