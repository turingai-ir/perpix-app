import { Conversion, Mp4OutputFormat, Output, StreamTarget } from "mediabunny";

import { captureError } from "@/shared/lib/observability";
import { openVideo } from "../services/media-input";
import { BlobSink } from "./blob-sink";
import { joinParts } from "./join-parts";
import { mirrorMethod, mirrorVideoOptions, type MirrorMethod } from "./mirror";

export { BlobSink };

/** What an MP4 can hold as it is; anything else stays in the file the browser made. */
const FITS_MP4 = ["avc", "hevc", "vp9", "av1"];

type VideoOptions = ReturnType<typeof mirrorVideoOptions>;

/** The same sound and picture in a plain MP4 that knows its length; null when that cannot be had. */
async function repack(
  recording: Blob,
  video?: VideoOptions,
): Promise<Blob | null> {
  const input = openVideo(recording);
  try {
    const track = await input.getPrimaryVideoTrack();
    const codec = await track?.getCodec();
    if (!codec || !FITS_MP4.includes(codec)) return null;
    const sink = new BlobSink();
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: false }),
      target: new StreamTarget(sink.writable, { chunked: true }),
    });
    const conversion = await Conversion.init({ input, output, video });
    if (!conversion.isValid || conversion.discardedTracks.length > 0) {
      return null;
    }
    await conversion.execute();
    const blob = sink.toBlob("video/mp4");
    return blob.size > 0 ? blob : null;
  } finally {
    input.dispose();
  }
}

const attempt = (recording: Blob, video?: VideoOptions) =>
  repack(recording, video).catch((error: unknown) => {
    captureError(error);
    return null;
  });

const pad = (value: number) => String(value).padStart(2, "0");

/** A name that says when it was recorded, the way a phone's camera names its videos. */
export const recordingName = (at: Date, type: string): string => {
  const day = `${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}`;
  const time = `${pad(at.getHours())}${pad(at.getMinutes())}${pad(at.getSeconds())}`;
  return `VID_${day}_${time}.${type.includes("webm") ? "webm" : "mp4"}`;
};

export interface Finished {
  file: File;
  /** Whether the mirroring that was asked for is in the file. */
  mirrored: boolean;
  method: MirrorMethod;
}

/**
 * The parts of a recording as one file to edit. A browser writes a recording as it goes, so it does not say how long
 * it is and is slow to move about in; that is put right where it can be. One part is never lost to that: it is used as
 * it is instead. Parts that cannot be joined throw, and stay with the caller.
 */
export async function finishRecording(
  parts: readonly Blob[],
  { mirrored = false, method = mirrorMethod() } = {},
): Promise<Finished> {
  const [first] = parts;
  if (!first) throw new Error("Nothing was recorded");
  const recording = parts.length === 1 ? first : await joinParts(parts);
  const flipped = mirrored
    ? await attempt(recording, mirrorVideoOptions(method))
    : null;
  const blob = flipped ?? (await attempt(recording)) ?? recording;
  const now = new Date();
  const type = blob.type.split(";")[0] || "video/mp4";
  const file = new File([blob], recordingName(now, type), {
    type,
    lastModified: now.getTime(),
  });
  return { file, mirrored: flipped !== null, method };
}
