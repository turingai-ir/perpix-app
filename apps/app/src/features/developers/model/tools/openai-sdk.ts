import { OPENAI_BASE_URL } from "./gateway";
import type { Tool } from "./types";

export const openaiSdk: Tool = {
  label: "OpenAI SDK",
  group: "code",
  terminals: [],
  tips: [],
  setup: ({ apiKey, model }) => ({
    kind: "text",
    text: [
      `import OpenAI from "openai";`,
      ``,
      `const client = new OpenAI({`,
      `  baseURL: "${OPENAI_BASE_URL}",`,
      `  apiKey: "${apiKey}",`,
      `});`,
      ``,
      `const completion = await client.chat.completions.create({`,
      `  model: "${model}",`,
      `  messages: [{ role: "user", content: "Hello from PerPix!" }],`,
      `});`,
    ].join("\n"),
  }),
};
