import { OPENAI_BASE_URL } from "./gateway";
import { saveAndRun } from "./terminal";
import { BOTH_TERMINALS, type Tool } from "./types";

export const codex: Tool = {
  label: "Codex CLI",
  group: "popular",
  terminals: BOTH_TERMINALS,
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model, terminal }) =>
    saveAndRun({
      terminal,
      folder: ".codex",
      fileName: "perpix.config.toml",
      // Without its own provider Codex keeps talking to OpenAI.
      content: [
        `model = "${model}"`,
        `model_provider = "perpix"`,
        ``,
        `[model_providers.perpix]`,
        `name = "PerPix"`,
        `base_url = "${OPENAI_BASE_URL}"`,
        `wire_api = "responses"`,
        `http_headers = { Authorization = "Bearer ${apiKey}" }`,
      ].join("\n"),
      run: () => "codex --profile perpix",
    }),
};
