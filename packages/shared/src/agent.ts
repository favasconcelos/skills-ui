import { z } from 'zod';

export const agentSchema = z.object({
  id: z.string(),
  name: z.string(),
  detected: z.boolean(),
  universal: z.boolean(),
  supportsGlobal: z.boolean(),
});
export type Agent = z.infer<typeof agentSchema>;

export const agentListResponseSchema = z.object({
  agents: z.array(agentSchema),
});
export type AgentListResponse = z.infer<typeof agentListResponseSchema>;
