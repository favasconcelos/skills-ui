import { expect, test } from 'vite-plus/test';

import { stripFrontmatter } from '#src/lib/strip-frontmatter.ts';

test('stripFrontmatter: removes the YAML block', () => {
  // Arrange
  const markdown = '---\nname: a\ndescription: b\n---\n\n# Title\n';

  // Act / Assert
  expect(stripFrontmatter(markdown)).toBe('# Title\n');
});

test('stripFrontmatter: leaves content without frontmatter untouched', () => {
  // Arrange / Act / Assert
  expect(stripFrontmatter('# Title')).toBe('# Title');
});
