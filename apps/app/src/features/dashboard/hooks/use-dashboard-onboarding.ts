import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  mergeWebAppSettings,
  readWebAppSettings,
  useEditUserInfo,
  userQueryOptions,
} from "@/features/user";
import type { SchemaUserGetInfoResponse } from "@/shared/api";

const ONBOARDING_DISMISSED_KEY = "perpix:onboarding-done";
const ONBOARDING_MINIMIZED_KEY = "perpix:onboarding-minimized";

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean) {
  try {
    if (value) window.localStorage.setItem(key, "1");
    else window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors in restricted WebViews.
  }
}

export function useDashboardOnboarding(user?: SchemaUserGetInfoResponse) {
  const queryClient = useQueryClient();
  const { mutate: editUserInfo } = useEditUserInfo();
  const [localDone, setLocalDone] = useState(() =>
    readFlag(ONBOARDING_DISMISSED_KEY),
  );
  const [minimized, setMinimized] = useState(() =>
    readFlag(ONBOARDING_MINIMIZED_KEY),
  );

  const serverDone = readWebAppSettings(user?.user_setting).onboarding_done === true;
  const shouldShow = Boolean(user) && !serverDone && !localDone;

  const toggleMinimized = useCallback(() => {
    setMinimized((prev) => {
      const next = !prev;
      writeFlag(ONBOARDING_MINIMIZED_KEY, next);
      return next;
    });
  }, []);

  const dismissOnboarding = useCallback(() => {
    setLocalDone(true);
    writeFlag(ONBOARDING_DISMISSED_KEY, true);
    if (!user) return;

    const nextSetting = mergeWebAppSettings(user.user_setting, {
      onboarding_done: true,
    });
    queryClient.setQueryData(userQueryOptions().queryKey, {
      ...user,
      user_setting: nextSetting,
    });
    editUserInfo({ body: { user_setting: nextSetting } });
  }, [editUserInfo, queryClient, user]);

  return {
    shouldShow,
    minimized,
    toggleMinimized,
    dismissOnboarding,
  };
}
