import { useState } from "react";
import {
  LayoutGridIcon,
  PencilIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatLength } from "@/shared/utils/persian-format";
import type { PickedCreateVideo } from "../hooks/use-create-video-design";
import { useExportLimits } from "../hooks/use-export-limits";
import { DESIGN_TITLE_MAX_LENGTH, type NewDesign } from "../model/design";
import {
  CUSTOM_SIZE_ID,
  DESIGN_SIZE_PRESETS,
  isValidSide,
  parseSide,
  videoTitleFromName,
} from "../model/design-sizes";
import { CreateCaptionOptions } from "../objects/caption/create-caption-options";
import {
  DEFAULT_SPEECH,
  type SpeechOptions,
} from "../objects/caption/caption-request";
import { quotaAllows } from "../objects/caption/quota/transcript-quota";
import { useTranscriptQuota } from "../objects/caption/quota/use-transcript-quota";
import { ResponsivePanel } from "./responsive-panel";
import { SizePicker } from "./size-picker";
import { VideoStartPicker } from "./video-start-picker";

type CreateMode = "video" | "empty";

interface CreateDesignPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  onSubmitEmpty: (design: NewDesign) => void;
  /** `speech` is how to make its captions right away, or null to open it without them. */
  onSubmitVideo: (
    title: string,
    video: PickedCreateVideo,
    speech: SpeechOptions | null,
  ) => void;
}

/** How long the video is; 0 when the gallery does not say, and then the editor checks it once it has the file. */
const videoSeconds = (video: PickedCreateVideo): number =>
  (video.kind === "local" ? video.probed.duration : video.meta?.duration) ?? 0;

const FIRST_SIZE = DESIGN_SIZE_PRESETS[0];

