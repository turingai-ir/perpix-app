import { describe, expect, it } from "vite-plus/test";
import {
  CONNECTION_WAIT_MS,
  connectionStatus,
  defaultConnectionSettings,
} from "./connect-defaults";
import {
  connectShells,
  isToolId,
  relaunchCommand,
  setupFields,
  TOOL_GROUPS,
} from "./connect-tools";
import { buildToolSnippet, TOOL_SNIPPET_OPTIONS } from "./snippets";

describe("connecting a tool", () => {
  it("offers every tool exactly once", () => {
    const offered = TOOL_GROUPS.flatMap((group) => group.tools);
    expect([...offered].sort()).toEqual(
      TOOL_SNIPPET_OPTIONS.map((option) => option.id).sort(),
    );
    expect(isToolId("codex")).toBe(true);
    expect(isToolId("nope")).toBe(false);
  });

  it("offers terminals, and never a settings file next to them", () => {
    expect(connectShells("claude-code")).toEqual(["bash", "powershell"]);
    expect(connectShells("openai-sdk")).toEqual(["config"]);
  });

  it("gives settings-window tools the real key to type in", () => {
    for (const tool of ["cursor", "cline", "generic"] as const) {
      const values = setupFields(tool, "ppx_live_k", "m")?.map((f) => f.value);
      expect(values).toContain("ppx_live_k");
      expect(values).toContain("m");
    }
    expect(setupFields("codex", "k", "m")).toBeNull();
  });

  it("keeps opencode's own config and starts it with ours", () => {
    const bash = buildToolSnippet("opencode", "k", "m", "bash");
    expect(bash).not.toContain("opencode.json");
    expect(relaunchCommand("opencode", "bash")).toBe(
      "OPENCODE_CONFIG=~/.config/opencode/perpix.json opencode",
    );
    expect(relaunchCommand("opencode", "powershell")).toBe(
      '$env:OPENCODE_CONFIG = "$HOME\\.config\\opencode\\perpix.json"; opencode',
    );
    expect(relaunchCommand("goose", "bash")).toBeNull();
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
