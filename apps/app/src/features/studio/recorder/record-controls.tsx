import {
  CheckIcon,
  PauseIcon,
  Trash2Icon,
  VideoIcon,
} from "@animateicons/react/lucide";
import type { RefObject } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { Tool } from "./camera-toolbar";
import { SpeedSlider } from "./speed-slider";
import type { RecordingPhase } from "./use-recording";

interface RecordControlsProps {
  phase: RecordingPhase;
  parts: number;
  disabled: boolean;
  meter: RefObject<HTMLSpanElement | null>;
  /** The script's speed; null without a script. */
  speed: number | null;
  onSpeed: (wordsPerMinute: number) => void;
  onRecord: () => void;
  onPause: () => void;
  onDone: () => void;
  onDeleteLast: () => void;
}

/** One button in the middle records and pauses; beside it, taking the last part back and being done. */
export function RecordControls(props: RecordControlsProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const { phase, parts, speed, meter } = props;
  const busy = phase !== "ready";
  const pausing = phase === "recording";
  const label = () => {
    if (pausing) return key("pause");
    if (phase === "countdown") return key("cancel");
    return key(parts > 0 ? "resume" : "record");
  };

  return (
    <div className="mx-auto flex w-full max-w-xl shrink-0 flex-col gap-group">
      {speed === null ? null : (
        <div className="rounded-card glass-clear px-inset py-2 short:hidden">
          <SpeedSlider value={speed} onChange={props.onSpeed} />
        </div>
      )}
      <div className="mx-auto flex h-1 w-24 overflow-hidden rounded-full bg-night-foreground/25">
        <span
          ref={meter}
          aria-hidden
          className="size-full origin-center scale-x-0 bg-success transition-transform duration-(--duration-press)"
        />
      </div>
      <div className="grid grid-cols-3 items-center justify-items-center">
        {parts > 0 && !busy ? (
          <Tool label={key("deleteLast")} onClick={props.onDeleteLast}>
            <Trash2Icon aria-hidden />
          </Tool>
        ) : (
          <span />
        )}
        <Button
          variant="destructive"
          shape="pill"
          size="icon-xl"
          className="size-18 pointer-coarse:size-18"
          disabled={props.disabled}
          aria-label={label()}
          onClick={busy ? props.onPause : props.onRecord}
        >
          {busy ? <PauseIcon aria-hidden /> : <VideoIcon aria-hidden />}
        </Button>
        {parts > 0 || pausing ? (
          <Tool label={key("done")} onClick={props.onDone}>
            <CheckIcon aria-hidden />
          </Tool>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
