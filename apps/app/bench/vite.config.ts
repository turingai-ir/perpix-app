import { defineConfig } from "vite-plus";

// Standalone bench: `pnpm --filter @perpix/app exec vp dev --config bench/vite.config.ts`
// Own port (not 5173) and LAN host so a phone on the same Wi-Fi can open it.
export default defineConfig({
  root: new URL(".", import.meta.url).pathname,
  server: { host: true, port: 5174, strictPort: true },
  worker: { format: "es" },
});
