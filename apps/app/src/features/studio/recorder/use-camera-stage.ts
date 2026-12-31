import { useEffect, useRef, useState } from "react";

import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { MAX_DURATION } from "../model/timeline";
import type { Facing } from "./camera";
import type { Notice } from "./camera-notices";
import { countWords } from "./prompter";
import type { PrompterSettings } from "./prompter-settings";
import { isUpright, scrollAfter, totalDuration } from "./take-model";
import { useCamera } from "./use-camera";
import { useLowLight } from "./use-low-light";
import { usePictureSize } from "./use-picture-size";
import { usePrompterScroll } from "./use-prompter-scroll";
import { useRecording } from "./use-recording";
import { useLowSpace } from "./use-space";
import type { TakeControls } from "./use-take";
import { useTorch } from "./use-torch";
import { useVoice } from "./use-voice";
import { useWakeLock } from "./use-wake-lock";

interface StageOptions {
  settings: PrompterSettings;
  take: TakeControls;
  onBack: () => void;
  /** The user is done: the parts are ready to be made into a video. */
  onDone: () => void;
}

/** Everything the camera screen does: the camera, the script moving by, and recording in parts. */
export function useCameraStage({
  settings,
  take,
  onBack,
  onDone,
}: StageOptions) {
  const { t } = useAppTranslate();
  const picture = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const [asked, setAsked] = useState<Facing>(take.take?.facing ?? "user");
  const [finishing, setFinishing] = useState(false);

  const { camera, canTurn, microphones, hasTorch, retry } = useCamera(
    asked,
    settings.micId,
  );
  const stream = camera.state === "open" ? camera.stream : null;
  const facing = camera.state === "open" ? camera.facing : asked;
  const size = usePictureSize(picture);
  const parts = take.take?.parts ?? [];
  const recorded = totalDuration(parts);
  const remaining = MAX_DURATION - recorded;
  const lowSpace = useLowSpace(remaining, parts.length);
  const lowLight = useLowLight(picture, stream);
  const torch = useTorch(stream);
  useWakeLock();

  const { phase, count, elapsed, start, stop } = useRecording({
    stream,
    countdown: settings.countdown,
    remaining,
    onBegin: () =>
      take.begin(
        {
          facing,
          width: picture.current?.videoWidth ?? 0,
          height: picture.current?.videoHeight ?? 0,
          screen: globalThis.screen?.orientation?.type ?? "",
        },
        box.current?.scrollTop ?? 0,
      ),
    scrollPosition: () => box.current?.scrollTop ?? 0,
    onFull: () => setFinishing(true),
    onFail: () => toast.error(t("features.studio.recorder.failed")),
  });
  const recording = phase === "recording";
  const { isSpeaking, wake, silent } = useVoice(stream, meter, recording);
  const words = countWords(settings.script);
  usePrompterScroll(box, text, {
    running: recording && words > 0,
    words,
    wordsPerMinute: settings.wordsPerMinute,
    isReading: () => !settings.followsVoice || isSpeaking(),
  });

  // One video has one shape: what is filmed with the phone turned cannot be joined to the rest.
  const shape = parts.length > 0 || recording ? take.take : null;
  const turned = Boolean(shape && size && isUpright(shape) !== isUpright(size));
  useEffect(() => {
    if (turned && phase !== "ready") stop();
  }, [turned, phase, stop]);

  useEffect(() => {
    if (picture.current) picture.current.srcObject = stream;
  }, [stream]);
  // The script stands where the last part kept left it: after deleting one, or opening a take again.
  const resumeAt = scrollAfter(parts);
  useEffect(() => {
    if (box.current) box.current.scrollTop = resumeAt;
  }, [resumeAt, parts.length, stream]);

  useEffect(() => {
    if (!finishing || phase !== "ready") return;
    setFinishing(false);
    if (parts.length > 0) onDone();
  }, [finishing, phase, parts.length, onDone]);

  // Back first ends what is going on here; what was recorded is never lost to it.
  useBackDismiss(true, () => (phase === "ready" ? onBack() : stop()));

  const notices: Notice[] = [];
  if (turned) notices.push("turned");
  if (!take.saved) notices.push("notSaved");
  if (lowSpace) notices.push("lowSpace");
  if (silent) notices.push("noSound");
  if (lowLight) notices.push("lowLight");

  return {
    refs: { picture, box, text, meter },
    camera,
    facing,
    size,
    microphones,
    retry,
    phase,
    count,
    time: parts.length > 0 || recording ? recorded + elapsed : null,
    parts: parts.length,
    words,
    notices,
    torchLight: hasTorch ? { on: torch.lit, toggle: torch.toggle } : null,
    canRecord: Boolean(stream) && !turned && remaining >= 1,
    turn:
      canTurn && parts.length === 0
        ? () => setAsked(facing === "user" ? "environment" : "user")
        : null,
    start: () => {
      wake();
      // A new video is read from the top.
      if (parts.length === 0 && box.current) box.current.scrollTop = 0;
      start();
    },
    stop,
    wake,
    done: () => {
      setFinishing(true);
      stop();
    },
  };
}
