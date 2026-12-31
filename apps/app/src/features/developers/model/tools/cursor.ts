import { OPENAI_BASE_URL } from "./gateway";
import type { Tool } from "./types";

export const cursor: Tool = {
  label: "Cursor",
  group: "popular",
  terminals: [],
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model }) => ({
    kind: "fields",
    fields: [
      { label: "Override OpenAI Base URL", value: OPENAI_BASE_URL },
      { label: "OpenAI API Key", value: apiKey },
      { label: "Custom Model Name", value: model },
    ],
  }),
};
