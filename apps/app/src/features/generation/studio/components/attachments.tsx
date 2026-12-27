import { useFormState } from "react-hook-form";

import {
  clearTopLevelMediaConflicts,
  DynamicConfigFileField,
} from "@/features/dynamic-config";
import { normalizeMediaIds } from "@/features/media-uploader";
import { useAppTranslate } from "@/shared/hooks";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import { useStudioAttachments } from "../hooks/use-studio-attachments";
import type { StudioMedia } from "../model/templates";

const MAX_REFERENCE_IMAGES = 5;

/** The files the request starts from. With none added, each field is one small button among the chips. */
export function StudioAttachments({
  media,
  studio,
}: {
  media: StudioMedia;
  studio: ReturnType<typeof useGenerationPromptBox>;
}) {
  const { t } = useAppTranslate();
  const { dynamicForm, isFormBusy, model } = studio;
  const { errors } = useFormState({ control: dynamicForm.control });
  const { fields, reportUpload } = useStudioAttachments(media, studio);
  if (!fields.length) return null;

  const isImage = media === "IMAGE";
  return (
    <div
      className="flex max-w-full min-w-0 flex-wrap items-start gap-group"
      data-generation-attachments
      data-generation-mode={String(dynamicForm.watch("mode") ?? "")}
    >
      {fields.map((name) => {
        const meta = dynamicForm.getFieldMeta(name);
        if (!meta) return null;
        const label = isImage
          ? t("pages.generation.image.studio.reference.title")
          : t(`common.dynamicConfig.fields.${name}`, {
              defaultValue: meta.title ?? name,
            });
        const hasFiles = normalizeMediaIds(dynamicForm.watch(name)).length > 0;
        const error = errors[name]?.message;
        const showsLabel = !isImage && (fields.length > 1 || meta.required);
        return (
          <div
            key={name}
            role="group"
            aria-label={label}
            data-required={meta.required || undefined}
            className={
              hasFiles
                ? "flex w-full min-w-0 flex-col gap-1"
                : "flex min-w-0 flex-col gap-1"
            }
          >
            {showsLabel ? (
              <span className="flex items-center gap-1 text-caption text-muted-foreground">
                {label}
                {meta.required ? (
                  <span className="text-primary">
                    {t("pages.generation.video.studio.required")}
                  </span>
                ) : null}
              </span>
            ) : null}
            <DynamicConfigFileField
              dynamicForm={dynamicForm}
              fieldName={name}
              property={meta.property}
              label={label}
              compact
              disabled={isFormBusy}
              maxItemsOverride={isImage ? MAX_REFERENCE_IMAGES : undefined}
              requestId={
                isImage ? "image_generation" : `video_${model.currentModel}`
              }
              pasteFromParentForm={isImage}
              onUploadingChange={(value) => reportUpload(name, value)}
              onValueChange={() =>
                clearTopLevelMediaConflicts(dynamicForm, name)
              }
            />
            {typeof error === "string" ? (
              <p role="alert" className="text-caption text-destructive">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
