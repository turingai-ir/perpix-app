import type { MatteTrack } from "../matte/matte-track";
import { COLUMNS } from "./matte-columns";
import { subjectSpan, type Span } from "./subject-gap";

/** The most frames looked at across one page. */
const MAX_SAMPLES = 24;
/** The subject must be found in this share of them. */
const PRESENT_MIN = 0.4;
/** An edge of the subject may wander this much of the video's width over a page; more and it is not steady. */
const SWAY_MAX = 0.5;
const ON = 128;

/** How much of each of `COLUMNS` columns of mask `index` is subject within the rows `top` to `bottom` (fractions). */
export function trackColumns(
  track: MatteTrack,
  index: number,
  top: number,
  bottom: number,
): Float32Array {
  const columns = new Float32Array(COLUMNS);
  const y0 = Math.floor(Math.min(1, Math.max(0, top)) * track.height);
  const y1 = Math.max(
    y0 + 1,
    Math.ceil(Math.min(1, Math.max(0, bottom)) * track.height),
  );
  const base = index * track.width * track.height;
  for (let y = y0; y < Math.min(y1, track.height); y++) {
    const row = base + y * track.width;
    for (let x = 0; x < track.width; x++) {
      if ((track.data[row + x] ?? 0) < ON) continue;
      const from = Math.floor((x * COLUMNS) / track.width);
      const to = Math.max(
        from,
        Math.ceil(((x + 1) * COLUMNS) / track.width) - 1,
      );
      for (let column = from; column <= to; column++) columns[column] = 1;
    }
  }
  return columns;
}

/**
 * Where the subject stands over the whole time from `from` to `to` (seconds into the video), in the rows `top` to
 * `bottom`: the strip that covers it at every moment. Null when it is not there for most of the time or sways too
 * much to be given a place, in which case the words stay where they are and in front of it.
 */
export function pageSubject(
  track: MatteTrack,
  from: number,
  to: number,
  top: number,
  bottom: number,
): Span | null {
  const first = Math.max(0, Math.floor(from * track.fps));
  const last = Math.min(track.count - 1, Math.ceil(to * track.fps));
  if (last < first) return null;
  const stride = Math.max(1, Math.ceil((last - first + 1) / MAX_SAMPLES));
  const spans: Span[] = [];
  let looked = 0;
  for (let i = first; i <= last; i += stride) {
    looked += 1;
    const span = subjectSpan(trackColumns(track, i, top, bottom));
    if (span) spans.push(span);
  }
  if (looked === 0 || spans.length / looked < PRESENT_MIN) return null;
  const lefts = spans.map((s) => s.left);
  const rights = spans.map((s) => s.right);
  const left = Math.min(...lefts);
  const right = Math.max(...rights);
  const sway = Math.max(Math.max(...lefts) - left, right - Math.min(...rights));
  return sway > SWAY_MAX ? null : { left, right };
}
