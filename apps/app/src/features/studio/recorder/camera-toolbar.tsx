import {
  ArrowRightIcon,
  RefreshCwIcon,
  SlidersHorizontalIcon,
  SunIcon,
} from "@animateicons/react/lucide";
import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount, formatLength } from "@/shared/utils/persian-format";

interface ToolProps {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** A round control over the picture: dark enough to be seen on anything, with no blur over live video. */
export function Tool({ label, pressed, onClick, children }: ToolProps) {
  return (
    <Button
      variant="clear"
      shape="pill"
      size="icon-xl"
      className={cn(pressed && "bg-night-foreground! text-night!")}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

interface CameraToolbarProps {
  /** Nothing is being recorded or counted down. */
  idle: boolean;
  recording: boolean;
  /** Seconds in the video so far; null when there is nothing yet. */
  time: number | null;
  /** How many parts there are; next to the time, so the record button never moves. */
  parts: number;
  onBack: () => void;
  light: { on: boolean; toggle: () => void } | null;
  onTurn: (() => void) | null;
  onSettings: () => void;
}

export function CameraToolbar(props: CameraToolbarProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const { idle, recording, time, parts, light, onTurn } = props;

  return (
    <div className="flex min-h-touch-lg shrink-0 items-center gap-2">
      {idle ? (
        <Tool label={key("back")} onClick={props.onBack}>
          <ArrowRightIcon aria-hidden />
        </Tool>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-wrap justify-center gap-1">
        {time === null ? null : (
          <span
            role="timer"
            className="flex items-center gap-2 rounded-full glass-clear px-3 py-1 text-headline tabular-nums"
          >
            <span
              className={cn(
                "size-2 rounded-full",
                recording ? "bg-destructive" : "bg-night-foreground/60",
              )}
              aria-hidden
            />
            {formatLength(time)}
          </span>
        )}
        {parts > 0 && time !== null ? (
          <span className="flex items-center rounded-full glass-clear px-3 py-1 text-footnote">
            {t("features.studio.recorder.parts", { count: formatCount(parts) })}
          </span>
        ) : null}
      </div>
      {light ? (
        <Tool label={key("light")} pressed={light.on} onClick={light.toggle}>
          <SunIcon aria-hidden />
        </Tool>
      ) : null}
      {idle && onTurn ? (
        <Tool label={key("turn")} onClick={onTurn}>
          <RefreshCwIcon aria-hidden />
        </Tool>
      ) : null}
      {idle ? (
        <Tool label={key("settings")} onClick={props.onSettings}>
          <SlidersHorizontalIcon aria-hidden />
        </Tool>
      ) : null}
    </div>
  );
}
