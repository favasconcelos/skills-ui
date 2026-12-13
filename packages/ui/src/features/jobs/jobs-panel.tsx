import { Activity, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

import { IconButton } from '#src/components/ui/icon-button.tsx';
import { JobLog } from '#src/features/jobs/job-log.tsx';
import { useActiveJob } from '#src/hooks/use-active-job.ts';
import { useJobStream } from '#src/hooks/use-job-stream.ts';
import { useJobs } from '#src/hooks/use-jobs.ts';
import { cn } from '#src/lib/cn.ts';

import type { ReactElement } from 'react';

/**
 * Collapsible activity panel listing jobs and streaming the selected one.
 */
export function JobsPanel(): ReactElement | null {
  const { activeJobId, openJob } = useActiveJob();
  const { data: jobs = [] } = useJobs();
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (activeJobId) setExpanded(true);
  }, [activeJobId]);

  const selectedId = activeJobId ?? jobs[0]?.id ?? null;
  const stream = useJobStream(expanded ? selectedId : null);
  const running = jobs.filter((job) => job.status === 'running' || job.status === 'queued').length;

  if (jobs.length === 0 && !activeJobId) return null;

  return (
    <aside
      aria-label="Activity"
      className="fixed right-4 bottom-4 z-20 w-[min(420px,calc(100vw-2rem))] overflow-hidden rounded-control border border-border-control bg-background shadow-lg"
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="flex flex-1 items-center gap-2 rounded-sm text-left text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus/20"
        >
          <Activity aria-hidden className={cn('size-4', running > 0 && 'text-info')} />
          Activity
          {running > 0 ? <span className="text-info">{running} running</span> : null}
        </button>
        <IconButton
          size="xs"
          label={expanded ? 'Collapse activity' : 'Expand activity'}
          onClick={() => setExpanded((value) => !value)}
        >
          <ChevronDown className={cn('size-4 transition-transform', !expanded && 'rotate-180')} />
        </IconButton>
      </div>

      {expanded ? (
        <div className="flex flex-col gap-3 border-t border-border p-3">
          {jobs.length > 1 ? (
            <ul className="flex max-h-24 flex-col gap-0.5 overflow-y-auto">
              {jobs.slice(0, 8).map((job) => (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => openJob(job.id)}
                    className={cn(
                      'w-full truncate rounded-sm px-2 py-1 text-left text-[13px] outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus/20',
                      job.id === selectedId ? 'text-foreground' : 'text-muted',
                    )}
                  >
                    {job.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <JobLog stream={stream} />
        </div>
      ) : null}
    </aside>
  );
}
