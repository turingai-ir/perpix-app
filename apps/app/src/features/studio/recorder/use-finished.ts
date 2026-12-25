import { useEffect, useState } from "react";

import { captureError } from "@/shared/lib/observability";
import { finishRecording, type Finished } from "./finish-recording";
import { inspectRecording, type RecordingFacts } from "./inspect-recording";
import type { Part } from "./take-model";

export interface FinishedVideo extends Finished {
  facts: RecordingFacts | null;
  /** What the browser recorded, before anything was done to it. */
  source: RecordingFacts | null;
}

type State =
  | { status: "working" }
  | { status: "failed" }
  | { status: "done"; video: FinishedVideo };

/** The parts made into one video, made again when the mirroring changes. The parts stay, whatever happens. */
export function useFinished(parts: readonly Part[], mirrored: boolean) {
  const [state, setState] = useState<State>({ status: "working" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let gone = false;
    setState({ status: "working" });
    const make = async () => {
      const blobs = parts.map((part) => part.blob);
      const made = await finishRecording(blobs, { mirrored });
      const [facts, source] = await Promise.all([
        inspectRecording(made.file),
        inspectRecording(blobs[0]),
      ]);
      if (!gone) {
        setState({ status: "done", video: { ...made, facts, source } });
      }
    };
    make().catch((error: unknown) => {
      captureError(error);
      if (!gone) setState({ status: "failed" });
    });
    return () => {
      gone = true;
    };
  }, [parts, mirrored, attempt]);

  return { state, retry: () => setAttempt((count) => count + 1) };
}
