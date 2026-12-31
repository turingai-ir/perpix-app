import type { AiRegistryModelProviderLinkDetail } from "./types";

type LinkModes = Pick<AiRegistryModelProviderLinkDetail, "modes">;

/** A link with `modes` serves image, video or audio generation. */
export const servesMedia = (links: readonly LinkModes[]): boolean =>
  links.some((link) => Object.keys(link.modes).length > 0);

/**
 * Whether the admin configures the model as an LLM (token prices) rather than a
 * media model (modes). Mirrors `_is_text_only_llm_model` in core-api.
 */
export function isLlmModel(
  model: {
    supported_outputs: readonly string[];
    modes_supported?: object | null;
  },
  links: readonly LinkModes[],
  hasPrice: boolean,
): boolean {
  if (servesMedia(links)) return false;
  if (hasPrice) return true;
  const outputs = model.supported_outputs;
  return (
    outputs.length === 1 &&
    outputs[0] === "TEXT" &&
    Object.keys(model.modes_supported ?? {}).length === 0
  );
}
