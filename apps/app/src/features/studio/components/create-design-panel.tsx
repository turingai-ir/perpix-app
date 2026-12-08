import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@perpix/ui/components/tabs";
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

/** Starts a new design either from a video (canvas sized to match) or from an empty canvas preset. */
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
  const [title, setTitle] = useState(defaultTitle);
  const [titleEdited, setTitleEdited] = useState(false);
  const [pickedVideo, setPickedVideo] = useState<PickedCreateVideo | null>(
    null,
  );
  const [sizeId, setSizeId] = useState(FIRST_SIZE.id);
  const [customWidth, setCustomWidth] = useState(String(FIRST_SIZE.width));
  const [customHeight, setCustomHeight] = useState(String(FIRST_SIZE.height));

  // Reset cleanly while rendering when opening so the sheet/dialog preserves its enter animation.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setMode("video");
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
          : undefined
      }
      closeLabel={t("features.studio.close")}
      dismissible={!pending}
      footer={
        <Button
          variant="tinted"
          disabled={!canSubmit}
          loading={pending}
          onClick={submit}
        >
          {t("features.studio.create.submit")}
        </Button>
      }
    >
      <form
        className="flex flex-col gap-section"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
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

        <Tabs
          value={mode}
          onValueChange={(next) => setMode(next as CreateMode)}
        >
          <TabsList variant="segmented">
            <TabsTrigger value="video">
              {t("features.studio.create.fromVideoTab")}
            </TabsTrigger>
            <TabsTrigger value="empty">
              {t("features.studio.create.emptyTab")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="video">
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
          </TabsContent>

          <TabsContent value="empty">
            <SizePicker
              value={sizeId}
              onValueChange={setSizeId}
              customWidth={customWidth}
              customHeight={customHeight}
              onCustomWidthChange={setCustomWidth}
              onCustomHeightChange={setCustomHeight}
              customError={sizeId === CUSTOM_SIZE_ID && !sizeValid}
            />
          </TabsContent>
        </Tabs>
      </form>
    </ResponsivePanel>
  );
}
