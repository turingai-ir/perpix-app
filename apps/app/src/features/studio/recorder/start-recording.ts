import { guardExport } from "../services/export-guard";
import { recordingType } from "./camera";

/** Sharp for a face at 1080p, and ten minutes of it still fit on a phone. */
const VIDEO_BITRATE = 6_000_000;
const AUDIO_BITRATE = 128_000;
/** What is recorded is handed over this often, to be kept on the device as it comes. */
const SLICE_MS = 1000;
const CLOCK_MS = 200;
/**
 * A phone hands nothing over between two whole frames, and by itself it makes one only every few seconds: with one a
 * second, what is lost when the app is killed is a second, and moving about in the video is quick.
 */
const KEY_FRAME_MS = 1000;

/** In the standard, but not yet in TypeScript's own types; a browser without it leaves it be. */
interface RecorderOptions extends MediaRecorderOptions {
  videoKeyFrameIntervalDuration: number;
}

interface RecordingEvents {
  /** The most this part may run, in seconds. */
  limit: number;
  /** Seconds of this part so far. */
  onTime: (elapsed: number) => void;
  onChunk: (chunk: Blob) => void;
  /** It ended, by `stop` or by itself; what was recorded until then is here. */
  onEnd: (recording: Blob, duration: number, full: boolean) => void;
}

export interface Recording {
  stop: () => void;
  /** Ends it without a word, for when the screen goes; what was handed to `onChunk` stays where it was put. */
  discard: () => void;
}

/**
 * Records a stream. It ends by itself at its limit, when the page is hidden (a phone stops its camera then) and when
 * the camera or microphone is taken away, and keeps what it has each time.
 */
export function startRecording(
  stream: MediaStream,
  { limit, onTime, onChunk, onEnd }: RecordingEvents,
): Recording {
  const options: RecorderOptions = {
    mimeType: recordingType(),
    videoBitsPerSecond: VIDEO_BITRATE,
    audioBitsPerSecond: AUDIO_BITRATE,
    videoKeyFrameIntervalDuration: KEY_FRAME_MS,
  };
  const recorder = new MediaRecorder(stream, options);
  const parts: Blob[] = [];
  const tracks = stream.getTracks();
  let discarded = false;
  let full = false;
  let stoppedAt = 0;

  const stop = () => {
    if (recorder.state === "inactive") return;
    stoppedAt = performance.now();
    recorder.stop();
  };
  const onHidden = () => {
    if (document.visibilityState === "hidden") stop();
  };
  recorder.ondataavailable = ({ data }) => {
    if (data.size === 0) return;
    parts.push(data);
    if (!discarded) onChunk(data);
  };
  recorder.onerror = stop;
  recorder.start(SLICE_MS);

  const from = performance.now();
  const clock = setInterval(() => {
    const elapsed = (performance.now() - from) / 1000;
    onTime(elapsed);
    if (elapsed < limit) return;
    full = true;
    stop();
  }, CLOCK_MS);
  const release = guardExport("studio-v2-recording");
  document.addEventListener("visibilitychange", onHidden);
  tracks.forEach((track) => track.addEventListener("ended", stop));

  recorder.onstop = () => {
    clearInterval(clock);
    release();
    document.removeEventListener("visibilitychange", onHidden);
    tracks.forEach((track) => track.removeEventListener("ended", stop));
    if (discarded) return;
    const duration = ((stoppedAt || performance.now()) - from) / 1000;
    onEnd(new Blob(parts, { type: recorder.mimeType }), duration, full);
  };
  return {
    stop,
    discard: () => {
      discarded = true;
      stop();
    },
  };
}
