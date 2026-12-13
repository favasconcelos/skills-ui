import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vite-plus/test';

import { SelectField } from '#src/components/ui/select-field.tsx';

afterEach(cleanup);

test('SelectField: keeps the native chevron replaced and pads for it', () => {
  // Arrange / Act
  render(
    <SelectField size="sm" aria-label="Agent">
      <option>All agents</option>
    </SelectField>,
  );

  // Assert
  const select = screen.getByRole('combobox', { name: 'Agent' });
  expect(select.className).toContain('appearance-none');
  expect(select.className).toContain('h-8');
  expect(select.className).toContain('pr-9');
});

test('SelectField: large selects use the large padding step', () => {
  // Arrange / Act
  render(
    <SelectField size="lg" aria-label="Agent">
      <option>All agents</option>
    </SelectField>,
  );

  // Assert
  const select = screen.getByRole('combobox', { name: 'Agent' });
  expect(select.className).toContain('h-10');
  expect(select.className).toContain('pr-10');
});
