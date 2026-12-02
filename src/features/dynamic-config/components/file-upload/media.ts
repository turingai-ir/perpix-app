import type { JsonSchemaProperty } from "@/features/dynamic-config/hooks/use-dynamic-config-form.ts";
import type { MediaPreviewType } from "@/features/media-uploader";

import type { DynamicConfigForm } from "../../model/field-types";

export type { MediaPreviewType };

export const DEFAULT_FILE_ACCEPT = ["image/jpeg", "image/png"] as const;

// Browsers label one format several ways; the gateway stores the first label of each.
const CONTENT_TYPE_LABELS: Record<string, string> = {
  "audio/mp3": "audio/mpeg",
  "audio/wave": "audio/wav",
  "audio/x-wav": "audio/wav",
  "audio/x-m4a": "audio/mp4",
};

function gatewayContentTypes(property?: JsonSchemaProperty) {
  return (
    property?.file_constraints?.content_types ??
    property?.items?.file_constraints?.content_types
  );
}

export function getAcceptList(property?: JsonSchemaProperty) {
  const accept = property?.["x-file"]?.accept?.length
    ? [...property["x-file"].accept]
    : [...DEFAULT_FILE_ACCEPT];
  const allowed = gatewayContentTypes(property);
  if (!allowed) return accept;
  // A file the gateway rejects must not be offered: it would fail only after the upload.
  return accept.filter((type) =>
    allowed.includes(CONTENT_TYPE_LABELS[type] ?? type),
  );
}

export function getPreviewType(
  acceptList: readonly string[],
): MediaPreviewType {
  if (acceptList.some((accept) => accept.startsWith("video/"))) {
    return "video";
  }

  if (acceptList.some((accept) => accept.startsWith("audio/"))) {
    return "audio";
  }

  return "image";
}

export function isListFileField(property?: JsonSchemaProperty) {
  return (
    property?.["x-file"]?.type === "list" ||
    property?.type === "array" ||
    (Array.isArray(property?.type) && property.type.includes("array"))
  );
}

export function clearTopLevelMediaConflicts(
  dynamicForm: DynamicConfigForm,
  fieldName: string,
) {
  if (fieldName === "frame_images") {
    dynamicForm.setValue("reference_images", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
    dynamicForm.setValue("reference_videos", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
    dynamicForm.setValue("input_video", undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    return;
  }

  if (fieldName === "reference_videos") {
    dynamicForm.setValue("frame_images", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
    dynamicForm.setValue("input_video", undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    return;
  }

  if (fieldName === "reference_images") {
    dynamicForm.setValue("frame_images", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
    return;
  }

  if (fieldName === "input_video") {
    dynamicForm.setValue("frame_images", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
    dynamicForm.setValue("reference_videos", [], {
      shouldDirty: true,
      shouldValidate: true,
    });
  }
}

export function clearElementMediaConflicts(
  dynamicForm: DynamicConfigForm,
  fieldName: string,
) {
  if (fieldName.endsWith(".videos")) {
    const parentPath = fieldName.slice(0, -".videos".length);

    setDynamicValue(dynamicForm, `${parentPath}.images`, []);
    setDynamicValue(dynamicForm, `${parentPath}.voices`, []);
    setDynamicValue(dynamicForm, `${parentPath}.frontal_image`, undefined);
    return;
  }

  if (fieldName.endsWith(".images") || fieldName.endsWith(".voices")) {
    const parentPath = fieldName
      .replace(/\.images$/, "")
      .replace(/\.voices$/, "");

    setDynamicValue(dynamicForm, `${parentPath}.videos`, []);
  }
}

function setDynamicValue(
  dynamicForm: DynamicConfigForm,
  fieldName: string,
  value: unknown,
) {
  dynamicForm.setValue(fieldName as never, value as never, {
    shouldDirty: true,
    shouldValidate: true,
  });
}
