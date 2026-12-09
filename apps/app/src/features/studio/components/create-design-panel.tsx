import { useState } from "react";
import {
  LayoutGridIcon,
  PencilIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/shared/hooks";
import type { PickedCreateVideo } from "../hooks/use-create-video-design";
import { DESIGN_TITLE_MAX_LENGTH, type NewDesign } from "../model/design";
import {
  CUSTOM_SIZE_ID,
  DESIGN_SIZE_PRESETS,
  isValidSide,
  parseSide,
  videoTitleFromName,
} from "../model/design-sizes";
import { ResponsivePanel } from "./responsive-panel";
import { SizePicker } from "./size-picker";
import { VideoStartPicker } from "./video-start-picker";

type CreateMode = "video" | "empty";

interface CreateDesignPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  onSubmitEmpty: (design: NewDesign) => void;
  onSubmitVideo: (title: string, video: PickedCreateVideo) => void;
}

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

  const submit = () => {
    if (!canSubmit) return;
    if (mode === "video" && pickedVideo) {
      onSubmitVideo(trimmedTitle, pickedVideo);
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
        <Button
          variant="brand"
          disabled={!canSubmit}
          loading={pending}
          onClick={submit}
        >
          <SparklesIcon aria-hidden />
          {t("features.studio.create.submit")}
        </Button>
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
