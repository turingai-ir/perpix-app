import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useAppReady } from "./use-app-ready";

export type ReadySource = Parameters<typeof useAppReady>[0];

interface UseBootSplashOptions {
  router: ReadySource;
  onVisibilityChange: (visible: boolean) => void;
}

export function useBootSplash({
  router,
  onVisibilityChange,
}: UseBootSplashOptions) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const bypass = skip || timedOut;
  const ready = useAppReady(router, 0, true);
  const leaving = ready || bypass;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  // Route initialization must not leave a native modal blocking the app forever.
  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), 10_000);
    return () => window.clearTimeout(timer);
  }, []);

  // Assets and transition events must never hold the application behind the splash.
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => {
      dialog.current?.close();
      onVisibilityChange(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [leaving, onVisibilityChange]);

  const handleSkip = () => {
    setSkip(true);
  };

  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    setSkip(true);
  };

  return {
    t,
    dialog,
    leaving,
    bypass,
    reduceMotion,
    handleSkip,
    handleCancel,
  };
}
