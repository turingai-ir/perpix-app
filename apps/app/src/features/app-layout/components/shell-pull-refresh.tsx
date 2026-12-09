import { useEffect, type FC } from "react";
import { useLocation } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import { PULL_THRESHOLD, pullState } from "@/shared/fx/pull-state";
import { pullOrbScene } from "@/shared/fx/scenes/pull-orb";
import { useFxScene } from "@/shared/fx/use-fx-scene";
import { queryClient } from "@/shared/lib/react-query";

const isPullable = (pathname: string) =>
  pathname === APP_ROUTES_KEY.app.path ||
  pathname === APP_ROUTES_KEY.gallery.path ||
  pathname.startsWith(APP_ROUTES_KEY.profile.root.path);

/**
 * Pull the page down from the top to refetch what is on screen. The orb is a Pixi scene; without
 * Pixi (lite tier, reduced motion) the gesture still refreshes, only the orb is missing.
 */
export const ShellPullRefresh: FC = () => {
  const { pathname } = useLocation();
  const enabled = isPullable(pathname);
  useFxScene(pullOrbScene, enabled);

  useEffect(() => {
    if (!enabled) return;
    const viewport = document.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );
    if (!viewport) return;
    let startY = 0;
    let tracking = false;

    const onStart = (event: TouchEvent) => {
      tracking = viewport.scrollTop <= 0 && !pullState.refreshing;
      startY = event.touches[0]?.clientY ?? 0;
    };
    const onMove = (event: TouchEvent) => {
      if (!tracking) return;
      const dy = (event.touches[0]?.clientY ?? 0) - startY;
      if (dy <= 0 || viewport.scrollTop > 0) {
        pullState.distance = 0;
        return;
      }
      pullState.distance = dy * 0.5;
    };
    const onEnd = () => {
      if (!tracking) return;
      tracking = false;
      if (pullState.distance < PULL_THRESHOLD) {
        pullState.distance = 0;
        return;
      }
      pullState.refreshing = true;
      pullState.distance = 0;
      void queryClient.refetchQueries({ type: "active" }).finally(() => {
        pullState.refreshing = false;
      });
    };

    viewport.addEventListener("touchstart", onStart, { passive: true });
    viewport.addEventListener("touchmove", onMove, { passive: true });
    viewport.addEventListener("touchend", onEnd, { passive: true });
    viewport.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      viewport.removeEventListener("touchstart", onStart);
      viewport.removeEventListener("touchmove", onMove);
      viewport.removeEventListener("touchend", onEnd);
      viewport.removeEventListener("touchcancel", onEnd);
      pullState.distance = 0;
    };
  }, [enabled]);

  return null;
};
