import {
  buildToolSnippet,
  GATEWAY_BASE_URL,
  getToolOption,
  OPENAI_BASE_URL,
  type ShellKind,
  TOOL_SNIPPET_OPTIONS,
  type ToolSnippetId,
} from "./snippets";

export const TOOL_GROUPS: readonly {
  id: "popular" | "other" | "code";
  tools: readonly ToolSnippetId[];
}[] = [
  { id: "popular", tools: ["claude-code", "codex", "cursor", "cline"] },
  { id: "other", tools: ["opencode", "goose", "generic"] },
  { id: "code", tools: ["curl", "openai-sdk", "anthropic-sdk"] },
];

/** Tools whose command saves a file, so later runs need only its last line. */
const FILE_TOOLS: readonly ToolSnippetId[] = [
  "claude-code",
  "codex",
  "opencode",
];

export function isToolId(value: string | undefined): value is ToolSnippetId {
  return TOOL_SNIPPET_OPTIONS.some((option) => option.id === value);
}

/** The terminals to offer; tools without a terminal command keep their single format. */
export function connectShells(tool: ToolSnippetId): readonly ShellKind[] {
  const { shells } = getToolOption(tool);
  const terminals = shells.filter((shell) => shell !== "config");
  return terminals.length > 0 ? terminals : shells;
}

export interface SetupField {
  label: string;
  value: string;
}

/** What to type into a tool that is set up in its own settings window; null for tools that take a command. */
export function setupFields(
  tool: ToolSnippetId,
  apiKey: string,
  modelId: string,
): readonly SetupField[] | null {
  const key = { label: "API Key", value: apiKey };
  switch (tool) {
    case "cursor":
      return [
        { label: "Override OpenAI Base URL", value: OPENAI_BASE_URL },
        { label: "OpenAI API Key", value: apiKey },
        { label: "Custom Model Name", value: modelId },
      ];
    case "cline":
      return [
        { label: "Base URL", value: OPENAI_BASE_URL },
        key,
        { label: "Model ID", value: modelId },
      ];
    case "generic":
      return [
        { label: "Base URL (OpenAI)", value: OPENAI_BASE_URL },
        { label: "Base URL (Anthropic)", value: GATEWAY_BASE_URL },
        key,
        { label: "Model ID", value: modelId },
      ];
    default:
      return null;
  }
}

/** How to start the tool again once its file is saved; null when the setup has to be repeated or is permanent. */
export function relaunchCommand(
  tool: ToolSnippetId,
  shell: ShellKind,
): string | null {
  if (!FILE_TOOLS.includes(tool)) return null;
  return buildToolSnippet(tool, undefined, undefined, shell)
    .split("\n")
    .slice(-1)[0];
}
