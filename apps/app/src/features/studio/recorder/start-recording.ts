import { MAX_DURATION } from "../model/timeline";
import { guardExport } from "../services/export-guard";
import { recordingType } from "./camera";

/** Sharp for a face at 1080p, and ten minutes of it still fit on a phone. */
const VIDEO_BITRATE = 6_000_000;
const AUDIO_BITRATE = 128_000;
/** What is recorded is handed over this often, so the browser never holds it all by itself. */
const SLICE_MS = 1000;
const CLOCK_MS = 200;

interface RecordingEvents {
  /** Seconds recorded so far. */
  onTime: (elapsed: number) => void;
  /** It ended, by `stop` or by itself; what was recorded until then is here. */
  onEnd: (recording: Blob) => void;
}

export interface Recording {
  stop: () => void;
  /** Ends it and keeps nothing, for when the user leaves altogether. */
  discard: () => void;
}

/**
 * Records a stream. It ends by itself at the longest length a design may have, when the page is hidden (a phone stops
 * its camera then) and when the camera or microphone is taken away, and keeps what it has each time.
 */
export function startRecording(
  stream: MediaStream,
  { onTime, onEnd }: RecordingEvents,
): Recording {
  const recorder = new MediaRecorder(stream, {
    mimeType: recordingType(),
    videoBitsPerSecond: VIDEO_BITRATE,
    audioBitsPerSecond: AUDIO_BITRATE,
  });
  const parts: Blob[] = [];
  const tracks = stream.getTracks();
  let discarded = false;

  const stop = () => {
    if (recorder.state !== "inactive") recorder.stop();
  };
  const onHidden = () => {
    if (document.visibilityState === "hidden") stop();
  };
  recorder.ondataavailable = ({ data }) => {
    if (data.size > 0) parts.push(data);
  };
  recorder.onerror = stop;
  recorder.start(SLICE_MS);

  const from = performance.now();
  const clock = setInterval(() => {
    const elapsed = (performance.now() - from) / 1000;
    onTime(elapsed);
    if (elapsed >= MAX_DURATION) stop();
  }, CLOCK_MS);
  const release = guardExport("studio-v2-recording");
  document.addEventListener("visibilitychange", onHidden);
  tracks.forEach((track) => track.addEventListener("ended", stop));

  recorder.onstop = () => {
    clearInterval(clock);
    release();
    document.removeEventListener("visibilitychange", onHidden);
    tracks.forEach((track) => track.removeEventListener("ended", stop));
    if (!discarded) onEnd(new Blob(parts, { type: recorder.mimeType }));
  };
  return {
    stop,
    discard: () => {
      discarded = true;
      stop();
    },
  };
}
