import { GATEWAY_BASE_URL } from "./gateway";
import type { Tool } from "./types";

export const anthropicSdk: Tool = {
  label: "Anthropic SDK",
  group: "code",
  terminals: [],
  tips: [],
  setup: ({ apiKey, model }) => ({
    kind: "text",
    text: [
      `import Anthropic from "@anthropic-ai/sdk";`,
      ``,
      `const client = new Anthropic({`,
      `  baseURL: "${GATEWAY_BASE_URL}",`,
      `  apiKey: "${apiKey}",`,
      `});`,
      ``,
      `const message = await client.messages.create({`,
      `  model: "${model}",`,
      `  max_tokens: 256,`,
      `  messages: [{ role: "user", content: "Hello from PerPix!" }],`,
      `});`,
    ].join("\n"),
  }),
};
