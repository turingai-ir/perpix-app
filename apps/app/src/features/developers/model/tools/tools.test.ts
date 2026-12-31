import { describe, expect, it } from "vite-plus/test";
import {
  CONNECTION_WAIT_MS,
  connectionStatus,
  defaultConnectionSettings,
} from "../connect-defaults";
import { cheapestModelId } from "../models";
import {
  GATEWAY_BASE_URL,
  normalizeGatewayBaseUrl,
  OPENAI_BASE_URL,
} from "./gateway";
import {
  detectTerminal,
  isToolId,
  type Terminal,
  TOOL_GROUPS,
  TOOL_IDS,
  type ToolId,
  TOOLS,
} from "./index";

const setup = (tool: ToolId, terminal: Terminal = "bash") =>
  TOOLS[tool].setup({
    apiKey: "ppx_live_k",
    model: "main-model",
    fastModel: "fast-model",
    terminal,
  });

const text = (tool: ToolId, terminal?: Terminal) => {
  const result = setup(tool, terminal);
  return result.kind === "text" ? result.text : "";
};

describe("tools", () => {
  it("offers every tool exactly once", () => {
    const offered = TOOL_GROUPS.flatMap((group) => group.tools);
    expect([...offered].sort()).toEqual([...TOOL_IDS].sort());
    expect(isToolId("codex")).toBe(true);
    expect(isToolId("nope")).toBe(false);
    expect(isToolId("toString")).toBe(false);
  });

  it("puts the key, the model and our address in every setup", () => {
    for (const tool of TOOL_IDS) {
      for (const terminal of ["bash", "powershell"] as const) {
        const written = JSON.stringify(setup(tool, terminal));
        expect(written, tool).toContain("ppx_live_k");
        expect(written, tool).toContain("main-model");
        expect(written, tool).toContain(GATEWAY_BASE_URL);
      }
    }
  });

  it("saves a separate file, so the setup outlives the terminal and keeps the user's own settings", () => {
    const bash = text("claude-code");
    expect(bash).toContain("cat > ~/.claude/perpix.json <<'EOF'");
    expect(bash).toMatch(/\nclaude --settings ~\/\.claude\/perpix\.json$/);
    expect(bash).not.toContain("settings.json");
    expect(text("claude-code", "powershell")).toContain(
      `'@ | Set-Content -Encoding ascii "$HOME\\.claude\\perpix.json"`,
    );
    expect(text("opencode")).not.toContain("opencode.json");
  });

  it("gives Claude Code's background jobs the fast model", () => {
    const command = text("claude-code");
    expect(command).toContain(`"ANTHROPIC_DEFAULT_HAIKU_MODEL": "fast-model"`);
    expect(command).toContain(`"ANTHROPIC_DEFAULT_SONNET_MODEL": "main-model"`);
    expect(command).toContain(`"ANTHROPIC_DEFAULT_OPUS_MODEL": "main-model"`);
  });

  it("makes Codex use PerPix instead of its default OpenAI provider", () => {
    for (const terminal of ["bash", "powershell"] as const) {
      const command = text("codex", terminal);
      expect(command).toContain(`model_provider = "perpix"`);
      expect(command).toContain(`base_url = "${OPENAI_BASE_URL}"`);
    }
  });

  it("tells how to start again only when the setup was saved", () => {
    expect(setup("opencode")).toMatchObject({
      relaunch: "OPENCODE_CONFIG=~/.config/opencode/perpix.json opencode",
    });
    expect(setup("opencode", "powershell")).toMatchObject({
      relaunch:
        '$env:OPENCODE_CONFIG = "$HOME\\.config\\opencode\\perpix.json"; opencode',
    });
    expect(setup("codex")).toMatchObject({
      relaunch: "codex --profile perpix",
    });
    expect(setup("goose")).not.toHaveProperty("relaunch");
  });

  it("normalizes gateway base URLs without doubling /v1", () => {
    expect(normalizeGatewayBaseUrl("https://api.example.com/")).toBe(
      "https://api.example.com",
    );
    expect(normalizeGatewayBaseUrl("https://api.example.com/v1")).toBe(
      "https://api.example.com",
    );
    expect(normalizeGatewayBaseUrl("https://api.example.com/v1/")).toBe(
      "https://api.example.com",
    );
    expect(normalizeGatewayBaseUrl("")).toBe("https://<gateway-host>");
  });

  it("starts with the visitor's own terminal", () => {
    expect(detectTerminal("Mozilla/5.0 (Windows NT 10.0; Win64)")).toBe(
      "powershell",
    );
    expect(detectTerminal("Mozilla/5.0 (Macintosh; Intel Mac OS X)")).toBe(
      "bash",
    );
  });
});

describe("connecting", () => {
  it("picks the cheapest model for background jobs", () => {
    const model = (public_id: string, output: number) => ({
      public_id,
      customer_pricing: {
        input: 1,
        output,
        cache_read: null,
        cache_creation: null,
        long_context_above: null,
        long_context: null,
      },
    });
    expect(
      cheapestModelId([model("big", 15), model("small", 5), model("mid", 9)]),
    ).toBe("small");
    expect(cheapestModelId([])).toBeUndefined();
  });

  it("caps daily spend by default", () => {
    expect(defaultConnectionSettings("Codex CLI")).toMatchObject({
      name: "Codex CLI",
      dailyCap: 1_000_000,
    });
  });

  it("is connected once the key was used, even after the wait ran out", () => {
    expect(connectionStatus(null, 0)).toBe("waiting");
    expect(connectionStatus(null, CONNECTION_WAIT_MS)).toBe("timeout");
    expect(connectionStatus("2026-12-22T00:00:00Z", CONNECTION_WAIT_MS)).toBe(
      "connected",
    );
  });
});
