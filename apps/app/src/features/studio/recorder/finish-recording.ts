import {
  Conversion,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  type StreamTargetChunk,
} from "mediabunny";

import { captureError } from "@/shared/lib/observability";
import { openVideo } from "../services/media-input";

/** What an MP4 can hold as it is; anything else stays in the file the browser made. */
const FITS_MP4 = ["avc", "hevc", "vp9", "av1"];

/**
 * Puts what is written into blobs, so a long recording is never whole in memory. Only the beginning of the file is
 * written to again (its length), so that part alone is held until the end.
 */
export class BlobSink {
  private head: Uint8Array<ArrayBuffer> | null = null;
  private readonly rest: Blob[] = [];
  private size = 0;

  readonly writable = new WritableStream<StreamTargetChunk>({
    write: ({ data, position }) => this.put(data, position),
  });

  put(data: Uint8Array<ArrayBuffer>, position: number): void {
    if (position === this.size) {
      if (this.head) this.rest.push(new Blob([data]));
      else this.head = data.slice();
      this.size += data.byteLength;
      return;
    }
    if (!this.head || position + data.byteLength > this.head.byteLength) {
      throw new Error("The recording was written out of order");
    }
    this.head.set(data, position);
  }

  toBlob(type: string): Blob {
    return new Blob(this.head ? [this.head, ...this.rest] : [], { type });
  }
}

/** The same picture and sound in a plain MP4 that knows its length; null when it cannot be had without converting. */
async function repack(recording: Blob): Promise<Blob | null> {
  const input = openVideo(recording);
  try {
    const video = await input.getPrimaryVideoTrack();
    const codec = await video?.getCodec();
    if (!codec || !FITS_MP4.includes(codec)) return null;
    const sink = new BlobSink();
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: false }),
      target: new StreamTarget(sink.writable, { chunked: true }),
    });
    const conversion = await Conversion.init({ input, output });
    if (!conversion.isValid || conversion.discardedTracks.length > 0) {
      return null;
    }
    await conversion.execute();
    return sink.toBlob("video/mp4");
  } finally {
    input.dispose();
  }
}

const pad = (value: number) => String(value).padStart(2, "0");

/** A name that says when it was recorded, the way a phone's camera names its videos. */
export const recordingName = (at: Date, type: string): string => {
  const day = `${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(at.getDate())}`;
  const time = `${pad(at.getHours())}${pad(at.getMinutes())}${pad(at.getSeconds())}`;
  return `VID_${day}_${time}.${type.includes("webm") ? "webm" : "mp4"}`;
};

/**
 * The recording as a file to edit. A browser writes it as it goes, so it does not say how long it is and is slow to
 * move about in; that is put right where it can be. The recording is never lost to that: it is used as it is instead.
 */
export async function finishRecording(recording: Blob): Promise<File> {
  const repacked = await repack(recording).catch((error: unknown) => {
    captureError(error);
    return null;
  });
  const blob = repacked && repacked.size > 0 ? repacked : recording;
  const now = new Date();
  const type = blob.type.split(";")[0] || "video/mp4";
  return new File([blob], recordingName(now, type), {
    type,
    lastModified: now.getTime(),
  });
}
