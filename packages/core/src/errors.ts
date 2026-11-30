export type CoreErrorCode = 'NOT_FOUND' | 'INVALID_INPUT' | 'UPSTREAM';

/** Typed error thrown by core services; the server maps `code` to a status. */
export class CoreError extends Error {
  readonly code: CoreErrorCode;

  constructor(code: CoreErrorCode, message: string) {
    super(message);
    this.name = 'CoreError';
    this.code = code;
  }
}

/**
 * Narrows an unknown value to a `CoreError`.
 * @param error - Value caught from a failed operation.
 */
export function isCoreError(error: unknown): error is CoreError {
  return error instanceof CoreError;
}
