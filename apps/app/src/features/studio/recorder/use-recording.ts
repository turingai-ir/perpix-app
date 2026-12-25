import { useEffect, useRef, useState } from "react";

import { captureError } from "@/shared/lib/observability";
import { startRecording, type Recording } from "./start-recording";
import type { Countdown } from "./prompter-settings";
import type { OpenPart } from "./use-take";

export type RecordingPhase = "ready" | "countdown" | "recording";

interface RecordingOptions {
  stream: MediaStream | null;
  countdown: Countdown;
  /** Seconds that may still be recorded. */
  remaining: number;
  /** A part is about to be recorded. */
  onBegin: () => OpenPart;
  /** Where the script is, when a part ends. */
  scrollPosition: () => number;
  /** The longest a video may be was reached. */
  onFull: () => void;
  onFail: () => void;
}

/** Records one part after the countdown, and hands it on however it ended. */
export function useRecording(options: RecordingOptions) {
  const [phase, setPhase] = useState<RecordingPhase>("ready");
  const [count, setCount] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const countdown = useRef<ReturnType<typeof setInterval>>(undefined);
  const recording = useRef<Recording | null>(null);
  // The countdown ends seconds after the tap: it must use what there is then.
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  useEffect(
    () => () => {
      clearInterval(countdown.current);
      recording.current?.discard();
    },
    [],
  );

  const fail = (error: unknown) => {
    captureError(error);
    setPhase("ready");
    latest.current.onFail();
  };

  const record = () => {
    const { stream, remaining, onBegin } = latest.current;
    if (!stream) return setPhase("ready");
    try {
      let part: OpenPart | null = null;
      recording.current = startRecording(stream, {
        limit: remaining,
        onTime: setElapsed,
        // The first piece comes a second on, when the part is long open.
        onChunk: (chunk) => part?.chunk(chunk),
        onEnd: (blob, duration, full) => {
          recording.current = null;
          setPhase("ready");
          setElapsed(0);
          if (blob.size === 0 || !part) {
            return fail(new Error("Nothing was recorded"));
          }
          part.end(blob, duration, latest.current.scrollPosition());
          if (full) latest.current.onFull();
        },
      });
      part = onBegin();
      setElapsed(0);
      setPhase("recording");
    } catch (error) {
      fail(error);
    }
  };

  const start = () => {
    if (!latest.current.stream || phase !== "ready") return;
    let left: number = latest.current.countdown;
    if (left === 0) return record();
    setCount(left);
    setPhase("countdown");
    countdown.current = setInterval(() => {
      left -= 1;
      if (left > 0) return setCount(left);
      clearInterval(countdown.current);
      record();
    }, 1000);
  };

  /** Ends the part being recorded, or takes the countdown back. */
  const stop = () => {
    clearInterval(countdown.current);
    if (phase === "countdown") setPhase("ready");
    recording.current?.stop();
  };

  return { phase, count, elapsed, start, stop };
}
