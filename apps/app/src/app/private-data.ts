import { queryClient } from "@/shared/lib/react-query";

import { clearPaymentSession } from "@/features/payment";
import { onSessionEnded } from "@/features/auth/session";
import {
  clearPendingUploads,
  clearUploadSession,
} from "@/features/file-manager";
import { clearUserAppStorage } from "@/shared/lib/app-storage";
import { clearPlanLook } from "@/shared/lib/plan-look";
import { forgetPlanPurchase } from "@/shared/lib/plan-purchase";
import { clearPendingGeneration } from "@/features/generation/session";
import { purgeStudioData } from "@/features/studio/session";

/**
 * Whenever an auth session ends (or a different one starts), drop everything
 * that belongs to the previous user: in-memory query cache, unfinished uploads and
 * in-flight payment state.
 */
onSessionEnded((reason) => {
  void queryClient.cancelQueries();
  queryClient.clear();
  void clearUserAppStorage();
  clearPaymentSession();
  clearUploadSession();
  clearPendingUploads();
  clearPlanLook();
  // The next person on this device must not find the last one's drafts. A refresh that expired or a new
  // session in another tab is the same person, so their drafts stay.
  if (
    reason === "signed-out" ||
    reason === "remote" ||
    reason === "credentials-changed"
  ) {
    void purgeStudioData();
    clearPendingGeneration();
    // Kept through an expired session: the user may be on the way back from the bank.
    forgetPlanPurchase();
  }
});
