export type Terminal = "bash" | "powershell";

export interface SetupValues {
  apiKey: string;
  model: string;
  /** For the small background jobs of tools with `usesFastModel`. */
  fastModel: string;
  terminal: Terminal;
}

export interface SetupField {
  label: string;
  value: string;
}

export type ToolSetup =
  /** Values to type into the tool's own settings window. */
  | { kind: "fields"; fields: readonly SetupField[] }
  /** One paste. `relaunch` starts the tool again later, when the setup was saved to a file. */
  | { kind: "text"; text: string; relaunch?: string };

export interface Tool {
  label: string;
  group: "popular" | "other" | "code";
  /** The terminals its command is written for; empty when it takes none. */
  terminals: readonly Terminal[];
  usesFastModel?: boolean;
  /** Help texts under `pages.developers.connect.tips.<tool>`. */
  tips: readonly string[];
  setup: (values: SetupValues) => ToolSetup;
}

export const BOTH_TERMINALS = ["bash", "powershell"] as const;
