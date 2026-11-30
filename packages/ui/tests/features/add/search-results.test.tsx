import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { SearchResults } from '#src/features/add/search-results.tsx';
import { pinClock } from '#tests/helpers/pin-clock.ts';

import type { SearchResult } from '@skills-manager/shared';

pinClock();

afterEach(cleanup);

const results: SearchResult[] = [
  { id: '1', source: 'org/b', skillId: 'b', name: 'beta', installs: 10 },
  { id: '2', source: 'org/a', skillId: 'a', name: 'alpha', installs: 500 },
  { id: '3', source: 'org/c', skillId: 'c', name: 'gamma', installs: 50 },
];

function renderResults() {
  render(
    <SearchResults
      results={results}
      loading={false}
      error={null}
      resolvingId={null}
      onPreview={vi.fn()}
    />,
  );
}

const order = () =>
  within(screen.getByRole('list'))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('p')?.textContent);

test('SearchResults: keeps the API relevance order until a header is clicked', () => {
  // Arrange / Act
  renderResults();

  // Assert
  expect(order()).toEqual(['beta', 'alpha', 'gamma']);
});

test('SearchResults: clicking Skill sorts by name, then reverses, then restores relevance', () => {
  // Arrange
  renderResults();

  // Act / Assert
  fireEvent.click(screen.getByRole('button', { name: 'Sort by Skill' }));
  expect(order()).toEqual(['alpha', 'beta', 'gamma']);

  fireEvent.click(screen.getByRole('button', { name: 'Skill, sorted ascending' }));
  expect(order()).toEqual(['gamma', 'beta', 'alpha']);

  fireEvent.click(screen.getByRole('button', { name: 'Skill, sorted descending' }));
  expect(order()).toEqual(['beta', 'alpha', 'gamma']);
});

test('SearchResults: Installs sorts most-installed first on the first click', () => {
  // Arrange
  renderResults();

  // Act
  fireEvent.click(screen.getByRole('button', { name: 'Sort by Installs' }));

  // Assert
  expect(order()).toEqual(['alpha', 'gamma', 'beta']);
});