/** Starts a new project directly from a video (auto-named, auto-sized), with empty canvas as a secondary path. */
export function CreateDesignPanel({
  open,
  onOpenChange,
  pending,
  onSubmitEmpty,
  onSubmitVideo,
}: CreateDesignPanelProps) {
  const { t } = useAppTranslate();
  const defaultTitle = t("features.studio.create.defaultTitle");
  const [mode, setMode] = useState<CreateMode>("video");
  const [showRename, setShowRename] = useState(false);
  const [title, setTitle] = useState(defaultTitle);
  const [titleEdited, setTitleEdited] = useState(false);
  const [pickedVideo, setPickedVideo] = useState<PickedCreateVideo | null>(
    null,
  );
  const [speech, setSpeech] = useState<SpeechOptions>(DEFAULT_SPEECH);
  const { quota } = useTranscriptQuota(open && pickedVideo !== null);
  const { limits: exportLimits } = useExportLimits(
    open && pickedVideo !== null,
  );
  const [sizeId, setSizeId] = useState(FIRST_SIZE.id);
  const [customWidth, setCustomWidth] = useState(String(FIRST_SIZE.width));
  const [customHeight, setCustomHeight] = useState(String(FIRST_SIZE.height));

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setMode("video");
      setShowRename(false);
      setTitle(defaultTitle);
      setTitleEdited(false);
      setPickedVideo(null);
      setSpeech(DEFAULT_SPEECH);
      setSizeId(FIRST_SIZE.id);
      setCustomWidth(String(FIRST_SIZE.width));
      setCustomHeight(String(FIRST_SIZE.height));
    }
  }

  const preset = DESIGN_SIZE_PRESETS.find((size) => size.id === sizeId);
  const width = preset ? preset.width : parseSide(customWidth);
  const height = preset ? preset.height : parseSide(customHeight);
  const sizeValid = isValidSide(width) && isValidSide(height);
  const trimmedTitle = title.trim();
  const canSubmit =
    trimmedTitle.length > 0 &&
    !pending &&
    (mode === "video" ? pickedVideo !== null : sizeValid);

  const silent = pickedVideo?.kind === "local" && !pickedVideo.probed.hasAudio;
  const seconds = pickedVideo ? videoSeconds(pickedVideo) : 0;
  const exportMaxSeconds = exportLimits?.maxSeconds ?? null;
  const exceedsExportCap =
    !silent &&
    pickedVideo !== null &&
    exportMaxSeconds !== null &&
    seconds > exportMaxSeconds;
  // Whether the reason not to caption it is already on this panel; then the way on is without captions.
  const captionable = !silent && quotaAllows(quota, seconds);
  const captioned = mode === "video" && captionable;
  const submitLabel = () => {
    if (mode === "empty") return t("features.studio.create.submitEmpty");
    if (captioned) return t("features.studio.create.submit");
    return t("features.studio.create.withoutCaptions");
  };

  const submit = (withCaptions = captionable) => {
    if (!canSubmit) return;
    if (mode === "video" && pickedVideo) {
      onSubmitVideo(trimmedTitle, pickedVideo, withCaptions ? speech : null);
      return;
    }
    onSubmitEmpty({ title: trimmedTitle, width, height });
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={(next) => !pending && onOpenChange(next)}
      size="lg"
      title={t("features.studio.create.heading")}
      description={
        pending && mode === "video"
          ? t("features.studio.create.preparing")
          : mode === "video"
            ? t("features.studio.create.subtitle")
            : undefined
      }
      closeLabel={t("features.studio.close")}
      dismissible={!pending}
      footer={
        <>
          <Button
            variant="tinted"
            disabled={!canSubmit}
            loading={pending}
            onClick={() => submit()}
          >
            {captioned ? <SparklesIcon aria-hidden /> : null}
            {submitLabel()}
          </Button>
          {mode === "video" && pickedVideo && captionable && !pending ? (
            <Button
              variant="plain"
              className="text-muted-foreground"
              onClick={() => submit(false)}
            >
              {t("features.studio.create.withoutCaptions")}
            </Button>
          ) : null}
        </>
      }
    >
      <form
        className="flex flex-col gap-block"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {mode === "video" ? (
          <>
            <VideoStartPicker
              open={open && mode === "video"}
              disabled={pending}
              selected={pickedVideo}
              onSelect={(video, suggestedName) => {
                setPickedVideo(video);
                if (!titleEdited) {
                  setTitle(
                    videoTitleFromName(
                      suggestedName,
                      defaultTitle,
                      DESIGN_TITLE_MAX_LENGTH,
                    ),
                  );
                }
              }}
              onClear={() => setPickedVideo(null)}
            />
            {pickedVideo ? (
              <CreateCaptionOptions
                silent={silent}
                seconds={seconds}
                quota={quota}
                value={speech}
                onChange={setSpeech}
                disabled={pending}
                onLeave={() => onOpenChange(false)}
              />
            ) : null}
            {exceedsExportCap ? (
              <Typography variant="footnote" tone="warning" role="alert">
                {t("features.studio.create.exportCutWarning", {
                  length: formatLength(exportMaxSeconds),
                })}
              </Typography>
            ) : null}
            {pickedVideo?.kind === "gallery" ? (
              <Typography variant="footnote" tone="muted">
                {t(
                  seconds === 0
                    ? "features.studio.create.galleryUnknownNote"
                    : "features.studio.create.galleryAudioNote",
                )}
              </Typography>
            ) : null}
            {pickedVideo && !showRename ? (
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="self-start text-muted-foreground"
                onClick={() => setShowRename(true)}
              >
                <PencilIcon aria-hidden />
                {t("features.studio.create.renameToggle")}
              </Button>
            ) : null}
            {showRename ? (
              <Input
                size="sm"
                label={t("features.studio.create.titleLabel")}
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setTitleEdited(true);
                }}
                maxLength={DESIGN_TITLE_MAX_LENGTH}
                enterKeyHint="done"
                autoComplete="off"
                clearable
                onClear={() => {
                  setTitle("");
                  setTitleEdited(true);
                }}
                clearLabel={t("features.studio.create.clearTitle")}
              />
            ) : null}
            <Button
              type="button"
              variant="plain"
              size="sm"
              disabled={pending}
              className="self-start text-muted-foreground"
              onClick={() => setMode("empty")}
            >
              <LayoutGridIcon aria-hidden />
              {t("features.studio.create.startEmptyCanvas")}
            </Button>
          </>
        ) : (
          <>
            <Input
              size="sm"
              label={t("features.studio.create.titleLabel")}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setTitleEdited(true);
              }}
              maxLength={DESIGN_TITLE_MAX_LENGTH}
              enterKeyHint="done"
              autoComplete="off"
              clearable
              onClear={() => {
                setTitle("");
                setTitleEdited(true);
              }}
              clearLabel={t("features.studio.create.clearTitle")}
            />
            <SizePicker
              value={sizeId}
              onValueChange={setSizeId}
              customWidth={customWidth}
              customHeight={customHeight}
              onCustomWidthChange={setCustomWidth}
              onCustomHeightChange={setCustomHeight}
              customError={sizeId === CUSTOM_SIZE_ID && !sizeValid}
            />
            <Button
              type="button"
              variant="plain"
              size="sm"
              disabled={pending}
              className="self-start text-muted-foreground"
              onClick={() => setMode("video")}
            >
              {t("features.studio.create.backToVideoPick")}
            </Button>
          </>
        )}
      </form>
    </ResponsivePanel>
  );
}
