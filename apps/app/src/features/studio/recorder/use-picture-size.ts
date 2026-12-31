import { useEffect, useState, type RefObject } from "react";

export interface PictureSize {
  width: number;
  height: number;
}

/** The size of the picture a `<video>` is showing, followed as the phone is turned. */
export function usePictureSize(
  video: RefObject<HTMLVideoElement | null>,
): PictureSize | null {
  const [size, setSize] = useState<PictureSize | null>(null);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const read = () => {
      const { videoWidth: width, videoHeight: height } = element;
      setSize(width > 0 ? { width, height } : null);
    };
    const events = ["resize", "loadedmetadata", "emptied"] as const;
    events.forEach((event) => element.addEventListener(event, read));
    read();
    return () =>
      events.forEach((event) => element.removeEventListener(event, read));
  }, [video]);

  return size;
}
