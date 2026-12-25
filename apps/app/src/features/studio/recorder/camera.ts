export type Facing = "user" | "environment";
export type CameraProblem = "denied" | "missing" | "busy" | "failed";

/** The first of these the browser can write is used: H.264 and AAC in an MP4 play everywhere without converting. */
const RECORDING_TYPES = [
  "video/mp4;codecs=avc1.640028,mp4a.40.2",
  "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
  "video/mp4;codecs=avc1.640028,opus",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/mp4",
  "video/webm",
];

export const recordingType = (): string | undefined =>
  RECORDING_TYPES.find((type) => MediaRecorder.isTypeSupported(type));

/** Whether this browser can record at all; a page that is not served securely has no camera either. */
export const canRecord = (): boolean =>
  typeof MediaRecorder !== "undefined" &&
  typeof navigator.mediaDevices?.getUserMedia === "function" &&
  recordingType() !== undefined;

interface Wanted {
  facing: Facing;
  /** A camera chosen by name instead of by where it faces. */
  cameraId?: string | null;
  micId?: string | null;
}

/**
 * The camera and the microphone. The picture is asked for lying down, as the sensor is: held upright, a phone turns it
 * by itself, and iOS gives an unturned picture when an upright one is asked for.
 */
export const openStream = ({
  facing,
  cameraId,
  micId,
}: Wanted): Promise<MediaStream> =>
  navigator.mediaDevices.getUserMedia({
    video: {
      ...(cameraId
        ? { deviceId: { exact: cameraId } }
        : { facingMode: { ideal: facing } }),
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: { ideal: 30, max: 30 },
    },
    // Nothing is played while recording, so there is no echo to take out, and taking it out dulls the voice.
    audio: {
      ...(micId ? { deviceId: { ideal: micId } } : {}),
      echoCancellation: false,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

export const closeCamera = (stream: MediaStream | null): void =>
  stream?.getTracks().forEach((track) => track.stop());

const PROBLEMS: Record<string, CameraProblem> = {
  NotAllowedError: "denied",
  SecurityError: "denied",
  NotFoundError: "missing",
  OverconstrainedError: "missing",
  NotReadableError: "busy",
  AbortError: "busy",
};

export const cameraProblem = (error: unknown): CameraProblem =>
  (error instanceof Error && PROBLEMS[error.name]) || "failed";

/** iOS plays and records through one session: without this the recording may be quiet or cut off by other sound. */
export function holdRecordingSound(): () => void {
  const session = (navigator as { audioSession?: { type: string } })
    .audioSession;
  if (!session) return () => {};
  const before = session.type;
  session.type = "play-and-record";
  return () => {
    session.type = before;
  };
}
