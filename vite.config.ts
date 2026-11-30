import { defineConfig } from "vite-plus";
import fmt from "@perpix/tooling/oxfmt";
import lint from "@perpix/tooling/oxlint";

/**
 * Workspace root: lint, format and task-runner settings for every package.
 * Each app keeps its own `vite.config.ts` for dev and build.
 */
export default defineConfig({
  fmt,
  lint: {
    ...lint,
    jsPlugins: [
      ...lint.jsPlugins,
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
    ],
    rules: { ...lint.rules, "vite-plus/prefer-vite-plus-imports": "error" },
  },
  run: {
    // Cache package.json scripts too (Turborepo cached every task by default).
    cache: true,
  },
});
