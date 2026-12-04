import { useEffect, type FC } from "react";
import { useAnimate, useReducedMotion } from "motion/react";

import { EASE } from "@/shared/lib/motion";

interface AuthReactionProps {
  kind: "password" | "code";
  message: string;
}

export const AuthReaction: FC<AuthReactionProps> = ({ kind, message }) => {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !scope.current) return;
    const slide = (to: string) => ({ x: ["0%", to], opacity: [0.94, 0] });
    void animate([
      // Four blinks: up, down, up, down.
      [
        "[data-reaction-flash]",
        { opacity: [0, 1, 0, 1, 0] },
        { duration: 0.28, at: 0 },
      ],
      [
        "[data-reaction-bolt]",
        { strokeDashoffset: [180, 0], opacity: 1 },
        { duration: 0.28, ease: EASE.power4In, at: 0.05 },
      ],
      [
        "[data-reaction-left]",
        slide("-105%"),
        { duration: 0.54, ease: EASE.power3Out, at: 0.22 },
      ],
      [
        "[data-reaction-right]",
        slide("105%"),
        { duration: 0.54, ease: EASE.power3Out, at: 0.22 },
      ],
      [
        "[data-reaction-caption]",
        { y: [18, 0], scale: [0.8, 1], opacity: [0, 1] },
        { duration: 0.38, ease: "backOut", at: 0.3 },
      ],
      [scope.current, { opacity: 0 }, { duration: 0.24, at: "+0.75" }],
    ]);
  }, [animate, reduceMotion, scope]);

  return (
    <div
      ref={scope}
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-3xl motion-reduce:hidden"
      data-auth-reaction={kind}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 bg-primary opacity-0"
        data-reaction-flash
      />
      <div
        className="absolute inset-y-0 start-0 w-1/2 bg-[linear-gradient(145deg,var(--accent),var(--background)_80%)] shadow-[0_0_32px] shadow-primary/60 [clip-path:polygon(0_0,100%_0,89%_30%,100%_58%,90%_100%,0_100%)]"
        data-reaction-left
      />
      <div
        className="absolute inset-y-0 end-0 w-1/2 bg-[linear-gradient(145deg,var(--accent),var(--background)_80%)] shadow-[0_0_32px] shadow-primary/60 [clip-path:polygon(10%_0,100%_0,100%_100%,0_100%,10%_64%,0_30%)]"
        data-reaction-right
      />
      <svg
        className="absolute start-[calc(50%-44px)] top-[12%] h-[150px] w-[88px] text-primary drop-shadow-[0_0_13px_var(--primary)]"
        viewBox="0 0 100 180"
        fill="none"
      >
        <path
          data-reaction-bolt
          d="M59 3 24 77h29L35 177l44-91H49L59 3Z"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeDasharray="180"
        />
      </svg>
      <span
        className="absolute inset-x-3.5 bottom-[18%] m-auto w-fit max-w-[calc(100%-28px)] rounded-full border border-primary bg-popover px-[18px] py-2.5 text-center font-bold text-popover-foreground shadow-[0_8px_32px] shadow-primary/40"
        data-reaction-caption
      >
        {message}
      </span>
    </div>
  );
};
