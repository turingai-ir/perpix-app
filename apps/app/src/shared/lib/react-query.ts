import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 300_000,
      refetchOnWindowFocus: false,
      // Tabs stay snappy: data younger than 30s is reused instead of refetched on every return.
      staleTime: 30_000,
      refetchOnMount: true,
      refetchOnReconnect: true,
      retry: 1,
      // Offline: pause instead of failing; OfflineBanner explains and queries resume on reconnect.
      networkMode: "online",
    },
    mutations: { networkMode: "online", retry: false },
  },
});
