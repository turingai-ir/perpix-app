import { useState } from "react";

import { DESIGN_TITLE_MAX_LENGTH, type NewDesign } from "../model/design";
import {
  DESIGN_SIZE_PRESETS,
  isValidSide,
  parseSide,
  videoTitleFromName,
} from "../model/design-sizes";
import {
  DEFAULT_SPEECH,
  type SpeechOptions,
} from "../objects/caption/caption-request";
import { quotaAllows } from "../objects/caption/quota/transcript-quota";
import { useTranscriptQuota } from "../objects/caption/quota/use-transcript-quota";
import type { PickedCreateVideo } from "./use-create-video-design";
import { useExportLimits } from "./use-export-limits";

export type CreateMode = "video" | "empty";

/** How long the video is; 0 when the gallery does not say, and then the editor checks it once it has the file. */
const videoSeconds = (video: PickedCreateVideo): number =>
  (video.kind === "local" ? video.probed.duration : video.meta?.duration) ?? 0;

const FIRST_SIZE = DESIGN_SIZE_PRESETS[0];

function resolveSubmitLabelKey(mode: CreateMode, captioned: boolean) {
  if (mode === "empty") return "features.studio.create.submitEmpty";
  if (captioned) return "features.studio.create.submit";
  return "features.studio.create.withoutCaptions";
}

function resolveDescriptionKey(mode: CreateMode, pending: boolean) {
  if (mode !== "video") return undefined;
  return pending
    ? "features.studio.create.preparing"
    : "features.studio.create.subtitle";
}

interface UseCreateDesignFormOptions {
  open: boolean;
  pending: boolean;
  defaultTitle: string;
  /** The video the panel opens with, for a user who comes from its own page. */
  startVideo?: PickedCreateVideo | null;
  onSubmitEmpty: (design: NewDesign) => void;
  onSubmitVideo: (
    title: string,
    video: PickedCreateVideo,
    speech: SpeechOptions | null,
  ) => void;
}

/**
 * Manages create-design form state, video selection/metadata/quota/export-cap
 * checks, reset-on-open behavior, and submission for video or empty designs.
 */
export function useCreateDesignForm({
  open,
  pending,
  defaultTitle,
  startVideo = null,
  onSubmitEmpty,
  onSubmitVideo,
}: UseCreateDesignFormOptions) {
  const [mode, setMode] = useState<CreateMode>("video");
  const [showRename, setShowRename] = useState(false);
  const [title, setTitle] = useState(defaultTitle);
  const [titleEdited, setTitleEdited] = useState(false);
  const [pickedVideo, setPickedVideo] = useState<PickedCreateVideo | null>(
    startVideo,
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
      setPickedVideo(startVideo);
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
  const exportCapWarningSeconds = exceedsExportCap ? exportMaxSeconds : null;

  // Whether the reason not to caption it is already on this panel; then the way on is without captions.
  const captionable = !silent && quotaAllows(quota, seconds);
  const captioned = mode === "video" && captionable;
  const submitLabelKey = resolveSubmitLabelKey(mode, captioned);
  const descriptionKey = resolveDescriptionKey(mode, pending);

  const selectVideo = (video: PickedCreateVideo, suggestedName: string) => {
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
  };

  const clearVideo = () => setPickedVideo(null);

  const changeTitle = (nextTitle: string) => {
    setTitle(nextTitle);
    setTitleEdited(true);
  };

  const clearTitle = () => {
    setTitle("");
    setTitleEdited(true);
  };

  const submit = (withCaptions = captionable) => {
    if (!canSubmit) return;
    if (mode === "video" && pickedVideo) {
      onSubmitVideo(trimmedTitle, pickedVideo, withCaptions ? speech : null);
      return;
    }
    onSubmitEmpty({ title: trimmedTitle, width, height });
  };

  return {
    mode,
    setMode,
    showRename,
    setShowRename,
    title,
    changeTitle,
    clearTitle,
    pickedVideo,
    selectVideo,
    clearVideo,
    speech,
    setSpeech,
    quota,
    sizeId,
    setSizeId,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    sizeValid,
    canSubmit,
    silent,
    seconds,
    exportCapWarningSeconds,
    captionable,
    captioned,
    submitLabelKey,
    descriptionKey,
    submit,
  };
}
