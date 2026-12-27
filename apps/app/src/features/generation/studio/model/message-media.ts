import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import type { StudioMedia } from "./templates";

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is string => typeof item === "string" && item.length > 0,
      )
    : [];

type Config = Readonly<Record<string, unknown>> | null | undefined;

/** The files a message brought back. */
export const getOutputFiles = (
  media: StudioMedia,
  message: Pick<SchemaAiTaskMessageResponse, "ai_model_config">,
): string[] =>
  strings(
    message.ai_model_config?.[
      media === "IMAGE" ? "images_generated" : "videos_generated"
    ],
  );

/** The pictures a request started from, each once. */
export const getReferenceImages = (config: Config): string[] => [
  ...new Set([
    ...strings(config?.frame_images),
    ...strings(config?.reference_images),
  ]),
];
