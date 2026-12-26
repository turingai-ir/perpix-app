import { useEffect, useEffectEvent, useRef, useState } from "react";
import { SparklesIcon } from "@animateicons/react/lucide";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { usePresets } from "./presets/use-presets";
import { DictionaryEntryRow } from "./dictionary/dictionary-entry-row";
import { DictionaryPanel } from "./dictionary/dictionary-panel";
import { useDictionary } from "./dictionary/use-dictionary";
import { QuotaStatus } from "./quota/quota-status";
import { quotaAllows } from "./quota/transcript-quota";
import { useTranscriptQuota } from "./quota/use-transcript-quota";
import { usePlanTiers, usePricingFeature } from "@/features/pricing";
import { useCaptionNudge } from "./quota/use-caption-nudge";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import { isStoreBuild } from "@/shared/lib/app-store";
import { formatCount } from "@/shared/utils/persian-format";
import { HttpStatus } from "@/shared/utils";
import {
  FetchHttpError,
  FetchNetworkError,
  FetchTimeoutError,
} from "@/shared/utils/custom-fetch/fetch-errors";
import { ResponsivePanel } from "../../components/responsive-panel";
import { formatTime } from "../../model/timeline";
import type { CanvasSize } from "../base";
import type { DesignObject } from "../design-object";
import type { VideoObject } from "../video/video-model";
import { captionForVideo } from "./caption-model";
import {
  DEFAULT_SPEECH,
  type SpeechOptions as Speech,
} from "./caption-request";
import { knownWords } from "./known-words";
import { SpeechOptions } from "./speech-options";
import { AudioUnavailable, useVideoWords } from "./use-video-words";

interface AutoCaptionPanelProps {
  designId: string;
  video: VideoObject;
  /** Other uncaptioned videos in the design so the user can switch which clip to caption. */
  candidates?: readonly VideoObject[];
  onSelectVideo?: (video: VideoObject) => void;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (object: DesignObject) => void;
  /** Called immediately after a caption is generated so the editor can guide the user to style selection. */
  onCreated?: (captionId: string) => void;
  /** What was already asked for before the editor opened: with it the work starts by itself, once. */
  request?: Speech;
  /** Told when the work starts and ends, so the editor can keep the video in view meanwhile. */
  onWorkingChange?: (working: boolean) => void;
}

