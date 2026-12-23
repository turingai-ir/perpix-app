export type ToolSnippetId =
  | "claude-code"
  | "codex"
  | "cursor"
  | "cline"
  | "opencode"
  | "goose"
  | "generic"
  | "curl"
  | "anthropic-sdk"
  | "openai-sdk";

export type ToolCategory = "agent" | "sdk";

export type ShellKind = "bash" | "powershell" | "config";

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
  category: ToolCategory;
  kindLabel: string;
  baseUrl: string;
  configPath?: string;
  shells: readonly ShellKind[];
  hasTroubleshooting?: boolean;
}

export const TOOL_SNIPPET_OPTIONS: readonly ToolSnippetOption[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    category: "agent",
    kindLabel: "CLI",
    baseUrl: GATEWAY_BASE_URL,
    configPath: "~/.claude/settings.json",
    shells: ["bash", "powershell", "config"],
    hasTroubleshooting: true,
  },
  {
    id: "codex",
    label: "Codex CLI",
    category: "agent",
    kindLabel: "CLI",
    baseUrl: OPENAI_BASE_URL,
    shells: ["bash", "powershell"],
    hasTroubleshooting: true,
  },
  {
    id: "cursor",
    label: "Cursor",
    category: "agent",
    kindLabel: "IDE",
    baseUrl: OPENAI_BASE_URL,
    configPath: "Settings → Models",
    shells: ["config"],
    hasTroubleshooting: true,
  },
  {
    id: "cline",
    label: "Cline",
    category: "agent",
    kindLabel: "VS Code",
    baseUrl: OPENAI_BASE_URL,
    configPath: "Cline Settings → API Provider",
    shells: ["config"],
    hasTroubleshooting: true,
  },
  {
    id: "opencode",
    label: "opencode",
    category: "agent",
    kindLabel: "CLI",
    baseUrl: OPENAI_BASE_URL,
    configPath: "~/.config/opencode/opencode.json",
    shells: ["bash", "powershell", "config"],
    hasTroubleshooting: true,
  },
  {
    id: "goose",
    label: "Goose",
    category: "agent",
    kindLabel: "CLI / Desktop",
    baseUrl: GATEWAY_BASE_URL,
    shells: ["bash", "powershell"],
    hasTroubleshooting: true,
  },
  {
    id: "generic",
    label: "OpenAI / Anthropic",
    category: "agent",
    kindLabel: "Compatible",
    baseUrl: OPENAI_BASE_URL,
    shells: ["config"],
    hasTroubleshooting: true,
  },
  {
    id: "curl",
    label: "curl",
    category: "sdk",
    kindLabel: "HTTP",
    baseUrl: OPENAI_BASE_URL,
    shells: ["bash", "powershell"],
  },
  {
    id: "anthropic-sdk",
    label: "Anthropic SDK",
    category: "sdk",
    kindLabel: "TS / JS",
    baseUrl: GATEWAY_BASE_URL,
    shells: ["config"],
  },
  {
    id: "openai-sdk",
    label: "OpenAI SDK",
    category: "sdk",
    kindLabel: "TS / JS",
    baseUrl: OPENAI_BASE_URL,
    shells: ["config"],
  },
];

export function getToolOption(tool: ToolSnippetId): ToolSnippetOption {
  return (
    TOOL_SNIPPET_OPTIONS.find((item) => item.id === tool) ??
    TOOL_SNIPPET_OPTIONS[0]
  );
}

export function resolveShellForTool(
  tool: ToolSnippetId,
  shell: ShellKind,
): ShellKind {
  const option = getToolOption(tool);
  return option.shells.includes(shell) ? shell : option.shells[0];
}

/** The shell a visitor most likely has, from their browser. */
export function detectShell(
  userAgent: string = globalThis.navigator?.userAgent ?? "",
): ShellKind {
  return /Windows/i.test(userAgent) ? "powershell" : "bash";
}

/**
 * One paste that saves a PerPix-only file in the tool's folder and starts the tool with it, so the setup outlives
 * the terminal and the user's own settings and login stay as they were.
 */
function writeFileAndRun(
  shell: ShellKind,
  folder: string,
  fileName: string,
  content: string,
  run: (file: string) => string,
): string {
  if (shell === "powershell") {
    const directory = `$HOME\\${folder.replace(/\//g, "\\")}`;
    const file = `"${directory}\\${fileName}"`;
    return [
      `New-Item -ItemType Directory -Force "${directory}" | Out-Null`,
      `@'`,
      content,
      // Windows PowerShell's utf8 adds a BOM, which JSON and TOML parsers reject; the content is plain ASCII.
      `'@ | Set-Content -Encoding ascii ${file}`,
      run(file),
    ].join("\n");
  }
  const file = `~/${folder}/${fileName}`;
  return [
    `mkdir -p ~/${folder}`,
    `cat > ${file} <<'EOF'`,
    content,
    `EOF`,
    `chmod 600 ${file}`,
    run(file),
  ].join("\n");
}

