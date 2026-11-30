import { z } from 'zod';

export const scopeSchema = z.enum(['global', 'project']);
export type Scope = z.infer<typeof scopeSchema>;

export const skillStatusSchema = z.enum(['tracked', 'untracked']);
export type SkillStatus = z.infer<typeof skillStatusSchema>;

export const skillSchema = z.object({
  name: z.string(),
  description: z.string(),
  scope: scopeSchema,
  path: z.string(),
  agents: z.array(z.string()),
  status: skillStatusSchema,
  source: z.string().nullable(),
  sourceType: z.string().nullable(),
  sourceUrl: z.string().nullable(),
  renamedFrom: z.string().nullable(),
  pluginName: z.string().nullable(),
  commit: z.string().nullable(),
  installedAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
});
export type Skill = z.infer<typeof skillSchema>;

export const skillListResponseSchema = z.object({
  skills: z.array(skillSchema),
});
export type SkillListResponse = z.infer<typeof skillListResponseSchema>;

export const skillDetailSchema = z.object({
  skill: skillSchema,
  content: z.string(),
  files: z.array(z.string()),
});
export type SkillDetail = z.infer<typeof skillDetailSchema>;

export const removeRequestSchema = z.object({
  scope: scopeSchema,
  names: z.array(z.string().min(1)).min(1),
  agents: z.array(z.string().min(1)).optional(),
});
export type RemoveRequest = z.infer<typeof removeRequestSchema>;

export const removeResponseSchema = z.object({
  removed: z.array(z.string()),
  notFound: z.array(z.string()),
  failed: z.array(z.object({ skill: z.string(), message: z.string() })),
});
export type RemoveResponse = z.infer<typeof removeResponseSchema>;
