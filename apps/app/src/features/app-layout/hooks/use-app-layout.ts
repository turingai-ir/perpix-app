import { useEffect, useEffectEvent, useRef } from "react";
import { useSetAtom } from "jotai";

import { appEventBus } from "@/shared/lib/event-bus";
import { globalAtom } from "@/shared/state";
import { THEMES, type Theme } from "@/shared/utils/consts-only";
import { readWebAppSettings, useUser } from "@/features/user";

const isTheme = (value: unknown): value is Theme =>
  value === THEMES.SYSTEM || value === THEMES.LIGHT || value === THEMES.DARK;

export function useAppLayout() {
  const setGlobal = useSetAtom(globalAtom);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const userState = useUser();

  const savedTheme = readWebAppSettings(userState.data?.user_setting).theme;
  useEffect(() => {
    if (!isTheme(savedTheme)) return;
    setGlobal((current) =>
      current.theme === savedTheme
        ? current
        : { ...current, theme: savedTheme },
    );
  }, [savedTheme, setGlobal]);

  const scrollAppLayoutUntilEnd = useEffectEvent(() => {
    const el = scrollAreaRef.current;
    if (!el) return;

    const areaElement = el.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );
    if (!areaElement) return;

    const distanceFromEnd =
      areaElement.scrollHeight -
      areaElement.scrollTop -
      areaElement.clientHeight;
    if (distanceFromEnd > 160) return;

    areaElement.scrollTo({
      top: areaElement.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  });

  useEffect(() => {
    const unsubscribe = appEventBus.on(
      "SCROLL_APP_LAYOUT_UNTIL_END",
      (options) => {
        if (options?.force) {
          const viewport = scrollAreaRef.current?.querySelector<HTMLElement>(
            '[data-slot="scroll-area-viewport"]',
          );
          viewport?.scrollTo({
            top: viewport.scrollHeight,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth",
          });
          return;
        }
        scrollAppLayoutUntilEnd();
      },
    );

    return () => {
      unsubscribe();
    };
  }, []);

  return { scrollAreaRef, userState };
}
