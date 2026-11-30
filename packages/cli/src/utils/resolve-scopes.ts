import type { Scope } from '@skills-manager/shared';

export interface ScopeFlags {
  global?: boolean;
  local?: boolean;
}

/**
 * Turns the `--global` / `--local` flags into the enabled scopes.
 * Global is the default; the first scope is the one the UI opens on.
 * @param flags - Parsed CLI flags.
 */
export function resolveScopes({ global, local }: ScopeFlags): Scope[] {
  if (!global && !local) return ['global'];
  const scopes: Scope[] = [];
  if (global) scopes.push('global');
  if (local) scopes.push('project');
  return scopes;
}
