import { AppError } from '#src/errors.ts';

import type { Scope } from '@skills-manager/shared';

/**
 * Throws unless the scope was enabled when the server started (`--global` / `--local`).
 * @param scope - Scope requested by the client.
 * @param enabled - Scopes enabled for this run.
 */
export function assertScopeEnabled(scope: Scope, enabled: readonly Scope[]): void {
  if (!enabled.includes(scope)) {
    throw new AppError(403, 'SCOPE_DISABLED', `The "${scope}" scope is not enabled for this run.`);
  }
}