export function buildToolSnippet(
  tool: ToolSnippetId,
  apiKey?: string,
  modelId?: string,
  shell: ShellKind = "bash",
): string {
  const key = apiKey?.trim() || "<YOUR_PERPIX_API_KEY>";
  const model = modelId?.trim() || "claude-haiku-5-5";
  const effectiveShell = resolveShellForTool(tool, shell);

  switch (tool) {
    case "claude-code": {
      const settings = JSON.stringify(
        {
          env: {
            ANTHROPIC_BASE_URL: GATEWAY_BASE_URL,
            ANTHROPIC_AUTH_TOKEN: key,
            ANTHROPIC_API_KEY: "",
            CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY: "1",
            ANTHROPIC_DEFAULT_SONNET_MODEL: model,
            ANTHROPIC_DEFAULT_OPUS_MODEL: model,
            ANTHROPIC_DEFAULT_HAIKU_MODEL: model,
          },
        },
        null,
        2,
      );
      if (effectiveShell === "config") return settings;
      return writeFileAndRun(
        effectiveShell,
        ".claude",
        "perpix.json",
        settings,
        (file) => `claude --settings ${file}`,
      );
    }

    case "codex": {
      const profile = [
        `model = "${model}"`,
        `model_provider = "perpix"`,
        ``,
        `[model_providers.perpix]`,
        `name = "PerPix"`,
        `base_url = "${OPENAI_BASE_URL}"`,
        `wire_api = "responses"`,
        `http_headers = { Authorization = "Bearer ${key}" }`,
      ].join("\n");
      return writeFileAndRun(
        effectiveShell,
        ".codex",
        "perpix.config.toml",
        profile,
        () => `codex --profile perpix`,
      );
    }

    case "cursor":
      return [
        `Override OpenAI Base URL: ${OPENAI_BASE_URL}`,
        `OpenAI API Key:           ${key}`,
        `Custom Model Name:        ${model}`,
      ].join("\n");

    case "cline":
      return [
        `API Provider: OpenAI Compatible`,
        `Base URL:     ${OPENAI_BASE_URL}`,
        `API Key:      ${key}`,
        `Model ID:     ${model}`,
      ].join("\n");

    case "opencode": {
      const config = JSON.stringify(
        {
          $schema: "https://opencode.ai/config.json",
          model: `perpix/${model}`,
          provider: {
            perpix: {
              npm: "@ai-sdk/openai-compatible",
              name: "PerPix",
              options: { baseURL: OPENAI_BASE_URL, apiKey: key },
              models: { [model]: { name: model } },
            },
          },
        },
        null,
        2,
      );
      if (effectiveShell === "config") return config;
      return writeFileAndRun(
        effectiveShell,
        ".config/opencode",
        "perpix.json",
        config,
        (file) =>
          effectiveShell === "powershell"
            ? `$env:OPENCODE_CONFIG = ${file}; opencode`
            : `OPENCODE_CONFIG=${file} opencode`,
      );
    }

    case "goose":
      if (effectiveShell === "powershell") {
        return [
          `$env:GOOSE_PROVIDER = "anthropic"`,
          `$env:ANTHROPIC_HOST = "${GATEWAY_BASE_URL}"`,
          `$env:ANTHROPIC_API_KEY = "${key}"`,
          `$env:GOOSE_MODEL = "${model}"`,
          `goose session`,
        ].join("\n");
      }
      return [
        `export GOOSE_PROVIDER=anthropic`,
        `export ANTHROPIC_HOST=${GATEWAY_BASE_URL}`,
        `export ANTHROPIC_API_KEY=${key}`,
        `export GOOSE_MODEL=${model}`,
        `goose session`,
      ].join("\n");

    case "generic":
      return [
        `OpenAI Compatible`,
        `  Base URL:  ${OPENAI_BASE_URL}`,
        ``,
        `Anthropic Compatible`,
        `  Base URL:  ${GATEWAY_BASE_URL}`,
        ``,
        `API Key:     ${key}`,
        `Models:      ${OPENAI_BASE_URL}/models`,
        `Model ID:    ${model}`,
      ].join("\n");

    case "curl":
      if (effectiveShell === "powershell") {
        return [
          `Invoke-RestMethod -Method Post -Uri "${OPENAI_BASE_URL}/chat/completions" \``,
          `  -Headers @{ Authorization = "Bearer ${key}" } \``,
          `  -ContentType "application/json" \``,
          `  -Body '{"model":"${model}","messages":[{"role":"user","content":"سلام! یه جواب کوتاه بده."}]}'`,
        ].join("\n");
      }
      return [
        `curl ${OPENAI_BASE_URL}/chat/completions \\`,
        `  -H "Authorization: Bearer ${key}" \\`,
        `  -H "Content-Type: application/json" \\`,
        `  -d '{`,
        `    "model": "${model}",`,
        `    "messages": [{ "role": "user", "content": "سلام! یه جواب کوتاه بده." }]`,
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

export function buildVerifySnippet(
  apiKey?: string,
  shell: ShellKind = "bash",
): string {
  const key = apiKey?.trim() || "<YOUR_PERPIX_API_KEY>";
  if (shell === "powershell") {
    return `Invoke-RestMethod -Uri "${OPENAI_BASE_URL}/models" -Headers @{ Authorization = "Bearer ${key}" }`;
  }
  return `curl -H "Authorization: Bearer ${key}" ${OPENAI_BASE_URL}/models`;
}

/** Which troubleshooting tips each tool has under `quickstart.tools.<tool>`. */
export const TOOL_TIPS: Partial<Record<ToolSnippetId, readonly string[]>> = {
  "claude-code": ["tip1", "tip2"],
  codex: ["tip1", "tip2"],
  cursor: ["tip1", "tip2"],
  cline: ["tip1", "tip2"],
  opencode: ["tip1", "tip2"],
  goose: ["tip1", "tip2"],
  generic: ["tip1", "tip2"],
  curl: ["tip1"],
};
