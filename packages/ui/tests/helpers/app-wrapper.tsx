import { QueryClientProvider } from '@tanstack/react-query';

import { ActiveJobContext } from '#src/contexts/active-job-context.ts';
import { createTestQueryClient } from '#tests/helpers/create-test-query-client.ts';

import type { QueryClient } from '@tanstack/react-query';
import type { ReactElement, ReactNode } from 'react';
import type { ActiveJobContextValue } from '#src/contexts/active-job-context.ts';

export interface AppWrapper {
  wrapper: (props: { children: ReactNode }) => ReactElement;
  queryClient: QueryClient;
}

/**
 * Wraps rendered UI with the query client and activity context the pages expect.
 * @param openJob - Spy or handler for jobs opened by mutations.
 */
export function createAppWrapper(openJob: ActiveJobContextValue['openJob'] = () => {}): AppWrapper {
  const queryClient = createTestQueryClient();

  function wrapper({ children }: { children: ReactNode }): ReactElement {
    return (
      <QueryClientProvider client={queryClient}>
        <ActiveJobContext.Provider value={{ activeJobId: null, openJob }}>
          {children}
        </ActiveJobContext.Provider>
      </QueryClientProvider>
    );
  }

  return { wrapper, queryClient };
}
