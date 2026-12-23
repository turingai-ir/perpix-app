import { GATEWAY_BASE_URL, OPENAI_BASE_URL } from "./gateway";
import type { Tool } from "./types";

export const generic: Tool = {
  label: "OpenAI / Anthropic",
  group: "other",
  terminals: [],
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model }) => ({
    kind: "fields",
    fields: [
      { label: "Base URL (OpenAI)", value: OPENAI_BASE_URL },
      { label: "Base URL (Anthropic)", value: GATEWAY_BASE_URL },
      { label: "API Key", value: apiKey },
      { label: "Model ID", value: model },
    ],
  }),
};
