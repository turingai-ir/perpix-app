import { GATEWAY_BASE_URL } from "./gateway";
import { BOTH_TERMINALS, type Tool } from "./types";

export const goose: Tool = {
  label: "Goose",
  group: "other",
  terminals: BOTH_TERMINALS,
  tips: ["tip1", "tip2"],
  setup: ({ apiKey, model, terminal }) => {
    const variables = [
      ["GOOSE_PROVIDER", "anthropic"],
      ["ANTHROPIC_HOST", GATEWAY_BASE_URL],
      ["ANTHROPIC_API_KEY", apiKey],
      ["GOOSE_MODEL", model],
    ];
    const lines = variables.map(([name, value]) =>
      terminal === "powershell"
        ? `$env:${name} = "${value}"`
        : `export ${name}=${value}`,
    );
    return { kind: "text", text: [...lines, "goose session"].join("\n") };
  },
};