/** Asks the language, listens to the video's own sound on the server, and adds the words as a caption clip. */
export function AutoCaptionPanel({
  designId,
  video,
  candidates,
  onSelectVideo,
  canvas,
  objects,
  open,
  onOpenChange,
  onAdd,
  onCreated,
  request,
  onWorkingChange,
}: AutoCaptionPanelProps) {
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
  const isLocal = video.source.kind === "local";

  const dictionary = useDictionary(open);
  const [managingDictionary, setManagingDictionary] = useState(false);
  const termCount = dictionary.data?.terms.length ?? 0;

  const { quota, settled, refresh } = useTranscriptQuota(open);
  const { openPricingFeature } = usePricingFeature();
  const { tiers } = usePlanTiers(open && !isStoreBuild(), "caption");
  const nudge = useCaptionNudge(open);
  // Words already made for this file in the design cost nothing, so a used-up day does not stop them.
  const free = knownWords(objects, video, latinWords) !== undefined;
  const blocked = !free && quota?.status === "REACHED";
  const allowed = free || quotaAllows(quota, video.mediaDuration);
  const busy = working || awaiting;
  const firstStage = isLocal ? "extracting" : "transcribing";
  const stageKey = `features.studio.caption.stage.${stage === "idle" ? firstStage : stage}`;
  // A store build sells nothing, and a top-tier user has nothing higher to buy.
  const upgrade =
    isStoreBuild() || tiers?.status === "top"
      ? undefined
      : () => {
          onOpenChange(false);
          openPricingFeature({ kind: "caption" });
        };

  /**
   * The message for a failure, or null when the app already told the user: every failed request is reported by
   * the app (network, pricing sheet, daily limit, the server's own message), so only what it cannot know is said here.
   */
  const failureKey = (error: unknown): string | null => {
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
        toast.success(
          t("features.studio.caption.created"),
          nudge
            ? {
                description: nudge,
                action: {
                  label: t("common.seePlans"),
                  onClick: () => openPricingFeature({ kind: "caption" }),
                },
              }
            : undefined,
        );
      }
      onOpenChange(false);
      onCreated?.(caption.id);
    } catch (error) {
      const key = controller.signal.aborted ? null : failureKey(error);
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

  return (
    <>
      <ResponsivePanel
        open={open}
        onOpenChange={close}
        // Once the sound is on its way PerPix pays for it, so the work is not stopped half way.
        dismissible={!working}
        keepsCanvas={busy}
        title={t("features.studio.caption.autoTitle")}
        description={
          blocked
            ? undefined
            : t(
                busy
                  ? stageKey
                  : isLocal
                    ? "features.studio.caption.deviceHint"
                    : "features.studio.caption.autoHint",
              )
        }
        closeLabel={t("features.studio.close")}
        footer={
          blocked ? (
            <>
              {upgrade ? (
                <Button variant="tinted" onClick={upgrade}>
                  {t("features.studio.caption.quota.upgrade")}
                </Button>
              ) : null}
              <Button variant="plain" onClick={() => close(false)}>
                {t("features.studio.close")}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="brand"
                disabled={busy || !allowed}
                loading={busy}
                onClick={() => void start()}
              >
                <SparklesIcon aria-hidden />
                {t(
                  busy
                    ? "features.studio.caption.workingShort"
                    : "features.studio.caption.start",
                )}
              </Button>
              {busy ? null : (
                <Button variant="plain" onClick={() => close(false)}>
                  {t("features.studio.delete.cancel")}
                </Button>
              )}
            </>
          )
        }
      >
        {busy ? (
          <Progress
            size="sm"
            value={null}
            aria-label={t("features.studio.caption.workingShort")}
          />
        ) : null}
        {!busy && blocked ? (
          <QuotaStatus quota={quota} seconds={video.mediaDuration} />
        ) : null}
        {!busy && !blocked ? (
          <div className="flex flex-col gap-block">
            <div className="flex items-center gap-2.5 rounded-card glass-flat px-inset py-2.5 max-sm:hidden">
              <Badge variant="brand" size="sm" className="shrink-0 gap-1">
                <SparklesIcon className="size-3" aria-hidden />
                {t("features.studio.caption.aiBadge")}
              </Badge>
              <Typography variant="footnote" tone="muted" className="min-w-0">
                {t("features.studio.caption.aiPrecisionHint")}
              </Typography>
            </div>
            {candidates && candidates.length > 1 && onSelectVideo ? (
              <fieldset className="min-w-0 border-0 p-0">
                <legend className="sr-only">
                  {t("features.studio.caption.targetVideo")}
                </legend>
                <ScrollArea orientation="horizontal">
                  <div className="flex w-max gap-1.5 pb-3">
                    {candidates.map((candidate, index) => (
                      <Button
                        key={candidate.id}
                        size="sm"
                        shape="pill"
                        variant="outline"
                        aria-pressed={candidate.id === video.id}
                        className="shrink-0"
                        onClick={() => onSelectVideo(candidate)}
                      >
                        {t("features.studio.caption.clipOption", {
                          number: formatCount(index + 1),
                          start: formatTime(candidate.start),
                        })}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </fieldset>
            ) : null}
            <SpeechOptions value={speech} onChange={setSpeech}>
              <DictionaryEntryRow
                termCount={termCount}
                onOpen={() => setManagingDictionary(true)}
              />
            </SpeechOptions>
            {quota && !free ? (
              <QuotaStatus
                quota={quota}
                seconds={video.mediaDuration}
                onUpgrade={upgrade}
              />
            ) : null}
          </div>
        ) : null}
      </ResponsivePanel>
      <DictionaryPanel
        open={managingDictionary}
        onOpenChange={setManagingDictionary}
      />
    </>
  );
}
