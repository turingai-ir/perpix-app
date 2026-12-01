import type { ReactNode } from "react";

import { Backdrop } from "@perpix/ui/components/backdrop";
import { Typography } from "@perpix/ui/components/typography";

interface StudioV2ScreenProps {
  title: ReactNode;
  /** Sits beside the title in the floating bar. */
  action?: ReactNode;
  /** A floating bar under the content, within thumb reach on a phone. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * A studio v2 page: floating glass bars over a colourful backdrop, and solid content that scrolls
 * under them edge to edge.
 */
export function StudioV2Screen({
  title,
  action,
  footer,
  children,
}: StudioV2ScreenProps) {
  return (
    <div className="relative isolate flex h-dvh flex-col">
      <Backdrop />
      <header className="absolute inset-x-0 top-0 z-10 px-inset pt-[calc(env(safe-area-inset-top)+0.75rem)] md:px-inset-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-block rounded-full glass py-2 ps-inset pe-2">
          <h1 className="min-w-0 flex-1">
            <Typography
              render={<span />}
              variant="headline"
              truncate
              className="block"
            >
              {title}
            </Typography>
          </h1>
          {action}
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-inset pt-[calc(env(safe-area-inset-top)+5.5rem)] pb-28 md:px-inset-lg md:pb-inset-lg">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
      {footer ? (
        <footer className="absolute inset-x-0 bottom-0 z-10 px-inset pb-[calc(env(safe-area-inset-bottom)+0.75rem)] md:hidden">
          <div className="rounded-full glass p-1">{footer}</div>
        </footer>
      ) : null}
    </div>
  );
}
