import { queryClient } from "@/shared/lib/react-query";

import { clearPaymentSession } from "@/features/payment";
import { onSessionEnded } from "@/features/auth/session";
import {
  clearPendingUploads,
  clearUploadSession,
} from "@/features/file-manager";
import { clearPersistedQueryCache } from "@/shared/lib/query-persistence";
import { purgeStudioData } from "@/features/studio/session";

/**
 * Whenever an auth session ends (or a different one starts), drop everything
 * that belongs to the previous user: in-memory query cache, unfinished uploads and
 * in-flight payment state.
 */
onSessionEnded((reason) => {
  void queryClient.cancelQueries();
  queryClient.clear();
  void clearPersistedQueryCache();
  clearPaymentSession();
  clearUploadSession();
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
