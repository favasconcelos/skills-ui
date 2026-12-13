import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vite-plus/test';

import { MarkdownView } from '#src/components/markdown-view.tsx';

afterEach(cleanup);

test('MarkdownView: renders headings, lists and links with the app styling', () => {
  // Arrange
  const content = '# Title\n\n- one\n- two\n\nA [link](https://example.test).\n';

  // Act
  render(<MarkdownView content={content} />);

  // Assert
  expect(screen.getByRole('heading', { name: 'Title' }).tagName).toBe('H1');
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  const link = screen.getByRole('link', { name: 'link' });
  expect(link.getAttribute('href')).toBe('https://example.test');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(link.getAttribute('rel')).toBe('noreferrer');
});

test('MarkdownView: does not render the YAML frontmatter', () => {
  // Arrange
  const content = '---\nname: demo\ndescription: A demo\n---\n\n# Title\n';

  // Act
  render(<MarkdownView content={content} />);

  // Assert
  expect(screen.getByRole('heading', { name: 'Title' })).toBeTruthy();
  expect(screen.queryByText(/description: A demo/)).toBeNull();
});
