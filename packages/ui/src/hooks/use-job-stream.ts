import { jobEventSchema } from '@skills-manager/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { queryKeys } from '#src/lib/query-keys.ts';

import type { Job } from '@skills-manager/shared';

export interface JobStream {
  job: Job | null;
  logs: string[];
}

/**
 * Streams a job's log and status over SSE. When the job ends the skills and jobs
 * queries are refreshed so the UI reflects the new state.
 * @param jobId - Job to follow, or null for none.
 */
export function useJobStream(jobId: string | null): JobStream {
  const queryClient = useQueryClient();
  const [state, setState] = useState<JobStream & { id: string | null }>({
    id: null,
    job: null,
    logs: [],
  });

  useEffect(() => {
    if (!jobId) return;
    const source = new EventSource(`/api/jobs/${jobId}/events`);

    const handle = (message: MessageEvent<string>): void => {
      const parsed = jobEventSchema.safeParse(JSON.parse(message.data));
      if (!parsed.success) return;
      const event = parsed.data;

      setState((previous) => {
        const base = previous.id === jobId ? previous : { id: jobId, job: null, logs: [] };
        return event.type === 'log'
          ? { ...base, logs: [...base.logs, event.line] }
          : { ...base, job: event.job };
      });

      if (event.type === 'status' && ['succeeded', 'failed'].includes(event.job.status)) {
        source.close();
        void queryClient.invalidateQueries({ queryKey: queryKeys.skills.root });
        void queryClient.invalidateQueries({ queryKey: queryKeys.jobs });
      }
    };

    source.addEventListener('log', handle as EventListener);
    source.addEventListener('status', handle as EventListener);
    source.onerror = () => source.close();

    return () => source.close();
  }, [jobId, queryClient]);

  return state.id === jobId ? state : { job: null, logs: [] };
}
