import { anthropicSdk } from "./anthropic-sdk";
import { claudeCode } from "./claude-code";
import { cline } from "./cline";
import { codex } from "./codex";
import { curl } from "./curl";
import { cursor } from "./cursor";
import { generic } from "./generic";
import { goose } from "./goose";
import { openaiSdk } from "./openai-sdk";
import { opencode } from "./opencode";
import type { Tool } from "./types";

export { detectTerminal } from "./terminal";
export type { SetupValues, Terminal, Tool, ToolSetup } from "./types";

/**
 * Every tool, in the order it is offered. A new one needs its file, a line here, an icon in `tool-icon.tsx` and its
 * texts under `connect.instructions` and `connect.tips`.
 */
export const TOOLS = {
  "claude-code": claudeCode,
  codex,
  cursor,
  cline,
  opencode,
  goose,
  generic,
  curl,
  "openai-sdk": openaiSdk,
  "anthropic-sdk": anthropicSdk,
} as const satisfies Record<string, Tool>;

export type ToolId = keyof typeof TOOLS;

export const TOOL_IDS = Object.keys(TOOLS) as ToolId[];

export const TOOL_GROUPS = (["popular", "other", "code"] as const).map(
  (id) => ({ id, tools: TOOL_IDS.filter((tool) => TOOLS[tool].group === id) }),
);

export function isToolId(value: string | undefined): value is ToolId {
  return value !== undefined && Object.hasOwn(TOOLS, value);
}
