import type { SubjectMask } from "@perpix/caption-renderer";

/** Raise when the segmenter or its refinement changes in a way that makes older saved masks wrong. */
export const MATTE_TRACK_VERSION = 1;
/** Masks made per second of video; the ones between are mixed from their two neighbours. */
export const MATTE_FPS = 10;

/** The people of a whole video as one mask per `1 / fps` seconds, all of the same size, one byte a pixel. */
export interface MatteTrack {
  fps: number;
  width: number;
  height: number;
  count: number;
  data: Uint8Array;
}

const HEADER = 16;

/** The track as one buffer: version, fps, width, height, count, then the masks one after the other. */
export function encodeTrack(track: MatteTrack): Uint8Array {
  const out = new Uint8Array(HEADER + track.data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, MATTE_TRACK_VERSION, true);
  view.setFloat32(4, track.fps, true);
  view.setUint16(8, track.width, true);
  view.setUint16(10, track.height, true);
  view.setUint32(12, track.count, true);
  out.set(track.data, HEADER);
  return out;
}

/** The track in `bytes`, or null when it is of another version or does not add up (the masks are made again). */
export function decodeTrack(bytes: Uint8Array): MatteTrack | null {
  if (bytes.length < HEADER) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0, true) !== MATTE_TRACK_VERSION) return null;
  const fps = view.getFloat32(4, true);
  const width = view.getUint16(8, true);
  const height = view.getUint16(10, true);
  const count = view.getUint32(12, true);
  const size = width * height;
  if (!(fps > 0) || size === 0 || count === 0) return null;
  if (bytes.length !== HEADER + size * count) return null;
  return { fps, width, height, count, data: bytes.subarray(HEADER) };
}

/** The mask for `time` seconds into the video, mixed from the two nearest ones so it moves smoothly. */
export function maskAt(track: MatteTrack, time: number): SubjectMask {
  const size = track.width * track.height;
  const position = Math.min(track.count - 1, Math.max(0, time * track.fps));
  const first = Math.floor(position);
  const second = Math.min(track.count - 1, first + 1);
  const mix = position - first;
  const out = new Uint8Array(size);
  const a = first * size;
  const b = second * size;
  if (mix === 0 || first === second) {
    out.set(track.data.subarray(a, a + size));
  } else {
    for (let i = 0; i < size; i++) {
      out[i] = Math.round(
        track.data[a + i] * (1 - mix) + track.data[b + i] * mix,
      );
    }
  }
  return { data: out, width: track.width, height: track.height };
}
