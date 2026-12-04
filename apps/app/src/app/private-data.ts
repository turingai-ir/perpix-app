import { queryClient } from "@/shared/lib/react-query";

import { clearPaymentSession } from "@/features/payment";
import { onSessionEnded } from "@/features/auth/session";
import {
  clearPendingUploads,
  clearUploadSession,
} from "@/features/file-manager";
import { clearExportStorage } from "@/features/studio/session";
import { purgeStudioData } from "@/features/studio-v2/session";
import { captureError } from "@/shared/lib/observability";

/**
 * Whenever an auth session ends (or a different one starts), drop everything
 * that belongs to the previous user: in-memory query cache, unfinished uploads and
 * in-flight payment state.
 */
onSessionEnded((reason) => {
  void queryClient.cancelQueries();
  queryClient.clear();
  clearPaymentSession();
  clearUploadSession();
  void clearExportStorage().catch(captureError);
  clearPendingUploads();
  // The next person on this device must not find the last one's drafts. A refresh that expired or a new
  // session in another tab is the same person, so their drafts stay.
  if (
    reason === "signed-out" ||
    reason === "remote" ||
    reason === "credentials-changed"
  ) {
    void purgeStudioData();
  }
});
