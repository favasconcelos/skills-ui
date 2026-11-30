import { expect, test } from 'vite-plus/test';

import { looksLikeSource } from '#src/features/add/looks-like-source.ts';

test('looksLikeSource: recognises repo shorthands, URLs, git addresses and paths', () => {
  // Arrange / Act / Assert
  for (const value of [
    'vercel-labs/agent-skills',
    'owner/repo@skill',
    'https://github.com/a/b',
    'git@github.com:a/b.git',
    './local-skills',
    '/abs/path',
    '~/skills',
  ]) {
    expect(looksLikeSource(value), value).toBe(true);
  }
});

test('looksLikeSource: treats free text as a search query', () => {
  // Arrange / Act / Assert
  for (const value of ['react best practices', 'react', 'a / b', '']) {
    expect(looksLikeSource(value), value).toBe(false);
  }
});
