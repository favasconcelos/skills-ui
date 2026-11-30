import { randomUUID } from 'node:crypto';

import type { CheckResult, Job, JobEvent, JobKind, Scope } from '@skills-manager/shared';

import type { Mutex } from '#src/mutex.ts';

const MAX_JOBS = 50;
const MAX_LOG_LINES = 2000;

export interface JobContext {
  log(line: string): void;
  setCheckResult(result: CheckResult): void;
}

export interface JobSpec {
  kind: JobKind;
  label: string;
  scope: Scope;
  /** Skill names the job acts on; empty means all. */
  targets: string[];
}

export interface JobManager {
  submit(spec: JobSpec, run: (context: JobContext) => Promise<void>): Job;
  list(): Job[];
  get(id: string): Job | undefined;
  /** Replays the log and current status, then forwards live events. Returns an unsubscribe. */
  subscribe(id: string, listener: (event: JobEvent) => void): (() => void) | undefined;
}

interface JobRecord {
  job: Job;
  logs: string[];
  listeners: Set<(event: JobEvent) => void>;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Creates the in-memory job manager. Jobs run one at a time through the shared mutex.
 * @param mutex - Mutex shared with every other write operation.
 */
export function createJobManager(mutex: Mutex): JobManager {
  const records = new Map<string, JobRecord>();

  function emit(record: JobRecord, event: JobEvent): void {
    for (const listener of record.listeners) listener(event);
  }

  function update(record: JobRecord, patch: Partial<Job>): void {
    record.job = { ...record.job, ...patch };
    emit(record, { type: 'status', job: record.job });
  }

  function prune(): void {
    while (records.size > MAX_JOBS) {
      const oldest = records.keys().next().value;
      if (oldest === undefined) return;
      records.delete(oldest);
    }
  }

  return {
    submit(spec, run) {
      const record: JobRecord = {
        job: {
          id: randomUUID(),
          ...spec,
          status: 'queued',
          createdAt: new Date().toISOString(),
          finishedAt: null,
          error: null,
          checkResult: null,
        },
        logs: [],
        listeners: new Set(),
      };
      records.set(record.job.id, record);
      prune();

      const context: JobContext = {
        log(line) {
          if (record.logs.length >= MAX_LOG_LINES) record.logs.shift();
          record.logs.push(line);
          emit(record, { type: 'log', line });
        },
        setCheckResult(checkResult) {
          record.job = { ...record.job, checkResult };
        },
      };

      void mutex.run(async () => {
        update(record, { status: 'running' });
        try {
          await run(context);
          update(record, { status: 'succeeded', finishedAt: new Date().toISOString() });
        } catch (error) {
          const message = errorMessage(error);
          context.log(`error: ${message}`);
          update(record, {
            status: 'failed',
            error: message,
            finishedAt: new Date().toISOString(),
          });
        }
      });

      return record.job;
    },

    list() {
      return [...records.values()].map((record) => record.job).reverse();
    },

    get(id) {
      return records.get(id)?.job;
    },

    subscribe(id, listener) {
      const record = records.get(id);
      if (!record) return undefined;

      for (const line of record.logs) listener({ type: 'log', line });
      listener({ type: 'status', job: record.job });
      record.listeners.add(listener);
      return () => record.listeners.delete(listener);
    },
  };
}
