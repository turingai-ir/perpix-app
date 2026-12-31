import { OPENAI_BASE_URL } from "./gateway";
import { saveAndRun } from "./terminal";
import { BOTH_TERMINALS, type Tool } from "./types";

export const opencode: Tool = {
  label: "opencode",
  group: "other",
  terminals: BOTH_TERMINALS,
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model, terminal }) =>
    saveAndRun({
      terminal,
      folder: ".config/opencode",
      fileName: "perpix.json",
      content: JSON.stringify(
        {
          $schema: "https://opencode.ai/config.json",
          model: `perpix/${model}`,
          provider: {
            perpix: {
              npm: "@ai-sdk/openai-compatible",
              name: "PerPix",
              options: { baseURL: OPENAI_BASE_URL, apiKey },
              models: { [model]: { name: model } },
            },
          },
        },
        null,
        2,
      ),
      run: (file) =>
        terminal === "powershell"
          ? `$env:OPENCODE_CONFIG = ${file}; opencode`
          : `OPENCODE_CONFIG=${file} opencode`,
    }),
};
