import { expect, test } from 'vite-plus/test';

import { parsePort } from '#src/utils/parse-port.ts';

test('parsePort: empty means a free port', () => {
  // Arrange / Act / Assert
  expect(parsePort(undefined)).toBe(0);
  expect(parsePort('')).toBe(0);
});

test('parsePort: parses a valid port', () => {
  // Arrange / Act / Assert
  expect(parsePort('4321')).toBe(4321);
});

test('parsePort: rejects out-of-range and non-numeric values', () => {
  // Arrange / Act / Assert
  expect(() => parsePort('70000')).toThrow('Invalid port');
  expect(() => parsePort('abc')).toThrow('Invalid port');
});
