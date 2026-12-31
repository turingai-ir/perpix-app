import { useEffect, useState, type FC } from "react";
import { useLocation, useNavigation } from "react-router";

import LoadingSection, { type LoadingSectionVariant } from "./loading-section";

const SHOW_AFTER_MS = 400;

export function routeLoadingVariant(pathname: string): LoadingSectionVariant {
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/studio") || pathname.startsWith("/generation")) {
    return "studio";
  }
  if (pathname.startsWith("/profile")) return "profile";
  return "page";
}

/**
 * Tracks whether a React Router navigation to a different path is currently pending past a brief
 * threshold so cached transitions never flicker while dynamic chunk loads always show a preview.
 */
export function usePendingRoutePath(): string | null {
  const navigation = useNavigation();
  const { pathname } = useLocation();
  const pendingPath =
    navigation.state === "loading" &&
    navigation.location &&
    navigation.location.pathname !== pathname
      ? navigation.location.pathname
      : null;

  const [visiblePath, setVisiblePath] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingPath) {
      setVisiblePath(null);
      return;
    }
    const id = window.setTimeout(
      () => setVisiblePath(pendingPath),
      SHOW_AFTER_MS,
    );
    return () => window.clearTimeout(id);
  }, [pendingPath]);

  return visiblePath;
}

export const RouteLoadingSkeleton: FC<{ pathname: string }> = ({
  pathname,
}) => <LoadingSection variant={routeLoadingVariant(pathname)} />;
