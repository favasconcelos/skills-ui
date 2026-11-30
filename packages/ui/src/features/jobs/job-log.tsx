import { useEffect, useRef } from 'react';

import { Badge } from '#src/components/ui/badge.tsx';

import type { ReactElement } from 'react';
import type { JobStream } from '#src/hooks/use-job-stream.ts';

const TONE = {
  queued: 'neutral',
  running: 'info',
  succeeded: 'success',
  failed: 'danger',
} as const;

/**
 * Live log output of a job.
 * @param props - Stream returned by `useJobStream`.
 */
export function JobLog({ stream }: { stream: JobStream }): ReactElement {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [stream.logs.length]);

  return (
    <div className="flex flex-col gap-2">
      {stream.job ? (
        <div className="flex items-center gap-2 text-[13px]">
          <Badge tone={TONE[stream.job.status]}>{stream.job.status}</Badge>
          <span className="truncate text-muted">{stream.job.label}</span>
        </div>
      ) : null}
      <pre className="max-h-56 min-h-16 overflow-auto rounded-control border border-border bg-background-subtle p-2 font-mono text-xs leading-5 whitespace-pre-wrap text-muted">
        {stream.logs.length > 0 ? stream.logs.join('\n') : 'Waiting for output…'}
        <div ref={endRef} />
      </pre>
    </div>
  );
}
