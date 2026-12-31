import { useEffect, useEffectEvent, useRef } from "react";

import { appEventBus } from "@/shared/lib/event-bus";

type UseScrollToLatestMessageParams = {
  isGenerating: boolean;
  isTaskLoading: boolean;
  lastMessageUuid: string | undefined;
  messageCount: number;
};

const USER_INPUTS = ["pointerdown", "wheel", "keydown"] as const;

/** Files and prices arrive after the message and push it up; stay at the end until the user does something. */
function followEnd(): () => void {
  const studio = document.querySelector("[data-generation-studio]");
  if (!studio) return () => {};
  const observer = new ResizeObserver(() =>
    appEventBus.emit("SCROLL_APP_LAYOUT_UNTIL_END", undefined),
  );
  const stop = () => {
    observer.disconnect();
    for (const name of USER_INPUTS) window.removeEventListener(name, stop);
  };
  observer.observe(studio);
  for (const name of USER_INPUTS) {
    window.addEventListener(name, stop, { passive: true });
  }
  return stop;
}

export const useScrollToLatestMessage = ({
  isGenerating,
  isTaskLoading,
  lastMessageUuid,
  messageCount,
}: UseScrollToLatestMessageParams) => {
  const hasOpened = useRef(false);
  const wasGenerating = useRef(false);
  const scrollToLatestMessage = useEffectEvent(() => {
    // A conversation opens at its newest result, and a finished one brings its next steps into view.
    // A link to one message goes to that message instead.
    const isOpening = !hasOpened.current && !window.location.hash;
    const force = isGenerating || wasGenerating.current || isOpening;
    hasOpened.current = true;
    wasGenerating.current = isGenerating;
    appEventBus.emit("SCROLL_APP_LAYOUT_UNTIL_END", { force });
    return force;
  });

  useEffect(() => {
    if (isTaskLoading || (!isGenerating && !lastMessageUuid)) {
      return;
    }

    let stopFollowing: (() => void) | undefined;
    const frameId = requestAnimationFrame(() => {
      if (scrollToLatestMessage()) stopFollowing = followEnd();
    });

    return () => {
      cancelAnimationFrame(frameId);
      stopFollowing?.();
    };
  }, [isGenerating, isTaskLoading, lastMessageUuid, messageCount]);
};
