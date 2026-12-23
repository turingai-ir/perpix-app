import { GATEWAY_BASE_URL } from "./gateway";
import { saveAndRun } from "./terminal";
import { BOTH_TERMINALS, type Tool } from "./types";

export const claudeCode: Tool = {
  label: "Claude Code",
  group: "popular",
  terminals: BOTH_TERMINALS,
  usesFastModel: true,
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model, fastModel, terminal }) =>
    saveAndRun({
      terminal,
      folder: ".claude",
      fileName: "perpix.json",
      content: JSON.stringify(
        {
          env: {
            ANTHROPIC_BASE_URL: GATEWAY_BASE_URL,
            ANTHROPIC_AUTH_TOKEN: apiKey,
            ANTHROPIC_API_KEY: "",
            CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY: "1",
            ANTHROPIC_DEFAULT_SONNET_MODEL: model,
            ANTHROPIC_DEFAULT_OPUS_MODEL: model,
            ANTHROPIC_DEFAULT_HAIKU_MODEL: fastModel,
          },
        },
        null,
        2,
      ),
      run: (file) => `claude --settings ${file}`,
    }),
};
