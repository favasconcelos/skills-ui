import type { Scope } from '@skills-manager/shared';

export const STALE = {
  default: 15_000,
  static: 5 * 60_000,
} as const;

export const queryKeys = {
  config: ['config'] as const,
  agents: ['agents'] as const,
  skills: {
    root: ['skills'] as const,
    list: (scope: Scope) => ['skills', 'list', scope] as const,
    detail: (scope: Scope, name: string) => ['skills', 'detail', scope, name] as const,
  },
  search: (query: string) => ['search', query] as const,
  jobs: ['jobs'] as const,
};
