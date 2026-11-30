import { z } from 'zod';

import { scopeSchema } from './skill.ts';

export const jobKindSchema = z.enum(['install', 'update', 'check']);
export type JobKind = z.infer<typeof jobKindSchema>;

export const jobStatusSchema = z.enum(['queued', 'running', 'succeeded', 'failed']);
export type JobStatus = z.infer<typeof jobStatusSchema>;

export const checkResultSchema = z.object({
  outdated: z.array(z.string()),
  modified: z.array(z.string()),
});
export type CheckResult = z.infer<typeof checkResultSchema>;

export const jobSchema = z.object({
  id: z.string(),
  kind: jobKindSchema,
  label: z.string(),
  scope: scopeSchema,
  targets: z.array(z.string()),
  status: jobStatusSchema,
  createdAt: z.string(),
  finishedAt: z.string().nullable(),
  error: z.string().nullable(),
  checkResult: checkResultSchema.nullable(),
});
export type Job = z.infer<typeof jobSchema>;

export const jobEventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('log'), line: z.string() }),
  z.object({ type: z.literal('status'), job: jobSchema }),
]);
export type JobEvent = z.infer<typeof jobEventSchema>;

export const jobResponseSchema = z.object({ job: jobSchema });
export type JobResponse = z.infer<typeof jobResponseSchema>;

export const jobListResponseSchema = z.object({ jobs: z.array(jobSchema) });
export type JobListResponse = z.infer<typeof jobListResponseSchema>;

export const updateRequestSchema = z.object({
  scope: scopeSchema,
  names: z.array(z.string().min(1)).optional(),
});
export type UpdateRequest = z.infer<typeof updateRequestSchema>;

export const checkRequestSchema = z.object({
  scope: scopeSchema,
});
export type CheckRequest = z.infer<typeof checkRequestSchema>;
