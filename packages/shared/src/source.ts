import { z } from 'zod';

import { scopeSchema } from './skill.ts';

export const resolveSourceRequestSchema = z.object({
  source: z.string().trim().min(1),
  ref: z.string().trim().min(1).optional(),
});
export type ResolveSourceRequest = z.infer<typeof resolveSourceRequestSchema>;

export const sourceSkillSchema = z.object({
  name: z.string(),
  description: z.string(),
  path: z.string().nullable(),
  pluginName: z.string().nullable(),
});
export type SourceSkill = z.infer<typeof sourceSkillSchema>;

export const resolvedSourceSchema = z.object({
  sourceId: z.string(),
  input: z.string(),
  type: z.string(),
  url: z.string(),
  ref: z.string().nullable(),
  commit: z.string().nullable(),
  skills: z.array(sourceSkillSchema),
});
export type ResolvedSource = z.infer<typeof resolvedSourceSchema>;

export const installRequestSchema = z.object({
  sourceId: z.string().min(1),
  scope: scopeSchema,
  skills: z.array(z.string().min(1)).min(1),
  agents: z.array(z.string().min(1)).min(1),
});
export type InstallRequest = z.infer<typeof installRequestSchema>;
