import { expect, test } from 'vite-plus/test';

import { getUpdateState } from '#src/features/installed/skill-update-state.ts';

import type { Skill } from '@skills-manager/shared';
import type { UpdateStatus } from '#src/hooks/use-update-status.ts';

const CHECKED_AT = '2026-11-30T10:00:00.000Z';

function skill(overrides: Partial<Skill> = {}): Skill {
  return {
    name: 'demo',
    description: 'Demo',
    scope: 'global',
    path: '/x',
    agents: [],
    status: 'tracked',
    source: 'a/b',
    sourceType: 'github',
    sourceUrl: null,
    renamedFrom: null,
    pluginName: null,
    commit: null,
    installedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
    ...overrides,
  };
}

function status(overrides: Partial<UpdateStatus> = {}): UpdateStatus {
  return { outdated: new Set(), modified: new Set(), checkedAt: CHECKED_AT, ...overrides };
}

test('getUpdateState: untracked skills are never checked', () => {
  // Arrange / Act / Assert
  expect(getUpdateState(skill({ status: 'untracked' }), status())).toBe('untracked');
});

test('getUpdateState: is unchecked until a check has run', () => {
  // Arrange / Act / Assert
  expect(getUpdateState(skill(), status({ checkedAt: null }))).toBe('unchecked');
});

test('getUpdateState: a checked skill that is not reported is current', () => {
  // Arrange / Act / Assert
  expect(getUpdateState(skill(), status())).toBe('current');
});

test('getUpdateState: a reported skill is outdated, modified ones are flagged separately', () => {
  // Arrange / Act / Assert
  expect(getUpdateState(skill(), status({ outdated: new Set(['demo']) }))).toBe('outdated');
  expect(getUpdateState(skill(), status({ modified: new Set(['demo']) }))).toBe('modified');
});

test('getUpdateState: a skill installed after the check is unchecked, not "current"', () => {
  // Arrange
  const fresh = skill({ installedAt: '2026-11-30T11:00:00.000Z' });

  // Act / Assert
  expect(getUpdateState(fresh, status())).toBe('unchecked');
});

test('getUpdateState: a skill updated after the check is no longer outdated', () => {
  // Arrange
  const updated = skill({ updatedAt: '2026-11-30T10:30:00.000Z' });

  // Act / Assert
  expect(getUpdateState(updated, status({ outdated: new Set(['demo']) }))).toBe('current');
});
