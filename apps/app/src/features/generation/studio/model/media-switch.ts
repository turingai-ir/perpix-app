import type { GenerationComposerIntent } from "../../model/conversation";
import type { StudioMedia } from "./templates";

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

/** What goes along when the user turns from photo to video or back. */
export function getSwitchParams(
  values: Readonly<Record<string, unknown>>,
): URLSearchParams {
  const params = new URLSearchParams();
  const images = new Set([
    ...strings(values.frame_images),
    ...strings(values.reference_images),
  ]);
  for (const image of images) params.append("image", image);
  const prompt = String(values.prompt ?? "").trim();
  if (prompt) params.set("prompt", prompt);
  return params;
}

/** The images of the address as a draft of this studio. The prompt has its own way in, so it survives a model without images. */
export function createSwitchIntent(
  media: StudioMedia,
  searchParams: URLSearchParams,
): GenerationComposerIntent | undefined {
  const images = searchParams
    .getAll("image")
    .map((id) => id.trim())
    .filter(Boolean);
  if (!images.length) return undefined;
  const id = crypto.randomUUID();
  if (media === "IMAGE") {
    return {
      id,
      config: { reference_images: images },
      requiredFields: ["reference_images"],
    };
  }
  if (images.length === 1) {
    return {
      id,
      config: { mode: "image_to_video", frame_images: images },
      requiredFields: ["frame_images"],
      fallbackImageField: "reference_images",
    };
  }
  return {
    id,
    config: { mode: "reference_to_video", reference_images: images },
    requiredFields: ["reference_images"],
  };
}
