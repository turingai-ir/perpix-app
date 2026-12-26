import type { FC, ReactNode } from "react";
import { NavLink } from "react-router";

import { actionTileClassName } from "@perpix/ui/components/action-tile";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { preloadRoute } from "@/app/router/route-preload";

const TILE_CLASS = cn(
  actionTileClassName,
  "min-h-20 w-full no-underline aria-[current=page]:selected-state [&_svg]:size-6",
);

interface TileProps {
  href: string;
  icon: ReactNode;
  children: ReactNode;
}

const TileBody: FC<Omit<TileProps, "href">> = ({ icon, children }) => (
  <>
    {icon}
    <span className="max-w-full truncate">{children}</span>
  </>
);

/** A place in the app, as a tile of the phone menu. */
export const PlaceTile: FC<TileProps> = ({ href, ...body }) => (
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
export const ExternalTile: FC<TileProps> = ({ href, ...body }) => (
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
