import { AppError } from '#src/errors.ts';

import type { Context } from 'hono';
import type { ZodType } from 'zod';

function describe(issues: readonly { path: PropertyKey[]; message: string }[]): string {
  return issues.map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`).join('; ');
}

/**
 * Validates a JSON request body with a shared zod schema.
 * @param c - Hono context.
 * @param schema - Schema describing the expected body.
 */
export async function parseBody<T>(c: Context, schema: ZodType<T>): Promise<T> {
  const raw: unknown = await c.req.json().catch(() => undefined);
  const result = schema.safeParse(raw);
  if (!result.success) throw new AppError(400, 'INVALID_REQUEST', describe(result.error.issues));
  return result.data;
}

/**
 * Validates query-string values with a shared zod schema.
 * @param c - Hono context.
 * @param schema - Schema describing the expected query.
 */
export function parseQuery<T>(c: Context, schema: ZodType<T>): T {
  const result = schema.safeParse(c.req.query());
  if (!result.success) throw new AppError(400, 'INVALID_REQUEST', describe(result.error.issues));
  return result.data;
}
