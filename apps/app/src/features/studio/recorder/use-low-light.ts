import { useEffect, useState, type RefObject } from "react";

/** In a dim room a camera opens its shutter longer and gives fewer pictures a second. */
const FEWEST_FRAMES = 18;
const SECONDS = 3;

/** Whether the camera has been too slow for a while, which on a phone means there is too little light. */
export function useLowLight(
  video: RefObject<HTMLVideoElement | null>,
  stream: MediaStream | null,
): boolean {
  const [low, setLow] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!stream || !element?.requestVideoFrameCallback) return;
    let frames = 0;
    let slow = 0;
    // The first second is the camera getting going.
    let warm = false;
    const count = () => {
      frames += 1;
      handle = element.requestVideoFrameCallback(count);
    };
    let handle = element.requestVideoFrameCallback(count);
    const timer = setInterval(() => {
      const hidden = document.visibilityState !== "visible";
      slow = warm && !hidden && frames < FEWEST_FRAMES ? slow + 1 : 0;
      warm = true;
      frames = 0;
      setLow(slow >= SECONDS);
    }, 1000);
    return () => {
      clearInterval(timer);
      element.cancelVideoFrameCallback(handle);
      setLow(false);
    };
  }, [video, stream]);

  return low;
}
