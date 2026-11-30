import { expect, test } from 'vite-plus/test';

import { parseCheckOutput } from '#src/check-parser.ts';

test('parseCheckOutput: extracts outdated and modified skill names', () => {
  // Arrange
  const lines = [
    'Checking for skill updates…',
    '↑ agent-device has an update',
    '  Repository changes: https://github.com/x/y/compare/a...b',
    '✎ my-skill has local changes',
    '6 skill(s) can be updated; run npx skills update to install',
  ];

  // Act
  const result = parseCheckOutput(lines);

  // Assert
  expect(result).toEqual({ outdated: ['agent-device'], modified: ['my-skill'] });
});

test('parseCheckOutput: returns empty lists for unrecognised output', () => {
  // Arrange / Act
  const result = parseCheckOutput(['✓ All global skills are up to date']);

  // Assert
  expect(result).toEqual({ outdated: [], modified: [] });
});
