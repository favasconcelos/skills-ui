import type { Core } from '@skills-manager/core';
import type { Scope } from '@skills-manager/shared';

export interface RouteDeps {
  core: Core;
  scopes: readonly Scope[];
  autoCheck: boolean;
}
