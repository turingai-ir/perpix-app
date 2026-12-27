import { useCallback, useEffect, useState } from "react";

import { normalizeMediaIds } from "@/features/media-uploader";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import type { StudioMedia } from "../model/templates";

const TEXT_MODE = "text_to_image";
const IMAGE_MODE = "image_to_image";
const REFERENCES = "reference_images";

/**
 * The file fields that belong in the composer, and whether one of them is still uploading: nothing is sent until
 * every file is there. In the image studio a reference is also what turns "from words" into "from a picture".
 */
export function useStudioAttachments(
  media: StudioMedia,
  studio: ReturnType<typeof useGenerationPromptBox>,
) {
  const { dynamicForm, setIsUploadingMedia } = studio;
  const [uploads, setUploads] = useState<Record<string, boolean>>({});
  const modes = dynamicForm.getFieldMeta("mode")?.options ?? [];
  const hasAutomaticMode =
    media === "IMAGE" &&
    modes.includes(TEXT_MODE) &&
    modes.includes(IMAGE_MODE);
  const hasReference =
    normalizeMediaIds(dynamicForm.watch(REFERENCES)).length > 0;

  useEffect(() => {
    if (!hasAutomaticMode) return;
    const mode = hasReference ? IMAGE_MODE : TEXT_MODE;
    if (dynamicForm.getValues("mode") === mode) return;
    dynamicForm.setValue("mode", mode, {
      shouldDirty: true,
      shouldTouch: false,
      shouldValidate: true,
    });
  }, [dynamicForm, hasAutomaticMode, hasReference]);

  const fields = dynamicForm.orderedFieldNames.filter((name) => {
    const type = dynamicForm.getFieldMeta(name)?.inputType;
    if (media === "IMAGE") {
      return (
        name === REFERENCES &&
        (hasAutomaticMode || dynamicForm.isFieldVisible(name))
      );
    }
    return (
      dynamicForm.isFieldVisible(name) &&
      (type === "file" || type === "file-list")
    );
  });

  const reportUpload = useCallback((name: string, uploading: boolean) => {
    setUploads((current) =>
      current[name] === uploading ? current : { ...current, [name]: uploading },
    );
  }, []);
  const uploading = fields.some((name) => uploads[name]);
  useEffect(() => {
    setIsUploadingMedia(uploading);
  }, [uploading, setIsUploadingMedia]);
  useEffect(() => () => setIsUploadingMedia(false), [setIsUploadingMedia]);

  return { fields, reportUpload };
}
