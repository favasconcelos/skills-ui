import { useContext } from 'react';

import { ActiveJobContext } from '#src/contexts/active-job-context.ts';

import type { ActiveJobContextValue } from '#src/contexts/active-job-context.ts';

export function useActiveJob(): ActiveJobContextValue {
  const value = useContext(ActiveJobContext);
  if (!value) throw new Error('useActiveJob must be used inside ActiveJobContext.');
  return value;
}
