import { useEffect, useRef } from "react";

import {
  getAcceptList,
  getPreviewType,
  isListFileField,
  type DynamicConfigForm,
} from "../../dynamic-config";
import type { GenerationComposerIntent } from "../model/conversation";
import type { useModel } from "./use-model";
import { findPlaceholder } from "../studio/model/templates";
import { withInferredMode } from "../model/retry-config";

const strings = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

/** The field that takes the video to extend or edit: one made for a single video, else a list of videos. */
export function findSourceVideoField(
  properties: DynamicConfigForm["properties"],
): string | undefined {
  const fields = Object.entries(properties)
    .filter(([, property]) => {
      const accept = getAcceptList(property);
      return accept.length > 0 && getPreviewType(accept) === "video";
    })
    .map(([name]) => name);
  return fields.find((name) => !isListFileField(properties[name])) ?? fields[0];
}

export function useGenerationComposerIntent({
  dynamicForm,
  intent,
  model,
  onApplied,
}: {
  dynamicForm: DynamicConfigForm;
  intent?: GenerationComposerIntent;
  model: ReturnType<typeof useModel>;
  onApplied?: (intentId: string) => void;
}) {
  const appliedIntentRef = useRef<string | undefined>(undefined);
  const switchedIntentRef = useRef<string | undefined>(undefined);
  const requestedReferences = strings(intent?.config.reference_images);
  const currentReferences = strings(dynamicForm.watch("reference_images"));
  const referenceLimit = dynamicForm.properties.reference_images?.maxItems;
  const limitExceeded = Boolean(
    intent?.mergeReferences &&
    typeof referenceLimit === "number" &&
    new Set([...currentReferences, ...requestedReferences]).size >
      referenceLimit,
  );
  const requiredMode = intent?.requiredModes?.find((mode) =>
    dynamicForm.getFieldMeta("mode")?.options?.includes(mode),
  );
  const requiredFieldMissing = Boolean(
    intent &&
    (!intent.modelUuid || intent.modelUuid === model.currentModel) &&
    dynamicForm.isReady &&
    (intent.requiredFields?.some(
      (fieldName) =>
        !dynamicForm.properties[fieldName] &&
        !(
          intent.fallbackImageField &&
          dynamicForm.properties[intent.fallbackImageField]
        ),
    ) ||
      (intent.requiredModes && !requiredMode) ||
      (intent.sourceVideoId && !findSourceVideoField(dynamicForm.properties))),
  );

  useEffect(() => {
    if (
      !intent ||
      appliedIntentRef.current === intent.id ||
      !dynamicForm.isReady
    )
      return;
    if (intent.modelUuid && intent.modelUuid !== model.currentModel) {
      const models = model.modelsListState.data;
      if (!models) return;
      const isAvailable = models.some(({ uuid }) => uuid === intent.modelUuid);
      // Switch at most once; an unavailable model would otherwise be
      // re-selected on every render and lock the model picker.
      if (isAvailable && switchedIntentRef.current !== intent.id) {
        switchedIntentRef.current = intent.id;
        model.setCurrentModel(intent.modelUuid);
        return;
      }
    }
    if (
      model.currentModel &&
      model.modelState.data?.uuid !== model.currentModel
    )
      return;
    if (requiredFieldMissing || limitExceeded) return;

    const requested = intent.replace
      ? withInferredMode(intent.config, dynamicForm.configSchema)
      : intent.config;
    const config = requiredMode
      ? { ...requested, mode: requiredMode }
      : requested;
    const modeOptions = dynamicForm.getFieldMeta("mode")?.options;
    const rawEntries = Object.entries(config).flatMap(
      ([fieldName, nextValue]): Array<[string, unknown]> => {
        if (fieldName === "mode") {
          if (!dynamicForm.properties.mode) return [];
          if (
            modeOptions?.length &&
            typeof nextValue === "string" &&
            !modeOptions.includes(nextValue)
          ) {
            return [];
          }
          return [[fieldName, nextValue]];
        }
        if (dynamicForm.properties[fieldName]) {
          // A ratio or size this model does not offer would only fail the form.
          const options = dynamicForm.getFieldMeta(fieldName)?.options;
          const isKnown =
            !options?.length ||
            Array.isArray(nextValue) ||
            options.some((option) => Object.is(option, nextValue));
          return isKnown ? [[fieldName, nextValue]] : [];
        }
        if (
          intent.fallbackImageField &&
          (fieldName === "frame_images" || fieldName === "reference_images") &&
          dynamicForm.properties[intent.fallbackImageField]
        ) {
          return [[intent.fallbackImageField, nextValue]];
        }
        return [];
      },
    );
    const entries = rawEntries
      // Mode first, so the fields it reveals accept their values.
      .sort(([left]) => (left === "mode" ? -1 : 0));
    const videoField = intent.sourceVideoId
      ? findSourceVideoField(dynamicForm.properties)
      : undefined;
    if (videoField) {
      entries.push([
        videoField,
        isListFileField(dynamicForm.properties[videoField])
          ? [intent.sourceVideoId]
          : intent.sourceVideoId,
      ]);
    }
    if (!entries.length) return;
    if (intent.replace) {
      // A restored request replaces the draft: inputs it did not use (e.g.
      // references in a text-only request) must not leak into it.
      const provided = new Set(entries.map(([fieldName]) => fieldName));
      for (const [fieldName, property] of Object.entries(
        dynamicForm.properties,
      )) {
        if (provided.has(fieldName)) continue;
        const isArray = [property.type].flat().includes("array");
        const emptyValue = isArray ? [] : undefined;
        dynamicForm.setValue(fieldName, property.default ?? emptyValue, {
          shouldDirty: true,
        });
      }
    }
    for (const [fieldName, nextValue] of entries) {
      const value =
        intent.mergeReferences && fieldName === "reference_images"
          ? [
              ...new Set([
                ...strings(dynamicForm.getValues(fieldName)),
                ...requestedReferences,
              ]),
            ]
          : nextValue;
      dynamicForm.setValue(fieldName, value, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    }
    appliedIntentRef.current = intent.id;
    onApplied?.(intent.id);
    requestAnimationFrame(() => {
      dynamicForm.form.setFocus("prompt");
      const input = document.activeElement;
      if (!(input instanceof HTMLTextAreaElement)) return;
      const blank = findPlaceholder(input.value);
      if (blank) input.setSelectionRange(blank.start, blank.end);
    });
  }, [
    dynamicForm,
    intent,
    limitExceeded,
    model,
    onApplied,
    requestedReferences,
    requiredFieldMissing,
    requiredMode,
  ]);

  return {
    isBlocked: requiredFieldMissing || limitExceeded,
    /** The model has the field, there is just no room left in it. */
    isFull: limitExceeded && !requiredFieldMissing,
  };
}
