import { useEffect, useRef, type RefObject } from "react";

import { easePace, scrollSpeed } from "./prompter";

/** A longer gap between two frames is a pause of the page, not time that was read. */
const LONGEST_FRAME = 0.1;
/** The user moved the text when it is this far from where it was put, in pixels. */
const MOVED = 2;

interface PrompterScroll {
  running: boolean;
  words: number;
  wordsPerMinute: number;
  /** Whether the text should be moving now; asked at every frame. */
  isReading: () => boolean;
}

/** Moves the text in `box` by at reading speed while `running`. A finger on it moves it too, and it goes on from there. */
export function usePrompterScroll(
  box: RefObject<HTMLElement | null>,
  text: RefObject<HTMLElement | null>,
  options: PrompterScroll,
) {
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });

  const { running } = options;
  useEffect(() => {
    if (!running || !box.current) return;
    const scroller = box.current;
    let position = scroller.scrollTop;
    let pace = 0;
    let last = performance.now();
    const step = (now: number) => {
      const { words, wordsPerMinute, isReading } = latest.current;
      const passed = Math.min(LONGEST_FRAME, Math.max(0, now - last) / 1000);
      last = now;
      pace = easePace(pace, isReading(), passed);
      if (Math.abs(scroller.scrollTop - position) > MOVED) {
        position = scroller.scrollTop;
      }
      const height = text.current?.offsetHeight ?? 0;
      position += scrollSpeed(height, words, wordsPerMinute) * pace * passed;
      scroller.scrollTop = position;
      frame = requestAnimationFrame(step);
    };
    let frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, box, text]);
}
