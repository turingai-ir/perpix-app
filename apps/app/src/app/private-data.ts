import { queryClient } from "@/shared/lib/react-query";

import { clearPaymentSession } from "@/features/payment";
import { onSessionEnded } from "@/features/auth/session";
import {
  clearPendingUploads,
  clearUploadSession,
} from "@/features/file-manager";
import { clearExportStorage } from "@/features/studio/session";
import { captureError } from "@/shared/lib/observability";

/**
 * Whenever an auth session ends (or a different one starts), drop everything
 * that belongs to the previous user: in-memory query cache, unfinished uploads and
 * in-flight payment state.
 */
onSessionEnded(() => {
  void queryClient.cancelQueries();
  queryClient.clear();
  clearPaymentSession();
  clearUploadSession();
  void clearExportStorage().catch(captureError);
  clearPendingUploads();
});
