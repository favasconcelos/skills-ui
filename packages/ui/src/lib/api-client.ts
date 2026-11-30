import { apiErrorSchema } from '@skills-manager/shared';

import type { ZodType } from 'zod';

/** Error raised for a failed API call, carrying the HTTP status, error code and optional fix. */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fix: string | undefined;

  constructor(status: number, code: string, message: string, fix?: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.fix = fix;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Calls the local API and validates the response against a shared schema.
 * @param path - Path below `/api`.
 * @param schema - Schema of the expected response body.
 * @param options - Method, JSON body and cancellation signal.
 */
export async function apiRequest<T>(
  path: string,
  schema: ZodType<T>,
  { method = 'GET', body, signal }: ApiRequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiClientError(0, 'NETWORK', 'Cannot reach the skills-manager server.');
  }

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      const { code, message, fix } = parsed.data.error;
      throw new ApiClientError(response.status, code, message, fix);
    }
    throw new ApiClientError(response.status, 'HTTP', `Request failed (${response.status}).`);
  }

  return schema.parse(json);
}
