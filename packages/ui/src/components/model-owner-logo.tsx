import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@perpix/ui/lib/utils";
import {
  MODEL_OWNER_LOGOS,
  type ModelOwnerMotion,
} from "@perpix/ui/lib/model-owner-logos";

const ARRIVAL: Record<ModelOwnerMotion, string> = {
  turn: "animate-mark-turn",
  sway: "animate-mark-sway",
  pop: "animate-mark-pop",
};

/** Plays once when the control around the mark is pointed at. */
const HOVER: Record<ModelOwnerMotion, string> = {
  turn: "hover-capable:[:is(button,a,[role=radio]):hover_&]:animate-mark-turn",
  sway: "hover-capable:[:is(button,a,[role=radio]):hover_&]:animate-mark-sway",
  pop: "hover-capable:[:is(button,a,[role=radio]):hover_&]:animate-mark-pop",
};

type ModelOwnerLogoProps = Omit<ComponentProps<"span">, "children"> & {
  /** The `model_owner` of the API, such as `OPEN_AI`. */
  owner: string;
  /** A picture for an owner without a mark here. */
  fallbackSrc?: string | null;
  /** Shown when there is no picture either. */
  fallback?: ReactNode;
  /** Plays the motion once on arrival too, for the one mark that was just chosen. */
  animateArrival?: boolean;
};

/** The mark of the company that made a model. It is decoration: the name of the model stands beside it. */
function ModelOwnerLogo({
  owner,
  fallbackSrc,
  fallback = null,
  animateArrival = false,
  className,
  ...props
}: ModelOwnerLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const logo = MODEL_OWNER_LOGOS[owner];
  let mark = fallback;
  if (logo?.mono) {
    const mask = `url("${logo.src}") center / contain no-repeat`;
    mark = (
      <span
        className="block size-full bg-current forced-colors:bg-[CanvasText]"
        style={{ mask, WebkitMask: mask }}
      />
    );
  } else if (logo) {
    mark = <img src={logo.src} alt="" className="size-full object-contain" />;
  } else if (fallbackSrc && fallbackSrc !== failedSrc) {
    mark = (
      <img
        src={fallbackSrc}
        alt=""
        loading="lazy"
        decoding="async"
        className="size-full rounded-sm object-contain"
        onError={() => setFailedSrc(fallbackSrc)}
      />
    );
  }

  return (
    <span
      data-slot="model-owner-logo"
      data-owner={owner}
      aria-hidden="true"
      className={cn(
        "inline-grid size-5 shrink-0 place-items-center motion-reduce:animate-none",
        logo && animateArrival && ARRIVAL[logo.motion],
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "grid size-full place-items-center motion-reduce:animate-none",
          logo && HOVER[logo.motion],
        )}
      >
        {mark}
      </span>
    </span>
  );
}

export { ModelOwnerLogo, type ModelOwnerLogoProps };
