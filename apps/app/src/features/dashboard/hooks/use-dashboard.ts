import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import { resolveAllowedModelNames } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useDashboardAccount } from "./use-dashboard-account";
import { useDashboardContent } from "./use-dashboard-content";
import { useDashboardVisualQuality } from "./use-dashboard-visual-quality";

const subscribeOnline = (onStoreChange: () => void) => {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
};

const getOnline = () =>
  typeof navigator === "undefined" ? true : navigator.onLine;

const EMPTY_MODELS: readonly string[] = [];

export function useDashboard() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const pageRef = useRef<HTMLDivElement>(null);
  useDashboardVisualQuality(pageRef);
  const isOnline = useSyncExternalStore(subscribeOnline, getOnline, () => true);
  const account = useDashboardAccount();
  const allowedModels = useMemo(
    () =>
      resolveAllowedModelNames(
        account.subscription,
        account.captionSubscription,
      ) ?? EMPTY_MODELS,
    [account.subscription, account.captionSubscription],
  );
  const content = useDashboardContent(allowedModels);
  const queries = useMemo(
    () => [
      account.subscriptionState,
      account.transactionsState,
      account.walletState,
      content.filesState,
      content.modelsState,
      content.tasksState,
    ],
    [
      account.subscriptionState,
      account.transactionsState,
      account.walletState,
      content.filesState,
      content.modelsState,
      content.tasksState,
    ],
  );
  const hasPartialError = queries.some((state) => state.isError);
  const retryFailed = useCallback(() => {
    for (const state of queries) {
      if (state.isError) void state.refetch();
    }
  }, [queries]);

  return {
    t,
    pageRef,
    isOnline,
    account,
    content,
    hasPartialError,
    retryFailed,
  };
}
