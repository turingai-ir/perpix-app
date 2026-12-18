import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, loadEnv, mergeConfig, type UserConfig } from "vite-plus";
import { perpixI18n } from "@perpix/i18n/vite";
import { createViteConfig } from "@perpix/tooling/vite";
import { frontendQaGuard } from "./scripts/frontend-qa-guard.ts";

const srcPath = fileURLToPath(new URL("./src", import.meta.url));
const packageJson = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf-8"),
) as {
  name: string;
  version: string;
};
const appRelease = `${packageJson.name}@${packageJson.version}`;
const appBuildId = packageJson.version;
const devAppOrigin = "http://localhost:5173";

function versionManifestPlugin(version: string) {
  const payload = JSON.stringify({ version });
  return {
    name: "perpix-version-manifest",
    configureServer(server: {
      middlewares: {
        use: (
          path: string,
          handler: (
            req: unknown,
            res: {
              setHeader: (name: string, value: string) => void;
              end: (body: string) => void;
            },
          ) => void,
        ) => void;
      };
    }) {
      server.middlewares.use("/version.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        res.end(payload);
      });
    },
    generateBundle(this: {
      emitFile: (file: {
        type: "asset";
        fileName: string;
        source: string;
      }) => void;
    }) {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: payload,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const frontendQa = process.env.PERPIX_FRONTEND_QA === "1";
  const authApiTarget = frontendQa
    ? "http://127.0.0.1:9"
    : loadEnv(mode, process.cwd(), "VITE_").VITE_PERPIX_API_URL;

  return mergeConfig(createViteConfig(), {
    envDir: frontendQa ? false : undefined,
    cacheDir: frontendQa
      ? path.resolve(process.cwd(), ".qa-cache/vite")
      : undefined,
    optimizeDeps: {
      exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/core"],
    },
    assetsInclude: ["**/*.wasm", "**/*.tflite"],
    define: {
      __APP_RELEASE__: JSON.stringify(appRelease),
      __APP_BUILD_ID__: JSON.stringify(appBuildId),
    },
    plugins: [
      perpixI18n(),
      versionManifestPlugin(appBuildId),
      ...(frontendQa ? [frontendQaGuard()] : []),
    ],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      // Enables crossOriginIsolated / SharedArrayBuffer for testing multi-threaded WASM while allowing credentialless third-party embeds.
      headers: {
        "Cross-Origin-Opener-Policy": "same-origin",
        "Cross-Origin-Embedder-Policy": "credentialless",
      },
      proxy: frontendQa
        ? undefined
        : {
            "/api/v1/auth": {
              target: authApiTarget,
              changeOrigin: true,
              cookieDomainRewrite: "",
              configure: (proxy) => {
                const apiOrigin = new URL(authApiTarget).origin;
                proxy.on("proxyReq", (proxyRequest, request) => {
                  const requestOrigin = request.headers.origin;
                  if (requestOrigin && requestOrigin !== devAppOrigin) return;

                  if (requestOrigin === devAppOrigin) {
                    proxyRequest.setHeader("Origin", apiOrigin);
                  }

                  const referer = request.headers.referer;
                  if (!referer || !URL.canParse(referer)) return;

                  const refererUrl = new URL(referer);
                  if (refererUrl.origin !== devAppOrigin) return;

                  proxyRequest.setHeader(
                    "Referer",
                    `${apiOrigin}${refererUrl.pathname}${refererUrl.search}`,
                  );
                });
              },
            },
          },
      watch: {
        // Linux inotify limits are shared with editors and other dev servers.
        usePolling: frontendQa || process.platform === "linux",
        interval: 300,
        ignored: [
          "**/.pnpm-store/**",
          "**/node_modules/**",
          "**/.agents/**",
          "**/.codex/**",
          "**/dist/**",
          "**/playwright-report/**",
          "**/test-results/**",
          "**/.artifacts/**",
          "**/.qa-home/**",
          "**/.qa-cache/**",
          "**/node_modules.aborted-*/**",
        ],
      },
    },
    preview: {
      host: "localhost",
      port: 5173,
      strictPort: true,
      headers: {
        "Cross-Origin-Opener-Policy": "same-origin",
        "Cross-Origin-Embedder-Policy": "credentialless",
      },
    },
    build: {
      sourcemap: "hidden",
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                // Cache the React runtime separately.
                name: "react-vendor",
                test: /node_modules[\\/]react(?:-dom|-router)?[\\/]/,
                priority: 30,
              },
              {
                name: "ui-vendor",
                test: /node_modules[\\/](?:@base-ui|@radix-ui|@animateicons|vaul)[\\/]/,
                priority: 25,
              },
              {
                // Apart from ui-vendor so neither chunk passes the 500 kB budget.
                name: "motion-vendor",
                test: /node_modules[\\/](?:motion|framer-motion|motion-dom|motion-utils)[\\/]/,
                priority: 25,
              },
              {
                name: "framework-vendor",
                test: /node_modules[\\/](?:@tanstack|jotai|immer)[\\/]/,
                priority: 20,
              },
              {
                name: "locale-fa",
                // The Paraglide plugin serves the messages as `virtual:paraglide/...` modules.
                test: /[\\/]src[\\/]paraglide[\\/]|virtual:paraglide\//,
                priority: 20,
              },
              {
                name: "app-shell",
                test: /[\\/]src[\\/]features[\\/]app-layout[\\/]/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(srcPath),
      },
    },
  } satisfies UserConfig);
});
