import { useEffect, useRef, useState } from "react";

import { captureError } from "@/shared/lib/observability";
import { finishRecording } from "./finish-recording";
import { startRecording, type Recording } from "./start-recording";

type RecordingPhase = "ready" | "countdown" | "recording" | "finishing";

const COUNT_FROM = 3;

/** Records the stream after a short countdown, and gives the file to `onDone` however the recording ended. */
export function useRecording(
  stream: MediaStream | null,
  onDone: (file: File) => void,
  onFail: () => void,
) {
  const [phase, setPhase] = useState<RecordingPhase>("ready");
  const [count, setCount] = useState(COUNT_FROM);
  const [elapsed, setElapsed] = useState(0);
  const countdown = useRef<ReturnType<typeof setInterval>>(undefined);
  const recording = useRef<Recording | null>(null);
  const left = useRef(false);

  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
      clearInterval(countdown.current);
      recording.current?.discard();
    };
  }, []);

  const fail = (error: unknown) => {
    captureError(error);
    if (left.current) return;
    setPhase("ready");
    onFail();
  };

  const finish = async (recorded: Blob) => {
    recording.current = null;
    setPhase("finishing");
    try {
      if (recorded.size === 0) throw new Error("Nothing was recorded");
      const file = await finishRecording(recorded);
      if (!left.current) onDone(file);
    } catch (error) {
      fail(error);
    }
  };

  const record = (source: MediaStream) => {
    try {
      recording.current = startRecording(source, {
        onTime: setElapsed,
        onEnd: (recorded) => void finish(recorded),
      });
      setPhase("recording");
    } catch (error) {
      fail(error);
    }
  };

  const start = () => {
    if (!stream || phase !== "ready") return;
    let remaining = COUNT_FROM;
    setElapsed(0);
    setCount(remaining);
    setPhase("countdown");
    countdown.current = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) return setCount(remaining);
      clearInterval(countdown.current);
      record(stream);
    }, 1000);
  };

  const stop = () => {
    clearInterval(countdown.current);
    if (phase === "countdown") setPhase("ready");
    recording.current?.stop();
  };

  return { phase, count, elapsed, start, stop };
}
