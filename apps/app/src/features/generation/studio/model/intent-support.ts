import { getAcceptList, getPreviewType } from "@/features/dynamic-config";
import type { GenerationComposerIntent } from "../../model/conversation";
import { getModelDynamicConfig } from "../../model/model-dynamic-config";

/** Whether a model, as the registry describes it, can take over what the user asked for. */
export function supportsIntent(
  modelDetail: unknown,
  intent: GenerationComposerIntent,
): boolean {
  const properties =
    getModelDynamicConfig(modelDetail).configSchema?.properties;
  if (!properties) return false;
  const modes = properties.mode?.enum ?? [];
  const hasMode =
    !intent.requiredModes ||
    intent.requiredModes.some((mode) => modes.includes(mode));
  const hasFields = (intent.requiredFields ?? []).every(
    (name) =>
      properties[name] ||
      (intent.fallbackImageField && properties[intent.fallbackImageField]),
  );
  const hasVideoField =
    !intent.sourceVideoId ||
    Object.values(properties).some((property) => {
      const accept = getAcceptList(property);
      return accept.length > 0 && getPreviewType(accept) === "video";
    });
  return hasMode && hasFields && hasVideoField;
}
