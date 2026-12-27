import type { SchemaAiRegistryModelSummary } from "@/shared/api";
import { getModelStrength } from "../../image/model/model-strength";
import type { StudioMedia } from "./templates";

const VIDEO_KEY = "pages.generation.video.studio.modelDescriptions";

/** The one line that tells a model from the others; `undefined` when we know nothing particular about it. */
export function getModelDescriptionKey(
  media: StudioMedia,
  model: SchemaAiRegistryModelSummary,
): string | undefined {
  if (media === "IMAGE") {
    const strength = getModelStrength(
      model.description,
      model.name,
      model.display_name,
    );
    return `pages.generation.image.studio.modelStrengths.${strength}`;
  }
  const name = (model.display_name || model.name).toLocaleLowerCase();
  if (name.includes("grok"))
    return `${VIDEO_KEY}.${name.includes("1.5") ? "grokCompact" : "grok"}`;
  const known = ["wan", "seedance", "aleph", "kling"].find((key) =>
    name.includes(key),
  );
  return known ? `${VIDEO_KEY}.${known}` : undefined;
}
