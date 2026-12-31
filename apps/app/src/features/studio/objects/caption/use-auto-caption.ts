import { useEffect, useEffectEvent, useRef, useState } from "react";

import { toast } from "@perpix/ui/components/toast";
import { usePlanTiers, usePricingFeature } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import { isStoreBuild } from "@/shared/lib/app-store";
import { HttpStatus } from "@/shared/utils";
import {
  FetchHttpError,
  FetchNetworkError,
  FetchTimeoutError,
} from "@/shared/utils/custom-fetch/fetch-errors";
import type { CanvasSize } from "../base";
import type { DesignObject } from "../design-object";
import type { VideoObject } from "../video/video-model";
import { captionForVideo } from "./caption-model";
import {
  DEFAULT_SPEECH,
  type SpeechOptions as Speech,
} from "./caption-request";
import { knownWords } from "./known-words";
import { usePresets } from "./presets/use-presets";
import { quotaAllows } from "./quota/transcript-quota";
import { useCaptionNudge } from "./quota/use-caption-nudge";
import { useTranscriptQuota } from "./quota/use-transcript-quota";
import { AudioUnavailable, useVideoWords } from "./use-video-words";

/**
 * The message key for a failure, or null when the app already told the user:
 * every failed request is reported by the app (network, pricing sheet, daily
 * limit, the server's own message), so only what it cannot know is said here.
 */
export function captionFailureKey(error: unknown): string | null {
  if (error instanceof AudioUnavailable) {
    return `features.studio.localVideo.${error.reason}`;
  }
  if (error instanceof FetchHttpError) {
    return error.response.status === HttpStatus.NOT_FOUND
      ? "features.studio.caption.expired"
      : null;
  }
  if (
    error instanceof FetchNetworkError ||
    error instanceof FetchTimeoutError
  ) {
    return null;
  }
  return "features.studio.caption.failed";
}

interface UseAutoCaptionOptions {
  designId: string;
  video: VideoObject;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (object: DesignObject) => void;
  onCreated?: (captionId: string) => void;
  request?: Speech;
  onWorkingChange?: (working: boolean) => void;
}

/**
 * Manages auto-caption transcription state, quota checks, upgrade navigation,
 * error reporting, abort handling, and one-shot auto-start for `request`.
 */
export function useAutoCaption({
  designId,
  video,
  canvas,
  objects,
  open,
  onOpenChange,
  onAdd,
  onCreated,
  request,
  onWorkingChange,
}: UseAutoCaptionOptions) {
  const { t } = useAppTranslate();
  const [speech, setSpeech] = useState<Speech>(request ?? DEFAULT_SPEECH);
  const { language, latinWords } = speech;
  /** Asked for already, and waiting to know the quota and the styles before it starts. */
  const [awaiting, setAwaiting] = useState(request !== undefined);
  const [working, setWorking] = useState(false);
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  const { run, stage } = useVideoWords(designId);
  const presets = usePresets(open);
  const { quota, settled, refresh } = useTranscriptQuota(open);
  const { openPricingFeature } = usePricingFeature();
  const { tiers } = usePlanTiers(open && !isStoreBuild(), "caption");
  const nudge = useCaptionNudge(open);

  const isLocal = video.source.kind === "local";
  // Words already made for this file in the design cost nothing, so a used-up day does not stop them.
  const free = knownWords(objects, video, latinWords) !== undefined;
  const blocked = !free && quota?.status === "REACHED";
  const allowed = free || quotaAllows(quota, video.mediaDuration);
  const busy = working || awaiting;

  const firstStage = isLocal ? "extracting" : "transcribing";
  const stageKey = `features.studio.caption.stage.${stage === "idle" ? firstStage : stage}`;
  const hintKey = isLocal
    ? "features.studio.caption.deviceHint"
    : "features.studio.caption.autoHint";
  const descriptionKey = busy ? stageKey : hintKey;

  // A store build sells nothing, and a top-tier user has nothing higher to buy.
  const upgrade =
    isStoreBuild() || tiers?.status === "top"
      ? undefined
      : () => {
          onOpenChange(false);
          openPricingFeature({ kind: "caption" });
        };

  const start = async () => {
    const controller = new AbortController();
    running.current = controller;
    setWorking(true);
    onWorkingChange?.(true);
    try {
      // The same file heard before in this design is not paid for again.
      const words =
        knownWords(objects, video, latinWords) ??
        (await run(video, language, latinWords, controller.signal));
      if (words.length === 0) {
        toast.warning(t("features.studio.caption.noSpeech"));
        return;
      }
      const first = presets.data?.system.find((preset) => preset.is_active);
      const caption = captionForVideo(video, words, canvas, first, latinWords);
      onAdd(caption);
      trackEvent("studio_caption_created");
      // With `onCreated` the style sheet opens and says it itself; a toast would lie over its buttons.
      if (!onCreated) {
        const toastOptions = nudge
          ? {
              description: nudge,
              action: {
                label: t("common.seePlans"),
                onClick: () => openPricingFeature({ kind: "caption" }),
              },
            }
          : undefined;
        toast.success(t("features.studio.caption.created"), toastOptions);
      }
      onOpenChange(false);
      onCreated?.(caption.id);
    } catch (error) {
      const key = controller.signal.aborted ? null : captionFailureKey(error);
      if (key) toast.error(t(key));
    } finally {
      setWorking(false);
      onWorkingChange?.(false);
      // Every attempt that reached the model counts, a failed one too, so the count is read again either way.
      void refresh();
    }
  };

  const startRequested = useEffectEvent(() => {
    setAwaiting(false);
    if (allowed) void start();
    // The panel stays, and says why.
    else onWorkingChange?.(false);
  });
  const ready = open && awaiting && settled && !presets.isPending;
  useEffect(() => {
    if (!ready) return;
    // Later, so an effect that React runs twice in development still asks the server once.
    const timer = setTimeout(() => startRequested());
    return () => clearTimeout(timer);
  }, [ready]);

  const close = (next: boolean) => {
    if (!next) {
      running.current?.abort();
      setAwaiting(false);
      onWorkingChange?.(false);
    }
    onOpenChange(next);
  };

  return {
    speech,
    setSpeech,
    working,
    busy,
    free,
    blocked,
    allowed,
    quota,
    descriptionKey,
    upgrade,
    start,
    close,
  };
}
