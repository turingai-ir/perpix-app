import { useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon,
  LoaderCircleIcon,
  RefreshCwIcon,
  SquareIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { DialogDescription, DialogTitle } from "@perpix/ui/components/dialog";
import { toast } from "@perpix/ui/components/toast";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { formatCount, formatLength } from "@/shared/utils/persian-format";
import type { Facing } from "./camera";
import { CameraProblem } from "./camera-problem";
import { countWords } from "./prompter";
import type { PrompterSettings } from "./prompter-settings";
import { PrompterText } from "./prompter-text";
import { SpeedSlider } from "./speed-slider";
import { useCamera } from "./use-camera";
import { usePrompterScroll } from "./use-prompter-scroll";
import { useRecording } from "./use-recording";
import { useVoice } from "./use-voice";

interface CameraStageProps {
  settings: PrompterSettings;
  onChange: (patch: Partial<PrompterSettings>) => void;
  onBack: () => void;
  onRecorded: (file: File) => void;
}

/** The camera's picture with the script over it, and the button that records. */
export function CameraStage({
  settings,
  onChange,
  onBack,
  onRecorded,
}: CameraStageProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const [facing, setFacing] = useState<Facing>("user");
  const picture = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const meter = useRef<HTMLSpanElement>(null);

  const { camera, canTurn, retry } = useCamera(facing);
  const stream = camera.state === "open" ? camera.stream : null;
  const { phase, count, elapsed, start, stop } = useRecording(
    stream,
    onRecorded,
    () => toast.error(key("failed")),
  );
  const { isSpeaking, wake } = useVoice(stream, meter);
  const { script, wordsPerMinute, textSize, followsVoice } = settings;
  const words = countWords(script);
  const recording = phase === "recording";
  usePrompterScroll(box, text, {
    running: recording && words > 0,
    words,
    wordsPerMinute,
    isReading: () => !followsVoice || isSpeaking(),
  });

  useEffect(() => {
    if (picture.current) picture.current.srcObject = stream;
  }, [stream]);
  // Back first ends what is going on here; what was recorded is never lost to it.
  useBackDismiss(true, () => (phase === "ready" ? onBack() : stop()));

  const begin = () => {
    wake();
    if (box.current) box.current.scrollTop = 0;
    start();
  };

  return (
    <>
      <DialogTitle className="sr-only">{key("title")}</DialogTitle>
      <DialogDescription className="sr-only">{key("intro")}</DialogDescription>
      <video
        ref={picture}
        autoPlay
        muted
        playsInline
        aria-label={key("preview")}
        className={cn(
          "absolute inset-0 -z-1 size-full object-contain",
          facing === "user" && "-scale-x-100",
        )}
      />
      <div className="flex min-h-touch shrink-0 items-center justify-between gap-3">
        {phase === "ready" ? (
          <Button
            variant="ghost"
            shape="pill"
            size="icon"
            className="bg-night/65 text-night-foreground"
            aria-label={key("back")}
            onClick={onBack}
          >
            <ArrowRightIcon aria-hidden />
          </Button>
        ) : null}
        {recording ? (
          <span
            role="timer"
            className="mx-auto flex items-center gap-2 rounded-full bg-night/65 px-3 py-1 text-headline text-night-foreground tabular-nums"
          >
            <span className="size-2 rounded-full bg-destructive" aria-hidden />
            {formatLength(elapsed)}
          </span>
        ) : null}
      </div>
      {words > 0 && camera.state !== "problem" ? (
        <PrompterText script={script} size={textSize} box={box} text={text} />
      ) : null}
      <div className="flex min-h-0 flex-1 items-center justify-center">
        {camera.state === "problem" ? (
          <CameraProblem problem={camera.problem} onRetry={retry} />
        ) : null}
        {phase === "countdown" ? (
          <output className="flex size-24 items-center justify-center rounded-full bg-night/65 text-large-title font-bold text-night-foreground">
            {formatCount(count)}
          </output>
        ) : null}
        {phase === "finishing" || camera.state === "opening" ? (
          <output className="flex items-center gap-2 rounded-full bg-night/65 px-4 py-2 text-subhead text-night-foreground">
            <LoaderCircleIcon
              className="size-5 animate-spin"
              data-keep-motion
              aria-hidden
            />
            {key(phase === "finishing" ? "finishing" : "opening")}
          </output>
        ) : null}
      </div>
      <div className="mx-auto flex w-full max-w-xl shrink-0 flex-col gap-block">
        {words > 0 && phase !== "finishing" ? (
          <div className="rounded-card bg-night/65 px-inset py-2 short:hidden">
            <SpeedSlider
              value={wordsPerMinute}
              onChange={(speed) => onChange({ wordsPerMinute: speed })}
            />
          </div>
        ) : null}
        <div className="grid grid-cols-3 items-center justify-items-center">
          <span
            className="flex h-10 w-2 items-end overflow-hidden rounded-full bg-night-foreground/25"
            aria-hidden
          >
            <span
              ref={meter}
              className="size-full origin-bottom scale-y-0 rounded-full bg-success transition-transform duration-(--duration-press)"
            />
          </span>
          <Button
            variant="destructive"
            shape="pill"
            size="icon-xl"
            className="size-18 pointer-coarse:size-18"
            disabled={!stream || phase === "finishing"}
            aria-label={key(phase === "ready" ? "record" : "stop")}
            onClick={phase === "ready" ? begin : stop}
          >
            {phase === "ready" ? (
              <VideoIcon aria-hidden />
            ) : (
              <SquareIcon aria-hidden />
            )}
          </Button>
          {canTurn && phase === "ready" ? (
            <Button
              variant="ghost"
              shape="pill"
              size="icon-xl"
              className="bg-night/65 text-night-foreground"
              aria-label={key("turn")}
              onClick={() =>
                setFacing(facing === "user" ? "environment" : "user")
              }
            >
              <RefreshCwIcon aria-hidden />
            </Button>
          ) : (
            <span />
          )}
        </div>
      </div>
    </>
  );
}
