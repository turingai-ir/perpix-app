import type { FC } from "react";

import { Skeleton } from "@perpix/ui/components/skeleton";

/** The shape of a page that is still loading: its cards, not a spinner. */
export const LoadingSection: FC = () => (
  <div
    role="status"
    aria-busy="true"
    className="flex w-full flex-col gap-block"
  >
    <Skeleton className="h-24 rounded-card" />
    <Skeleton className="h-64 rounded-card" />
  </div>
);

export default LoadingSection;
