import type { FC } from "react";

import { Skeleton } from "@perpix/ui/components/skeleton";

/**
 * Shape-first placeholder for a section that is still loading. Native apps never show a spinner
 * for content; the real section replaces these lines without shifting the layout.
 */
const LoadingSection: FC = () => (
  <div
    role="status"
    aria-busy="true"
    data-loading-section
    className="flex w-full flex-col gap-3 py-2"
  >
    <Skeleton className="h-5 w-2/5 rounded-full" />
    <Skeleton className="h-16 w-full rounded-card" />
    <Skeleton className="h-4 w-3/5 rounded-full" />
  </div>
);

export default LoadingSection;
