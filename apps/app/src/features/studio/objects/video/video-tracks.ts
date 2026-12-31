import type { MatteTrack } from "../../matte/matte-track";

/**
 * The masks of a whole video, by object id, once they are made. With them a caption can look ahead and see where the
 * subject stands over a whole page instead of only in the picture on screen.
 */
const tracks = new Map<string, MatteTrack>();

export const setVideoTrack = (id: string, track: MatteTrack | null) => {
  if (track) tracks.set(id, track);
  else tracks.delete(id);
};

export const videoTrack = (id: string): MatteTrack | undefined =>
  tracks.get(id);

/** Videos whose masks are being made right now: what stands behind their subject waits out of its way. */
const pending = new Set<string>();

export const setTrackPending = (id: string, on: boolean) => {
  if (on) pending.add(id);
  else pending.delete(id);
};

export const trackPending = (id: string): boolean => pending.has(id);
