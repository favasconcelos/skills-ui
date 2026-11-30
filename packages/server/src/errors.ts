import { isCoreError } from '@skills-manager/core';

import type { ApiError } from '@skills-manager/shared';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

/** Error with an HTTP status, thrown by the HTTP layer itself. */
export class AppError extends Error {
  readonly status: ContentfulStatusCode;
  readonly code: string;

  constructor(status: ContentfulStatusCode, code: string, message: string) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }
}

export interface MappedError {
  status: ContentfulStatusCode;
  body: ApiError;
}

function readString(value: unknown, key: string): string | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const field = (value as Record<string, unknown>)[key];
  return typeof field === 'string' ? field : undefined;
}

/**
 * Maps any thrown value to a status and the uniform error body.
 * @param error - Value caught by the app error handler.
 */
export function mapError(error: unknown): MappedError {
  if (error instanceof AppError) {
    return { status: error.status, body: { error: { code: error.code, message: error.message } } };
  }

  if (isCoreError(error)) {
    const status = { NOT_FOUND: 404, INVALID_INPUT: 400, UPSTREAM: 502 } as const;
    return {
      status: status[error.code],
      body: { error: { code: error.code, message: error.message } },
    };
  }

  const code = readString(error, 'code');
  if (code?.startsWith('SKILLS_')) {
    const fix = readString(error, 'fix');
    return {
      status: 422,
      body: {
        error: { code, message: readString(error, 'message') ?? code, ...(fix ? { fix } : {}) },
      },
    };
  }

  return {
    status: 500,
    body: { error: { code: 'INTERNAL', message: 'Unexpected server error.' } },
  };
}
