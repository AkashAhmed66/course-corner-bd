import { QueryClient } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,
      gcTime: 24 * 60 * 60 * 1000,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: 1,
    },
  },
});

const canUseStorage = typeof window !== 'undefined' && !!window.localStorage;

export const queryPersister = createSyncStoragePersister({
  storage: canUseStorage ? window.localStorage : undefined,
  key: 'nbm-academy-react-query-cache',
  throttleTime: 1000,
});
