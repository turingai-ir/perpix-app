import {
  useEffect,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";

import { Button } from "@perpix/ui/components/button";

const REPEAT_DELAY = 350;
const REPEAT_EVERY = 70;

interface NudgeButtonProps {
  label: string;
  onStep: () => void;
  children: ReactNode;
}

/** A button that steps once on press and keeps stepping while it is held, so a long distance is not a hundred taps. */
export function NudgeButton({ label, onStep, children }: NudgeButtonProps) {
  const step = useRef(onStep);
  useLayoutEffect(() => {
    step.current = onStep;
  });
  const timer = useRef<number>(0);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);

  const press = (event: PointerEvent<HTMLButtonElement>) => {
    // Keep the press even if the readout beside it changes width and moves the button under the finger.
    event.currentTarget.setPointerCapture(event.pointerId);
    step.current();
    const again = () => {
      step.current();
      timer.current = window.setTimeout(again, REPEAT_EVERY);
    };
    timer.current = window.setTimeout(again, REPEAT_DELAY);
  };

  return (
    <Button
      type="button"
      size="icon-sm"
      variant="outline"
      aria-label={label}
      onPointerDown={press}
      onPointerUp={stop}
      onPointerCancel={stop}
      // Keyboard users get one step per key press.
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!event.repeat) step.current();
        }
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {children}
    </Button>
  );
}
