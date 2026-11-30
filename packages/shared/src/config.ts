import { z } from 'zod';

import { scopeSchema } from './skill.ts';

export const appConfigSchema = z.object({
  scopes: z.array(scopeSchema).min(1),
  defaultScope: scopeSchema,
  cwd: z.string(),
  skillsVersion: z.string(),
  autoCheck: z.boolean(),
});
export type AppConfig = z.infer<typeof appConfigSchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fix: z.string().optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
