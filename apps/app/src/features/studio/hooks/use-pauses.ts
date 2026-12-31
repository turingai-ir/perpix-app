import { useEffect, useMemo, useState } from "react";

import { captureError } from "@/shared/lib/observability";
import { PAUSE_LEVELS, planPauses, type PauseLevel } from "../model/pauses";
import type { Span } from "../model/skips";
import type { Envelope } from "../model/word-cuts";
import type { VideoObject } from "../objects/video/video-model";
import { findSpeech } from "../services/find-speech";
import { resolveMedia } from "../services/video-media";

type Heard =
  | { state: "finding"; percent: number }
  | { state: "failed" }
  | { state: "found"; speech: Span[]; envelope: Envelope };

/**
 * The pauses of a video while `open`: its sound is listened to once on this device, and every level's result follows
 * from that at once. Closing stops the listening.
 */
export function usePauses(designId: string, video: VideoObject, open: boolean) {
  const [heard, setHeard] = useState<Heard>({ state: "finding", percent: 0 });
  const [attempt, setAttempt] = useState(0);
  const [picked, setPicked] = useState<PauseLevel | null>(null);
  const { mediaId } = video;

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    const listen = async () => {
      setHeard({ state: "finding", percent: 0 });
      try {
        const file = await resolveMedia(designId, video);
        const found =
          file &&
          (await findSpeech(
            designId,
            mediaId,
            file,
            (percent) => {
              if (!signal.aborted) setHeard({ state: "finding", percent });
            },
            signal,
          ));
        if (signal.aborted) return;
        setHeard(
          found
            ? {
                state: "found",
                speech: found.speech,
                envelope: found.envelope,
              }
            : { state: "failed" },
        );
      } catch (error) {
        if (signal.aborted) return;
        captureError(error);
        setHeard({ state: "failed" });
      }
    };
    void listen();
    return () => controller.abort();
    // The sound belongs to the file: cutting or moving the video does not change what is heard in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, designId, mediaId, attempt]);

  const speech = heard.state === "found" ? heard.speech : null;
  const envelope = heard.state === "found" ? heard.envelope : null;
  const plans = useMemo(
    () =>
      speech
        ? PAUSE_LEVELS.map((level) => planPauses(video, speech, level))
        : [],
    [speech, video],
  );
  const applied = plans.find((plan) => plan.applied);
  const level = picked ?? applied?.level ?? "normal";

  return {
    heard,
    speech,
    envelope,
    level,
    setLevel: setPicked,
    /** What the chosen level does; undefined until the sound has been heard. */
    plan: plans.find((plan) => plan.level === level),
    retry: () => setAttempt((count) => count + 1),
  };
}
