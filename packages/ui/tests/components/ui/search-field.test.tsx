import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vite-plus/test';

import { SearchField } from '#src/components/ui/search-field.tsx';

afterEach(cleanup);

test('SearchField: sm and md follow the shared control scale', () => {
  // Arrange / Act
  const { rerender } = render(<SearchField size="sm" aria-label="Search" />);
  const input = screen.getByRole('textbox', { name: 'Search' });

  // Assert
  expect(input.className).toContain('h-8');
  expect(input.className).toContain('pl-9');

  // Act
  rerender(<SearchField aria-label="Search" />);

  // Assert
  expect(input.className).toContain('h-9');
  expect(input.className).toContain('pl-10');
});

test('SearchField: lg matches the large field height and icon inset', () => {
  // Arrange / Act
  render(<SearchField size="lg" aria-label="Search or source" />);

  // Assert
  const input = screen.getByRole('textbox', { name: 'Search or source' });
  expect(input.className).toContain('h-10');
  expect(input.className).toContain('pl-10');
});
