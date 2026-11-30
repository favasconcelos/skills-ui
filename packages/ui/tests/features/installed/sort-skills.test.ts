import { expect, test } from 'vite-plus/test';

import { sortSkills } from '#src/features/installed/sort-skills.ts';

import type { Skill } from '@skills-manager/shared';
import type { UpdateState } from '#src/features/installed/skill-update-state.ts';

function skill(name: string, overrides: Partial<Skill> = {}): Skill {
  return {
    name,
    description: '',
    scope: 'global',
    path: '/x',
    agents: [],
    status: 'tracked',
    source: null,
    sourceType: null,
    sourceUrl: null,
    renamedFrom: null,
    pluginName: null,
    commit: null,
    installedAt: null,
    updatedAt: null,
    ...overrides,
  };
}

const states = new Map<string, UpdateState>([
  ['alpha', 'current'],
  ['beta', 'outdated'],
  ['gamma', 'untracked'],
  ['delta', 'unchecked'],
]);

const skills = [
  skill('beta', { source: 'z/repo', agents: ['a'], updatedAt: '2026-01-01T00:00:00Z' }),
  skill('alpha', { source: 'a/repo', agents: ['a', 'b', 'c'], updatedAt: '2026-03-01T00:00:00Z' }),
  skill('gamma'),
  skill('delta', { source: 'm/repo', agents: ['a', 'b'], updatedAt: '2026-02-01T00:00:00Z' }),
];

const names = (list: Skill[]) => list.map((item) => item.name);

test('sortSkills: sorts by name in both directions', () => {
  // Arrange / Act / Assert
  expect(names(sortSkills(skills, { key: 'name', direction: 'asc' }, states))).toEqual([
    'alpha',
    'beta',
    'delta',
    'gamma',
  ]);
  expect(names(sortSkills(skills, { key: 'name', direction: 'desc' }, states))).toEqual([
    'gamma',
    'delta',
    'beta',
    'alpha',
  ]);
});

test('sortSkills: local skills (no source) stay last whichever the direction', () => {
  // Arrange / Act / Assert
  expect(names(sortSkills(skills, { key: 'source', direction: 'asc' }, states)).at(-1)).toBe(
    'gamma',
  );
  expect(names(sortSkills(skills, { key: 'source', direction: 'desc' }, states)).at(-1)).toBe(
    'gamma',
  );
});

test('sortSkills: sorts by updated date, newest first when descending', () => {
  // Arrange / Act / Assert
  expect(names(sortSkills(skills, { key: 'updated', direction: 'desc' }, states))).toEqual([
    'alpha',
    'delta',
    'beta',
    'gamma',
  ]);
});

test('sortSkills: status ascending lists skills needing an update first', () => {
  // Arrange / Act
  const result = names(sortSkills(skills, { key: 'status', direction: 'asc' }, states));

  // Assert
  expect(result).toEqual(['beta', 'delta', 'alpha', 'gamma']);
});

test('sortSkills: does not mutate its input and keeps order when there is no sort', () => {
  // Arrange
  const before = names(skills);

  // Act
  const unsorted = sortSkills(skills, null, states);
  sortSkills(skills, { key: 'name', direction: 'asc' }, states);

  // Assert
  expect(names(unsorted)).toEqual(before);
  expect(names(skills)).toEqual(before);
});
