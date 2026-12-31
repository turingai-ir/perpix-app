import { useEffect, useMemo, useRef, useState } from "react";

/** Plays a local file or a URL in an audio or video element: owns the object URL, the play state and the toggle. */
export function useMediaPreview<T extends HTMLMediaElement>(
  file?: File,
  src?: string,
) {
  const mediaRef = useRef<T | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const objectUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : undefined),
    [file],
  );
  const mediaSrc = src ?? objectUrl;

  useEffect(() => {
    if (!objectUrl) return;
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    media.pause();
    media.load();
    setIsPlaying(false);
  }, [mediaSrc]);

  const togglePlayback = async () => {
    const media = mediaRef.current;
    if (!media) return;
    if (isPlaying) {
      media.pause();
      return;
    }
    await media.play();
  };

  const mediaProps = {
    ref: mediaRef,
    src: mediaSrc,
    onEnded: () => setIsPlaying(false),
    onPause: () => setIsPlaying(false),
    onPlay: () => setIsPlaying(true),
  };

  return { isPlaying, mediaSrc, mediaProps, togglePlayback };
}
