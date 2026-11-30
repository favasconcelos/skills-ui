import { expect, test } from 'vite-plus/test';

import { filterSkills } from '#src/features/installed/filter-skills.ts';

import type { Skill } from '@skills-manager/shared';
import type { UpdateState } from '#src/features/installed/skill-update-state.ts';

function skill(overrides: Partial<Skill>): Skill {
  return {
    name: 'demo',
    description: 'Demo',
    scope: 'global',
    path: '/x',
    agents: ['claude-code'],
    status: 'tracked',
    source: 'owner/repo',
    sourceType: 'github',
    sourceUrl: null,
    renamedFrom: null,
    pluginName: null,
    commit: null,
    installedAt: null,
    updatedAt: null,
    ...overrides,
  };
}

const skills = [
  skill({ name: 'alpha', description: 'React helper' }),
  skill({ name: 'beta', status: 'untracked', source: null, agents: ['codex'] }),
  skill({ name: 'gamma', source: 'acme/tools' }),
];
const none = new Map<string, UpdateState>();

test('filterSkills: matches the query against name, description and source', () => {
  // Arrange / Act / Assert
  expect(filterSkills(skills, { query: 'react', agent: '', status: 'all' }, none)).toHaveLength(1);
  expect(filterSkills(skills, { query: 'ACME', agent: '', status: 'all' }, none)[0]?.name).toBe(
    'gamma',
  );
});

test('filterSkills: filters by agent', () => {
  // Arrange / Act
  const result = filterSkills(skills, { query: '', agent: 'codex', status: 'all' }, none);

  // Assert
  expect(result.map((item) => item.name)).toEqual(['beta']);
});

test('filterSkills: shows only skills with updates or only untracked skills', () => {
  // Arrange
  const outdated = new Map<string, UpdateState>([['gamma', 'outdated']]);

  // Act / Assert
  expect(
    filterSkills(skills, { query: '', agent: '', status: 'updates' }, outdated).map((s) => s.name),
  ).toEqual(['gamma']);
  expect(
    filterSkills(skills, { query: '', agent: '', status: 'untracked' }, none).map((s) => s.name),
  ).toEqual(['beta']);
});
