import { useSupportStatus } from "@/features/support";

import { supportLink } from "../model/support-link";

/** The way to support, and how many replies wait there. */
export function useSupportEntry() {
  const { data } = useSupportStatus();

  return {
    ...supportLink(data?.enabled ?? false),
    unread: data?.count ?? 0,
  };
}
