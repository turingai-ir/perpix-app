import { describe, expect, it } from "vite-plus/test";
import {
  buildToolSnippet,
  buildVerifySnippet,
  detectShell,
  GATEWAY_BASE_URL,
  getToolOption,
  OPENAI_BASE_URL,
  resolveShellForTool,
  TOOL_SNIPPET_OPTIONS,
} from "./snippets";

describe("api-keys snippets model", () => {
  it("separates coding agents from SDKs and keeps Cursor, Cline, and opencode distinct", () => {
    const ids = TOOL_SNIPPET_OPTIONS.map((option) => option.id);
    expect(ids).toEqual([
      "claude-code",
      "codex",
      "cursor",
      "cline",
      "opencode",
      "goose",
      "generic",
      "curl",
      "anthropic-sdk",
      "openai-sdk",
    ]);

    expect(getToolOption("cursor").category).toBe("agent");
    expect(getToolOption("cline").category).toBe("agent");
    expect(getToolOption("opencode").category).toBe("agent");
    expect(getToolOption("curl").category).toBe("sdk");
  });

  it("injects custom API key and model across tool snippets", () => {
    const key = "px-live-1234";
    const model = "ANTHROPIC_CLAUDE_HAIKU_5_5";

    const claude = buildToolSnippet("claude-code", key, model, "bash");
    expect(claude).toContain(`"ANTHROPIC_AUTH_TOKEN": "${key}"`);
    expect(claude).toContain(`"ANTHROPIC_DEFAULT_SONNET_MODEL": "${model}"`);
    expect(claude).toContain(`"ANTHROPIC_BASE_URL": "${GATEWAY_BASE_URL}"`);

    const codex = buildToolSnippet("codex", key, model, "powershell");
    expect(codex).toContain(`Authorization = "Bearer ${key}"`);
    expect(codex).toContain(`model = "${model}"`);

    const cursor = buildToolSnippet("cursor", key, model);
    expect(cursor).toContain(OPENAI_BASE_URL);
    expect(cursor).toContain(key);
    expect(cursor).toContain(model);

    const cline = buildToolSnippet("cline", key, model);
    expect(cline).toContain("OpenAI Compatible");
    expect(cline).toContain(key);
    expect(cline).toContain(model);

    const opencode = JSON.parse(
      buildToolSnippet("opencode", key, model, "config"),
    );
    expect(opencode.provider.perpix.options.baseURL).toBe(OPENAI_BASE_URL);
    expect(opencode.provider.perpix.options.apiKey).toBe(key);
    expect(opencode.provider.perpix.models[model]).toEqual({ name: model });
  });

  it("saves a separate file, so the setup outlives the terminal and keeps the user's own settings", () => {
    const claude = buildToolSnippet("claude-code", "k", "m", "bash");
    expect(claude).toContain("cat > ~/.claude/perpix.json <<'EOF'");
    expect(claude).toMatch(/\nclaude --settings ~\/\.claude\/perpix\.json$/);
    expect(claude).not.toContain("settings.json");
    expect(claude).not.toContain("export ");

    const windows = buildToolSnippet("claude-code", "k", "m", "powershell");
    expect(windows).toContain(
      `'@ | Set-Content -Encoding ascii "$HOME\\.claude\\perpix.json"`,
    );
  });

  it("makes Codex use PerPix instead of its default OpenAI provider", () => {
    for (const shell of ["bash", "powershell"] as const) {
      const codex = buildToolSnippet("codex", "k", "m", shell);
      expect(codex).toContain(`model_provider = "perpix"`);
      expect(codex).toMatch(/\ncodex --profile perpix$/);
    }
  });

  it("starts with the visitor's own shell", () => {
    expect(detectShell("Mozilla/5.0 (Windows NT 10.0; Win64)")).toBe(
      "powershell",
    );
    expect(detectShell("Mozilla/5.0 (Macintosh; Intel Mac OS X)")).toBe("bash");
  });

  it("falls back to a supported shell when an unsupported shell is requested", () => {
    expect(resolveShellForTool("codex", "config")).toBe("bash");
    expect(resolveShellForTool("cursor", "powershell")).toBe("config");
    expect(resolveShellForTool("claude-code", "config")).toBe("config");
  });

  it("builds verify commands for bash and powershell", () => {
    const bashVerify = buildVerifySnippet("px-test", "bash");
    expect(bashVerify).toContain("curl");
    expect(bashVerify).toContain("Bearer px-test");
    expect(bashVerify).toContain(`${OPENAI_BASE_URL}/models`);

    const psVerify = buildVerifySnippet("px-test", "powershell");
    expect(psVerify).toContain("Invoke-RestMethod");
    expect(psVerify).toContain("Bearer px-test");
  });

  it("gives Goose and any compatible tool the gateway URLs and the key", () => {
    const goose = buildToolSnippet("goose", "ppx_live_k", "claude-haiku-5-5");
    expect(goose).toContain(`ANTHROPIC_HOST=${GATEWAY_BASE_URL}`);
    expect(goose).toContain("ANTHROPIC_API_KEY=ppx_live_k");
    expect(goose).toContain("GOOSE_MODEL=claude-haiku-5-5");
    const generic = buildToolSnippet("generic", "ppx_live_k");
    expect(generic).toContain(OPENAI_BASE_URL);
    expect(generic).toContain(`${OPENAI_BASE_URL}/models`);
    expect(generic).toContain("ppx_live_k");
  });
});
