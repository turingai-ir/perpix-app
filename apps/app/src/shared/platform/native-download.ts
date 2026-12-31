import { toast } from "@perpix/ui/components/toast";

import { i18n } from "@/shared/i18n";

import { downloadNativeUrl } from "./native-files";

/** Starts the download and says so: Android shows it only in the notifications. */
export async function startNativeDownload(url: string) {
  await downloadNativeUrl(url);
  toast.success(i18n.t("common.downloadStarted"));
}
