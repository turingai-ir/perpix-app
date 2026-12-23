import type { ComponentType, FC } from "react";
import {
  BotIcon,
  CodeXmlIcon,
  CpuIcon,
  FeatherIcon,
  GlobeIcon,
  MousePointerClickIcon,
  PlugIcon,
  SparklesIcon,
  SquareTerminalIcon,
  TerminalIcon,
} from "@animateicons/react/lucide";
import { cn } from "@perpix/ui/lib/utils";
import type { ToolSnippetId } from "../model/snippets";

const TOOL_ICON_MAP: Record<
  ToolSnippetId,
  ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  "claude-code": TerminalIcon,
  codex: SquareTerminalIcon,
  cursor: MousePointerClickIcon,
  cline: BotIcon,
  opencode: CodeXmlIcon,
  goose: FeatherIcon,
  generic: PlugIcon,
  curl: GlobeIcon,
  "anthropic-sdk": SparklesIcon,
  "openai-sdk": CpuIcon,
};

interface ToolIconProps {
  tool: ToolSnippetId;
  active?: boolean;
  className?: string;
}

export const ToolIcon: FC<ToolIconProps> = ({ tool, active, className }) => {
  const Icon = TOOL_ICON_MAP[tool];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-control border transition-colors",
        active
          ? "border-primary/40 bg-primary/15 text-primary"
          : "border-border/60 bg-muted/60 text-muted-foreground",
        className,
      )}
    >
      <Icon aria-hidden={true} className="size-4" />
    </span>
  );
};
