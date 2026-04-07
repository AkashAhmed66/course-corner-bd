import { QueryClient } from '@tanstack/react-query';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

export const QUERY_CACHE_KEY = 'nbm-academy-react-query-cache';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      gcTime: 24 * 60 * 60 * 1000,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchInterval: false,
      refetchIntervalInBackground: false,
      retry: 1,
    },
  },
});

const canUseStorage = typeof window !== 'undefined' && !!window.localStorage;

export const queryPersister = createSyncStoragePersister({
  storage: canUseStorage ? window.localStorage : undefined,
  key: QUERY_CACHE_KEY,
  throttleTime: 1000,
});

export const clearAppQueryCache = () => {
  queryClient.clear();

  if (canUseStorage) {
    window.localStorage.removeItem(QUERY_CACHE_KEY);
  }
};
