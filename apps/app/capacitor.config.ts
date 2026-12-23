import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "ir.perpixai.app",
  appName: "PerPix",
  webDir: "dist",
  server: {
    // Same origin as the web app: the refresh cookie is SameSite=Lax and the API and the storage bucket
    // only accept this origin. With the default `https://localhost` nobody can sign in.
    hostname: "app.perpixai.ir",
    androidScheme: "https",
  },
};

export default config;
