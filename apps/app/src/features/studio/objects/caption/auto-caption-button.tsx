import { useEffect, useId, useRef, useState } from "react";
import { SparklesIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Switch } from "@perpix/ui/components/switch";
import { toast } from "@perpix/ui/components/toast";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { usePresets } from "./presets/use-presets";
import { DictionaryEntryRow } from "./dictionary/dictionary-entry-row";
import { DictionaryPanel } from "./dictionary/dictionary-panel";
import { useDictionary } from "./dictionary/use-dictionary";
import { QuotaLimitView } from "./quota/quota-limit-view";
import { QuotaNotice } from "./quota/quota-notice";
import { useTranscriptQuota } from "./quota/use-transcript-quota";
import { usePricingFeature } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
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
import { knownWords } from "./known-words";
import type { SpeechLanguage } from "./transcribe";
import { AudioUnavailable, useVideoWords } from "./use-video-words";

const LANGUAGES: SpeechLanguage[] = ["auto", "fa", "en"];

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
}: AutoCaptionPanelProps) {
  const { t } = useAppTranslate();
  const [language, setLanguage] = useState<SpeechLanguage>("auto");
  const [latinWords, setLatinWords] = useState(true);
  const [speakers, setSpeakers] = useState(false);
  const latinWordsId = useId();
  const speakersId = useId();
  const languageLabelId = useId();
  const [working, setWorking] = useState(false);
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  const { run, stage } = useVideoWords(designId);
  const presets = usePresets();
  const isLocal = video.source.kind === "local";

  const dictionary = useDictionary(open);
  const [managingDictionary, setManagingDictionary] = useState(false);
  const termCount = dictionary.data?.terms.length ?? 0;

  const { quota, refresh } = useTranscriptQuota(open);
  const { openPricingFeature } = usePricingFeature();
  const status = quota?.status;
  // Words already made for this file in the design cost nothing, so a used-up day does not stop them.
  const free = knownWords(objects, video, latinWords, speakers) !== undefined;
  const blocked = !free && (status === "REACHED" || status === "NOT_INCLUDED");
  const upgrade = () => {
    onOpenChange(false);
    openPricingFeature();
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
    try {
      // The same file heard before in this design is not paid for again.
      const words =
        knownWords(objects, video, latinWords, speakers) ??
        (await run(video, language, latinWords, speakers, controller.signal));
      if (words.length === 0) {
        toast.warning(t("features.studio.caption.noSpeech"));
        return;
      }
      const first = presets.data?.system.find((preset) => preset.is_active);
      const caption = captionForVideo(
        video,
        words,
        canvas,
        first,
        latinWords,
        speakers,
      );
      onAdd(caption);
      toast.success(t("features.studio.caption.created"));
      onOpenChange(false);
      onCreated?.(caption.id);
    } catch (error) {
      const key = controller.signal.aborted ? null : failureKey(error);
      if (key) toast.error(t(key));
    } finally {
      setWorking(false);
      // Every attempt that reached the model counts, a failed one too, so the count is read again either way.
      void refresh();
    }
  };

  const close = (next: boolean) => {
    if (!next) running.current?.abort();
    onOpenChange(next);
  };

  return (
    <>
      <ResponsivePanel
        open={open}
        onOpenChange={close}
        // Once the sound is on its way PerPix pays for it, so the work is not stopped half way.
        dismissible={!working}
        title={t("features.studio.caption.autoTitle")}
        description={
          blocked
            ? undefined
            : t(
                working
                  ? `features.studio.caption.stage.${stage === "idle" ? "transcribing" : stage}`
                  : isLocal
                    ? "features.studio.caption.deviceHint"
                    : "features.studio.caption.autoHint",
              )
        }
        closeLabel={t("features.studio.close")}
        footer={
          blocked ? (
            <>
              <Button
                variant={status === "NOT_INCLUDED" ? "brand" : "tinted"}
                onClick={upgrade}
              >
                {t(
                  status === "NOT_INCLUDED"
                    ? "features.studio.caption.quota.viewPlans"
                    : "features.studio.caption.quota.upgrade",
                )}
              </Button>
              <Button variant="plain" onClick={() => close(false)}>
                {t("features.studio.close")}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="brand"
                disabled={working}
                loading={working}
                onClick={() => void start()}
              >
                <SparklesIcon aria-hidden />
                {t(
                  working
                    ? "features.studio.caption.workingShort"
                    : "features.studio.caption.start",
                )}
              </Button>
              {working ? null : (
                <Button variant="plain" onClick={() => close(false)}>
                  {t("features.studio.delete.cancel")}
                </Button>
              )}
            </>
          )
        }
      >
        {blocked && quota ? (
          <QuotaLimitView
            quota={quota}
            kind={status === "NOT_INCLUDED" ? "none" : "reached"}
          />
        ) : (
          <div className="flex flex-col gap-block">
            <div className="flex items-center gap-2.5 rounded-card border border-border/50 bg-muted/50 px-inset py-2.5 max-sm:hidden">
              <Badge variant="brand" size="sm" className="shrink-0 gap-1">
                {working ? (
                  <span
                    className="size-1.5 animate-pulse rounded-full bg-current"
                    aria-hidden
                  />
                ) : (
                  <SparklesIcon className="size-3" aria-hidden />
                )}
                {t("features.studio.caption.aiBadge")}
              </Badge>
              <Typography variant="footnote" tone="muted" className="min-w-0">
                {t(
                  working
                    ? `features.studio.caption.stage.${stage === "idle" ? "transcribing" : stage}`
                    : "features.studio.caption.aiPrecisionHint",
                )}
              </Typography>
            </div>
            {candidates && candidates.length > 1 && onSelectVideo ? (
              <fieldset className="flex thin-scrollbar min-w-0 gap-1.5 overflow-x-auto border-0 p-0 pb-0.5">
                <legend className="sr-only">
                  {t("features.studio.caption.targetVideo")}
                </legend>
                {candidates.map((candidate, index) => (
                  <Button
                    key={candidate.id}
                    size="sm"
                    shape="pill"
                    variant={candidate.id === video.id ? "tinted" : "outline"}
                    aria-pressed={candidate.id === video.id}
                    disabled={working}
                    className="shrink-0"
                    onClick={() => onSelectVideo(candidate)}
                  >
                    {t("features.studio.caption.clipOption", {
                      number: index + 1,
                      start: formatTime(candidate.start),
                    })}
                  </Button>
                ))}
              </fieldset>
            ) : null}
            <div className="flex flex-col gap-1.5">
              <Typography
                id={languageLabelId}
                variant="footnote"
                weight="medium"
                tone="muted"
              >
                {t("features.studio.caption.language")}
              </Typography>
              <ToggleGroup
                aria-labelledby={languageLabelId}
                className="w-full"
                value={[language]}
                disabled={working}
                onValueChange={(value) => {
                  // A toggle can be pressed off; a language is always chosen, so that is ignored.
                  const next = value[0];
                  if (next) setLanguage(next as SpeechLanguage);
                }}
              >
                {LANGUAGES.map((code) => (
                  <ToggleGroupItem key={code} value={code} className="flex-1">
                    {t(`features.studio.caption.languages.${code}`)}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <div className="divide-y divide-border/50 overflow-hidden rounded-card border border-border/50">
              <label
                htmlFor={latinWordsId}
                className="flex cursor-pointer items-center justify-between gap-group p-inset"
              >
                <span className="min-w-0 flex-1">
                  <Typography
                    render={<span />}
                    variant="subhead"
                    weight="medium"
                    className="block"
                  >
                    {t("features.studio.caption.latinWords")}
                  </Typography>
                  <Typography
                    render={<span />}
                    variant="footnote"
                    tone="muted"
                    className="block"
                  >
                    {t("features.studio.caption.latinWordsHint")}
                  </Typography>
                </span>
                <Switch
                  id={latinWordsId}
                  checked={latinWords}
                  disabled={working}
                  onCheckedChange={setLatinWords}
                />
              </label>
              <label
                htmlFor={speakersId}
                className="flex cursor-pointer items-center justify-between gap-group p-inset"
              >
                <span className="min-w-0 flex-1">
                  <Typography
                    render={<span />}
                    variant="subhead"
                    weight="medium"
                    className="block"
                  >
                    {t("features.studio.caption.speakers")}
                  </Typography>
                  <Typography
                    render={<span />}
                    variant="footnote"
                    tone="muted"
                    className="block"
                  >
                    {t("features.studio.caption.speakersHint")}
                  </Typography>
                </span>
                <Switch
                  id={speakersId}
                  checked={speakers}
                  disabled={working}
                  onCheckedChange={setSpeakers}
                />
              </label>
              <DictionaryEntryRow
                termCount={termCount}
                disabled={working}
                onOpen={() => setManagingDictionary(true)}
              />
            </div>
            {quota &&
            !free &&
            (status === "OK" || status === "LOW" || status === "LAST") ? (
              <QuotaNotice quota={quota} status={status} />
            ) : null}
          </div>
        )}
      </ResponsivePanel>
      <DictionaryPanel
        open={managingDictionary}
        onOpenChange={setManagingDictionary}
      />
    </>
  );
}
