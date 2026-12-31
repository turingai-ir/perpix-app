import type { Terminal, ToolSetup } from "./types";

/** The terminal a visitor most likely has, from their browser. */
export function detectTerminal(
  userAgent: string = globalThis.navigator?.userAgent ?? "",
): Terminal {
  return /Windows/i.test(userAgent) ? "powershell" : "bash";
}

interface SavedSetup {
  terminal: Terminal;
  /** Under the home folder, with forward slashes. */
  folder: string;
  fileName: string;
  content: string;
  run: (file: string) => string;
}

/**
 * One paste that saves a PerPix-only file in the tool's folder and starts the tool with it, so the setup outlives
 * the terminal and the user's own settings and login stay as they were.
 */
export function saveAndRun({
  terminal,
  folder,
  fileName,
  content,
  run,
}: SavedSetup): ToolSetup {
  if (terminal === "powershell") {
    const directory = `$HOME\\${folder.replace(/\//g, "\\")}`;
    const file = `"${directory}\\${fileName}"`;
    const text = [
      `New-Item -ItemType Directory -Force "${directory}" | Out-Null`,
      `@'`,
      content,
      // Windows PowerShell's utf8 adds a BOM, which JSON and TOML parsers reject; the content is plain ASCII.
      `'@ | Set-Content -Encoding ascii ${file}`,
      run(file),
    ].join("\n");
    return { kind: "text", text, relaunch: run(file) };
  }
  const file = `~/${folder}/${fileName}`;
  const text = [
    `mkdir -p ~/${folder}`,
    `cat > ${file} <<'EOF'`,
    content,
    `EOF`,
    `chmod 600 ${file}`,
    run(file),
  ].join("\n");
  return { kind: "text", text, relaunch: run(file) };
}
