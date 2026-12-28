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
import { useContentGoal } from "../hooks/use-content-goal";
import { useCreateDesignForm } from "../hooks/use-create-design-form";
import type { PickedCreateVideo } from "../hooks/use-create-video-design";
import { DESIGN_TITLE_MAX_LENGTH, type NewDesign } from "../model/design";
import { CUSTOM_SIZE_ID } from "../model/design-sizes";
import { CreateCaptionOptions } from "../objects/caption/create-caption-options";
import type { SpeechOptions } from "../objects/caption/caption-request";
import { ContentGoalPicker } from "./content-goal-picker";
import { ResponsivePanel } from "./responsive-panel";
import { SizePicker } from "./size-picker";
import { VideoStartPicker } from "./video-start-picker";

interface CreateDesignPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  startVideo?: PickedCreateVideo | null;
  onSubmitEmpty: (design: NewDesign) => void;
  /** `speech` is how to make its captions right away, or null to open it without them. */
  onSubmitVideo: (
    title: string,
    video: PickedCreateVideo,
    speech: SpeechOptions | null,
  ) => void;
}

/** Starts a new project directly from a video (auto-named, auto-sized), with empty canvas as a secondary path. */
export function CreateDesignPanel({
  open,
  onOpenChange,
  pending,
  startVideo,
  onSubmitEmpty,
  onSubmitVideo,
}: CreateDesignPanelProps) {
  const { t } = useAppTranslate();
  const defaultTitle = t("features.studio.create.defaultTitle");
  const { chosen: contentGoal, setGoal: setContentGoal } = useContentGoal();
  const form = useCreateDesignForm({
    open,
    pending,
    defaultTitle,
    startVideo,
    onSubmitEmpty,
    onSubmitVideo,
  });

  const showSkipCaption =
    form.mode === "video" &&
    form.pickedVideo !== null &&
    form.captionable &&
    !pending;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={(next) => !pending && onOpenChange(next)}
      size="lg"
      title={t("features.studio.create.heading")}
      description={form.descriptionKey ? t(form.descriptionKey) : undefined}
      closeLabel={t("features.studio.close")}
      dismissible={!pending}
      footer={
        <>
          <Button
            variant="tinted"
            disabled={!form.canSubmit}
            loading={pending}
            onClick={() => form.submit()}
          >
            {form.captioned ? <SparklesIcon aria-hidden /> : null}
            {t(form.submitLabelKey)}
          </Button>
          {showSkipCaption ? (
            <Button
              variant="plain"
              className="text-muted-foreground"
              onClick={() => form.submit(false)}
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
          form.submit();
        }}
      >
        {contentGoal === null ? (
          <section className="rounded-card glass-flat p-inset">
            <ContentGoalPicker
              value={contentGoal}
              onChange={setContentGoal}
              disabled={pending}
            />
          </section>
        ) : null}
        {form.mode === "video" ? (
          <>
            <VideoStartPicker
              open={open && form.mode === "video"}
              disabled={pending}
              selected={form.pickedVideo}
              onSelect={form.selectVideo}
              onClear={form.clearVideo}
            />
            {form.pickedVideo ? (
              <CreateCaptionOptions
                silent={form.silent}
                seconds={form.seconds}
                quota={form.quota}
                value={form.speech}
                onChange={form.setSpeech}
                disabled={pending}
                onLeave={() => onOpenChange(false)}
              />
            ) : null}
            {form.exportCapWarningSeconds !== null ? (
              <Typography variant="footnote" tone="warning" role="alert">
                {t("features.studio.create.exportCutWarning", {
                  length: formatLength(form.exportCapWarningSeconds),
                })}
              </Typography>
            ) : null}
            {form.pickedVideo?.kind === "gallery" ? (
              <Typography variant="footnote" tone="muted">
                {t(
                  form.seconds === 0
                    ? "features.studio.create.galleryUnknownNote"
                    : "features.studio.create.galleryAudioNote",
                )}
              </Typography>
            ) : null}
            {form.pickedVideo && !form.showRename ? (
              <Button
                type="button"
                variant="plain"
                size="sm"
                className="self-start text-muted-foreground"
                onClick={() => form.setShowRename(true)}
              >
                <PencilIcon aria-hidden />
                {t("features.studio.create.renameToggle")}
              </Button>
            ) : null}
            {form.showRename ? (
              <Input
                size="sm"
                label={t("features.studio.create.titleLabel")}
                value={form.title}
                onChange={(event) => form.changeTitle(event.target.value)}
                maxLength={DESIGN_TITLE_MAX_LENGTH}
                enterKeyHint="done"
                autoComplete="off"
                clearable
                onClear={form.clearTitle}
                clearLabel={t("features.studio.create.clearTitle")}
              />
            ) : null}
            <Button
              type="button"
              variant="plain"
              size="sm"
              disabled={pending}
              className="self-start text-muted-foreground"
              onClick={() => form.setMode("empty")}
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
              value={form.title}
              onChange={(event) => form.changeTitle(event.target.value)}
              maxLength={DESIGN_TITLE_MAX_LENGTH}
              enterKeyHint="done"
              autoComplete="off"
              clearable
              onClear={form.clearTitle}
              clearLabel={t("features.studio.create.clearTitle")}
            />
            <SizePicker
              value={form.sizeId}
              onValueChange={form.setSizeId}
              customWidth={form.customWidth}
              customHeight={form.customHeight}
              onCustomWidthChange={form.setCustomWidth}
              onCustomHeightChange={form.setCustomHeight}
              customError={form.sizeId === CUSTOM_SIZE_ID && !form.sizeValid}
            />
            <Button
              type="button"
              variant="plain"
              size="sm"
              disabled={pending}
              className="self-start text-muted-foreground"
              onClick={() => form.setMode("video")}
            >
              {t("features.studio.create.backToVideoPick")}
            </Button>
          </>
        )}
      </form>
    </ResponsivePanel>
  );
}
