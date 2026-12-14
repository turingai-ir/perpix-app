import type { FC } from "react";

import LoadingSection from "./loading-section";

/** Glass modal placeholder shown while a lazy-loaded dialog/sheet chunk is downloading. */
export const LazyModalFallback: FC = () => (
  <div
    role="status"
    aria-busy="true"
    className="fixed inset-0 z-50 flex items-center justify-center glass-scrim p-4 motion-fade"
  >
    <div className="w-full max-w-md rounded-panel glass p-5 shadow-popover">
      <LoadingSection variant="dialog" />
    </div>
  </div>
);
