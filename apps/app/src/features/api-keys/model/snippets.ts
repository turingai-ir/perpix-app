export type ToolSnippetId =
  | "claude-code"
  | "codex"
  | "cursor"
  | "curl"
  | "anthropic-sdk"
  | "openai-sdk";

const RAW_GATEWAY_URL = (
  import.meta.env.VITE_LLM_GATEWAY_URL as string | undefined
)?.trim();

export const GATEWAY_BASE_URL = RAW_GATEWAY_URL
  ? RAW_GATEWAY_URL.replace(/\/+$/, "")
  : "https://<gateway-host>";

export const IS_GATEWAY_URL_CONFIGURED = Boolean(RAW_GATEWAY_URL);

export const OPENAI_BASE_URL = `${GATEWAY_BASE_URL}/v1`;

export interface ToolSnippetOption {
  id: ToolSnippetId;
  label: string;
  baseUrl: string;
}

export const TOOL_SNIPPET_OPTIONS: readonly ToolSnippetOption[] = [
  { id: "claude-code", label: "Claude Code", baseUrl: GATEWAY_BASE_URL },
  { id: "codex", label: "Codex CLI", baseUrl: OPENAI_BASE_URL },
  { id: "cursor", label: "Cursor / Cline / opencode", baseUrl: OPENAI_BASE_URL },
  { id: "curl", label: "curl", baseUrl: OPENAI_BASE_URL },
  { id: "anthropic-sdk", label: "Anthropic SDK", baseUrl: GATEWAY_BASE_URL },
  { id: "openai-sdk", label: "OpenAI SDK", baseUrl: OPENAI_BASE_URL },
];

export function buildToolSnippet(
  tool: ToolSnippetId,
  apiKey?: string,
  modelId?: string,
): string {
  const key = apiKey || "<YOUR_PERPIX_API_KEY>";
  const model = modelId || "claude-haiku-4-5";

  switch (tool) {
    case "claude-code":
      return [
        `export ANTHROPIC_BASE_URL=${GATEWAY_BASE_URL}`,
        `export ANTHROPIC_AUTH_TOKEN=${key}`,
        `export CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY=1`,
        `export ANTHROPIC_DEFAULT_SONNET_MODEL=${model}`,
        `export ANTHROPIC_DEFAULT_OPUS_MODEL=${model}`,
        `export ANTHROPIC_DEFAULT_HAIKU_MODEL=${model}`,
        `claude`,
      ].join("\n");
    case "codex":
      return [
        `# ~/.codex/config.toml`,
        `[model_providers.perpix]`,
        `name = "PerPix"`,
        `base_url = "${OPENAI_BASE_URL}"`,
        `wire_api = "responses"`,
        `env_key = "PERPIX_API_KEY"`,
        ``,
        `# Terminal`,
        `export PERPIX_API_KEY=${key}`,
        `codex --model ${model}`,
      ].join("\n");
    case "cursor":
      return [
        `Base URL: ${OPENAI_BASE_URL}`,
        `API Key:  ${key}`,
        `Model:    ${model}`,
        ``,
        `# List all models:`,
        `curl -H "Authorization: Bearer ${key}" ${OPENAI_BASE_URL}/models`,
      ].join("\n");
    case "curl":
      return [
        `curl ${OPENAI_BASE_URL}/chat/completions \\`,
        `  -H "Authorization: Bearer ${key}" \\`,
        `  -H "Content-Type: application/json" \\`,
        `  -d '{`,
        `    "model": "${model}",`,
        `    "messages": [{ "role": "user", "content": "Hello! Reply briefly." }]`,
        `  }'`,
      ].join("\n");
    case "anthropic-sdk":
      return [
        `import Anthropic from "@anthropic-ai/sdk";`,
        ``,
        `const client = new Anthropic({`,
        `  baseURL: "${GATEWAY_BASE_URL}",`,
        `  apiKey: "${key}",`,
        `});`,
        ``,
        `const message = await client.messages.create({`,
        `  model: "${model}",`,
        `  max_tokens: 256,`,
        `  messages: [{ role: "user", content: "Hello from PerPix!" }],`,
        `});`,
      ].join("\n");
    case "openai-sdk":
      return [
        `import OpenAI from "openai";`,
        ``,
        `const client = new OpenAI({`,
        `  baseURL: "${OPENAI_BASE_URL}",`,
        `  apiKey: "${key}",`,
        `});`,
        ``,
        `const completion = await client.chat.completions.create({`,
        `  model: "${model}",`,
        `  messages: [{ role: "user", content: "Hello from PerPix!" }],`,
        `});`,
      ].join("\n");
  }
}
