import { toast } from "@perpix/ui/components/toast";

import { i18n } from "@/shared/i18n";
import { downloadNativeUrl, isNativeCapacitor } from "@/shared/platform";

import { isSafeExternalUrl } from "./safe-external-url";

function openDownloadLink(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export const downloadFile = (url: string) => {
  if (!isSafeExternalUrl(url)) return;
  if (!isNativeCapacitor()) return openDownloadLink(url);
  // The link opens the phone's browser, which can still download what the app could not.
  void downloadNativeUrl(url).then(
    () => toast.success(i18n.t("common.downloadStarted")),
    () => openDownloadLink(url),
  );
};
