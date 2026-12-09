import type { StorybookConfig } from "@storybook/react-vite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mergeConfig } from "vite-plus";
import { createViteConfig } from "@perpix/tooling/vite";
import { perpixI18n } from "@perpix/i18n/vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  // The root vite.config.ts only holds Vite+ lint/fmt/run settings; the shared
  // build pipeline comes from createViteConfig() in viteFinal below.
  core: {
    builder: {
      name: "@storybook/builder-vite",
      options: { viteConfigPath: null },
    },
  },
  stories: ["../stories/**/*.stories.tsx"],
  viteFinal(config) {
    /* /home is eCryptfs (~143-char file names); Storybook 11 dep-cache names exceed it. */
    config.cacheDir = join(tmpdir(), "perpix-storybook-vite");
    config.optimizeDeps = {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        "react",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom/client",
        "@animateicons/react/lucide",
        "@perpix/ui > clsx",
        "@perpix/ui > tailwind-merge",
      ],
    };
    config.plugins = [
      ...(config.plugins ?? []),
      perpixI18n({ outdir: "./i18n/paraglide" }),
    ];
    return mergeConfig(config, createViteConfig({ react: false }));
  },
};

export default config;
