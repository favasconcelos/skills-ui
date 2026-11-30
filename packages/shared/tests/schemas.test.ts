import { expect, test } from 'vite-plus/test';

import { installRequestSchema, jobEventSchema, scopeSchema } from '#src/index.ts';

test('scopeSchema: accepts only global and project', () => {
  // Arrange / Act / Assert
  expect(scopeSchema.safeParse('global').success).toBe(true);
  expect(scopeSchema.safeParse('user').success).toBe(false);
});

test('installRequestSchema: requires at least one skill and one agent', () => {
  // Arrange
  const base = { sourceId: 's', scope: 'global' };

  // Act / Assert
  expect(installRequestSchema.safeParse({ ...base, skills: [], agents: ['a'] }).success).toBe(
    false,
  );
  expect(installRequestSchema.safeParse({ ...base, skills: ['x'], agents: [] }).success).toBe(
    false,
  );
  expect(installRequestSchema.safeParse({ ...base, skills: ['x'], agents: ['a'] }).success).toBe(
    true,
  );
});

test('jobEventSchema: discriminates log and status events', () => {
  // Arrange / Act / Assert
  expect(jobEventSchema.safeParse({ type: 'log', line: 'x' }).success).toBe(true);
  expect(jobEventSchema.safeParse({ type: 'other' }).success).toBe(false);
});
