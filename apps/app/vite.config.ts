import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig, loadEnv, mergeConfig, type UserConfig } from "vite-plus";
import { perpixI18n } from "@perpix/i18n/vite";
import { createViteConfig } from "@perpix/tooling/vite";
import { editionGuard, resolveEdition } from "./scripts/edition.ts";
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
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const authApiTarget = frontendQa
    ? "http://127.0.0.1:9"
    : env.VITE_PERPIX_API_URL;
  const edition = resolveEdition(env);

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
      editionGuard(edition.forbidden),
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
                // Vite's preload helper is used by the entry: it must not land in a lazy library's chunk.
                name: "runtime",
                test: /vite[\\/]preload-helper/,
                priority: 40,
              },
              {
                // Cache the React runtime separately.
                name: "react-vendor",
                test: /node_modules[\\/]react(?:-dom|-router)?[\\/]/,
                priority: 30,
              },
              {
                name: "ui-vendor",
                test: /node_modules[\\/](?:@base-ui|@radix-ui|vaul)[\\/]/,
                priority: 25,
              },
              {
                // Apart from ui-vendor so neither chunk passes the 500 kB budget.
                name: "icons-vendor",
                test: /node_modules[\\/]@animateicons[\\/]/,
                priority: 25,
              },
              {
                // The studio's media libraries, split for the same budget.
                name: "mp3-encoder",
                test: /node_modules[\\/]@mediabunny[\\/]mp3-encoder[\\/]/,
                priority: 25,
              },
              {
                name: "mediabunny",
                test: /node_modules[\\/]mediabunny[\\/]/,
                // Above mp3-encoder, which would otherwise take it as a dependency.
                priority: 26,
              },
              // Split by hand: `maxSize` cuts import cycles apart and the chunks then fail to load.
              // A group takes its dependencies with it, so a higher one never imports a lower one.
              {
                name: "mediabunny-core",
                test: /node_modules[\\/]mediabunny[\\/].*[\\/]codec\.js$/,
                priority: 27,
              },
              {
                name: "mediabunny-sample",
                test: /node_modules[\\/]mediabunny[\\/].*[\\/]sample\.js$/,
                priority: 28,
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
      // Picks the files behind `#edition*` and `#sales*` (package.json "imports", docs/EDITIONS.md).
      conditions: edition.conditions,
      alias: {
        "@": path.resolve(srcPath),
      },
    },
  } satisfies UserConfig);
});
