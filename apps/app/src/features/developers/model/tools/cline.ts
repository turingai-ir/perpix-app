import { OPENAI_BASE_URL } from "./gateway";
import type { Tool } from "./types";

export const cline: Tool = {
  label: "Cline",
  group: "popular",
  terminals: [],
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model }) => ({
    kind: "fields",
    fields: [
      { label: "Base URL", value: OPENAI_BASE_URL },
      { label: "API Key", value: apiKey },
      { label: "Model ID", value: model },
    ],
  }),
};
