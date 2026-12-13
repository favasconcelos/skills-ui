import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { SkillRow } from '#src/features/installed/skill-row.tsx';
import { pinClock } from '#tests/helpers/pin-clock.ts';

import type { Skill } from '@skills-ui/shared';

pinClock();

afterEach(cleanup);

const skill: Skill = {
  name: 'demo',
  description: 'A demo skill',
  scope: 'global',
  path: '/x',
  agents: ['claude-code', 'codex'],
  status: 'tracked',
  source: 'owner/repo',
  sourceType: 'github',
  sourceUrl: 'https://github.com/owner/repo.git',
  renamedFrom: null,
  pluginName: null,
  commit: null,
  installedAt: null,
  updatedAt: null,
};

function renderRow(overrides: Partial<Parameters<typeof SkillRow>[0]> = {}) {
  const handlers = { onOpen: vi.fn(), onUpdate: vi.fn(), onRemove: vi.fn() };
  render(
    <ul>
      <SkillRow skill={skill} state="unchecked" busy={false} {...handlers} {...overrides} />
    </ul>,
  );
  return handlers;
}

test('SkillRow: shows name, description and source link', () => {
  // Arrange / Act
  renderRow();

  // Assert
  expect(screen.getByText('demo')).toBeTruthy();
  expect(screen.getByText('A demo skill')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'owner/repo' }).getAttribute('href')).toBe(
    'https://github.com/owner/repo',
  );
});

test('SkillRow: an outdated skill is highlighted, badged and can be updated', () => {
  // Arrange / Act
  renderRow({ state: 'outdated' });

  // Assert
  expect(screen.getByText('Update available')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Update demo' })).toBeTruthy();
  expect(screen.getByRole('listitem').getAttribute('data-state')).toBe('outdated');
});

test('SkillRow: a current skill is badged "Up to date" and offers no update action', () => {
  // Arrange / Act
  renderRow({ state: 'current' });

  // Assert
  expect(screen.getByText('Up to date')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Update demo' })).toBeNull();
});

test('SkillRow: an unchecked skill is labelled and offers no update action', () => {
  // Arrange / Act
  renderRow();

  // Assert
  expect(screen.getByText('Not checked')).toBeTruthy();
  expect(screen.queryByText('Up to date')).toBeNull();
  expect(screen.queryByText('Update available')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Update demo' })).toBeNull();
});

test('SkillRow: an in-flight check is labelled as checking', () => {
  // Arrange / Act
  renderRow({ checking: true });

  // Assert
  expect(screen.getByText('Checking…')).toBeTruthy();
});

test('SkillRow: wires the action buttons to their handlers', () => {
  // Arrange
  const handlers = renderRow({ state: 'outdated' });

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'demo' }));
  fireEvent.click(screen.getByRole('button', { name: 'Update demo' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove demo' }));

  // Assert
  expect(handlers.onOpen).toHaveBeenCalledWith(skill);
  expect(handlers.onUpdate).toHaveBeenCalledWith(skill);
  expect(handlers.onRemove).toHaveBeenCalledWith(skill);
});

test('SkillRow: untracked skills cannot be updated and are labelled', () => {
  // Arrange / Act
  renderRow({
    skill: { ...skill, status: 'untracked', source: null, sourceUrl: null },
    state: 'untracked',
  });

  // Assert
  expect(screen.getByText('Untracked')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Update demo' })).toBeNull();
  expect(screen.getByText('Local')).toBeTruthy();
});

test('SkillRow: disables actions while a job is running', () => {
  // Arrange / Act
  renderRow({ busy: true });

  // Assert
  expect((screen.getByRole('button', { name: 'Remove demo' }) as HTMLButtonElement).disabled).toBe(
    true,
  );
});
