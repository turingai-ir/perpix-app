import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { fetchMessages, fetchUnread } from "../services/support-api";

export const SUPPORT_KEY = ["support"] as const;
export const UNREAD_KEY = ["support", "unread"] as const;
const MESSAGES_KEY = ["support", "messages"] as const;

/** Whether support is on, and how many replies are waiting. */
export const useSupportStatus = () =>
  useQuery({
    queryKey: UNREAD_KEY,
    queryFn: fetchUnread,
    refetchOnWindowFocus: true,
  });

export const useSupportMessages = () =>
  useInfiniteQuery({
    queryKey: MESSAGES_KEY,
    queryFn: ({ pageParam }) => fetchMessages(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) =>
      page.has_next ? page.items?.at(-1)?.uuid : undefined,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
