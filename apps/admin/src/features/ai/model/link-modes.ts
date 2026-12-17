import type { AiRegistryModelProviderLinkDetail } from "./types";

/**
 * Keys of `modes` that are not media modes: `_shared` holds settings common to every mode, and `llm` holds a
 * text model's upstream id, protocol and per-1M-token prices for the LLM gateway (the API never lists it as a
 * mode and refuses to switch it on).
 */
const RESERVED_KEYS = new Set(["_shared", "llm"]);

/** Modes the link can serve (keys of `modes`). */
export const servedModes = (
  link: Pick<AiRegistryModelProviderLinkDetail, "modes">,
): string[] => Object.keys(link.modes).filter((mode) => !RESERVED_KEYS.has(mode));

/** Served modes that are not switched on, so new requests for them are refused. */
export const switchedOffModes = (
  link: Pick<AiRegistryModelProviderLinkDetail, "modes" | "workflow_modes">,
): string[] => {
  const on = new Set(link.workflow_modes ?? []);
  return servedModes(link).filter((mode) => !on.has(mode));
};
