import { useEffect, useLayoutEffect, useRef, type FC } from "react";
import { useLocation, useNavigationType } from "react-router";

const VIEWPORT = '[data-slot="scroll-area-viewport"]';
const positions = new Map<string, number>();

/**
 * The shell scrolls its own viewport, so the router's window-based scroll restoration does not
 * apply. Back/forward returns to where you were; a new page starts at the top. Search-param or
 * hash changes on the same path keep the scroll untouched.
 */
export const ShellScrollRestoration: FC = () => {
  const { pathname, key } = useLocation();
  const navigationType = useNavigationType();
  const lastPath = useRef<string | null>(null);

  useLayoutEffect(() => {
    const viewport = document.querySelector<HTMLElement>(VIEWPORT);
    if (!viewport) return;
    const samePath = lastPath.current === pathname;
    lastPath.current = pathname;
    if (samePath) return;
    const top = navigationType === "POP" ? (positions.get(key) ?? 0) : 0;
    viewport.scrollTop = top;
    const frame = requestAnimationFrame(() => {
      viewport.scrollTop = top;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, key, navigationType]);

  useEffect(() => {
    const viewport = document.querySelector<HTMLElement>(VIEWPORT);
    if (!viewport) return;
    const onScroll = () => positions.set(key, viewport.scrollTop);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    return () => viewport.removeEventListener("scroll", onScroll);
  }, [key]);

  return null;
};
