import type { Core } from '@skills-ui/core';
import type { Scope } from '@skills-ui/shared';

export interface RouteDeps {
  core: Core;
  scopes: readonly Scope[];
  autoCheck: boolean;
}
