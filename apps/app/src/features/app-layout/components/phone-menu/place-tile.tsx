import type { ComponentProps, FC, ReactNode } from "react";
import { NavLink } from "react-router";

import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { preloadRoute } from "@/app/router/route-preload";

const TILE_CLASS = [
  "flex min-h-24 w-full min-w-0 pressable flex-col items-center justify-center gap-2 rounded-card bg-foreground/6 px-1 py-3 text-center text-footnote font-semibold text-foreground no-underline focus-ring",
  "active:bg-foreground/10 aria-[current=page]:bg-primary/14 aria-[current=page]:text-primary hover-capable:hover:bg-foreground/10",
  "forced-colors:border forced-colors:border-[LinkText]",
].join(" ");

const TileBody: FC<{ icon: ReactNode; tint: string; children: ReactNode }> = ({
  icon,
  tint,
  children,
}) => (
  <>
    <span
      aria-hidden
      className={cn(
        "grid size-10 flex-none place-items-center rounded-control text-on-accent inset-shadow-highlight [&_svg]:size-5",
        tint,
      )}
    >
      {icon}
    </span>
    <span className="max-w-full truncate">{children}</span>
  </>
);

type TileProps = ComponentProps<typeof TileBody>;

/** A place in the app, as a tile of the phone menu. */
export const PlaceTile: FC<TileProps & { href: string }> = ({
  href,
  ...body
}) => (
  <NavLink
    to={href}
    prefetch="intent"
    viewTransition
    className={TILE_CLASS}
    {...withIconAnimation({ onPointerDown: () => preloadRoute(href) })}
  >
    <TileBody {...body} />
  </NavLink>
);

/** The same tile for something outside the app. */
export const ExternalTile: FC<TileProps & { href: string | undefined }> = ({
  href,
  ...body
}) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className={TILE_CLASS}
    {...withIconAnimation({})}
  >
    <TileBody {...body} />
  </a>
);
