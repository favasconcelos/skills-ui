import { QueryClient } from '@tanstack/react-query';

import { STALE } from '#src/lib/query-keys.ts';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, staleTime: STALE.default },
  },
});
