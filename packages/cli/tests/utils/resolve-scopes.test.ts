import { expect, test } from 'vite-plus/test';

import { resolveScopes } from '#src/utils/resolve-scopes.ts';

test('resolveScopes: defaults to global when no flag is given', () => {
  // Arrange / Act / Assert
  expect(resolveScopes({})).toEqual(['global']);
});

test('resolveScopes: --local alone enables only the project scope', () => {
  // Arrange / Act / Assert
  expect(resolveScopes({ local: true })).toEqual(['project']);
});

test('resolveScopes: both flags enable both scopes with global first', () => {
  // Arrange / Act / Assert
  expect(resolveScopes({ global: true, local: true })).toEqual(['global', 'project']);
});
