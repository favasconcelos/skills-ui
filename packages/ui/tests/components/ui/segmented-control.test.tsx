import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vite-plus/test';

import { SegmentedControl } from '#src/components/ui/segmented-control.tsx';

afterEach(cleanup);

const options = [
  { value: 'all', label: 'All' },
  { value: 'updates', label: 'Updates' },
  { value: 'untracked', label: 'Untracked' },
] as const;

test('SegmentedControl: marks the chosen option and reports changes', () => {
  // Arrange
  const onChange = vi.fn();
  render(<SegmentedControl label="Status" options={options} value="all" onChange={onChange} />);

  // Assert
  const selected = screen.getByRole('radio', { name: 'All' });
  const unselected = screen.getByRole('radio', { name: 'Updates' });
  expect(selected.getAttribute('aria-checked')).toBe('true');
  expect(selected.className).toContain('bg-control-selected');
  expect(unselected.className).not.toContain('bg-control-selected');

  // Act
  fireEvent.click(unselected);

  // Assert
  expect(onChange).toHaveBeenCalledWith('updates');
});
