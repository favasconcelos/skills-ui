import { QueryClient } from '@tanstack/react-query';

/** Creates an isolated query client with retry and background refetching off. */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false },
    },
  });
}
