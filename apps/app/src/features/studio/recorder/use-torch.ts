import { useEffect, useState } from "react";

/** The camera's own light, for as long as this stream is open. */
export function useTorch(stream: MediaStream | null) {
  const [on, setOn] = useState<MediaStream | null>(null);
  const lit = stream !== null && on === stream;

  useEffect(() => {
    if (!lit) return;
    const [track] = stream.getVideoTracks();
    const set = (torch: boolean) =>
      void track
        .applyConstraints({
          advanced: [{ torch } as MediaTrackConstraintSet],
        })
        .catch(() => {});
    set(true);
    return () => set(false);
  }, [lit, stream]);

  return { lit, toggle: () => setOn(lit ? null : stream) };
}
