import { registerPlugin } from "@capacitor/core";

const ExternalBrowser = registerPlugin<{
  open(options: { url: string }): Promise<void>;
}>("ExternalBrowser");

export const openInBrowser = (url: string) => ExternalBrowser.open({ url });
