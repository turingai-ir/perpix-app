import type { FC } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCwIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  useEditUserInfo,
  useUser,
  userQueryOptions,
} from "../../hooks/user-queries";
import { mergeWebAppSettings } from "../../model/user-settings";
import { SettingsSection } from "./settings-section";

const KEYS_TO_CLEAR = [
  "perpix:onboarding-done",
  "perpix:onboarding-minimized",
  "perpix:studio-visited",
];

export const OnboardingResetSettings: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: user } = useUser();
  const { mutateAsync: editUserInfo, isPending } = useEditUserInfo();

  const handleReset = async () => {
    try {
      for (const key of KEYS_TO_CLEAR) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage errors in restricted WebViews.
    }

    if (user) {
      const nextSetting = mergeWebAppSettings(user.user_setting, {
        onboarding_done: false,
      });
      queryClient.setQueryData(userQueryOptions().queryKey, {
        ...user,
        user_setting: nextSetting,
      });
      await editUserInfo({ body: { user_setting: nextSetting } });
    }

    toast.success(t("pages.profile.preferences.onboardingResetDone"), {
      action: {
        label: t("pages.profile.preferences.goToDashboard"),
        onClick: () => void navigate(APP_ROUTES_KEY.app.path),
      },
    });
  };

  return (
    <SettingsSection
      title={t("pages.profile.preferences.onboardingTitle")}
      description={t("pages.profile.preferences.onboardingDescription")}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => void handleReset()}
        >
          <RefreshCwIcon className="size-4" aria-hidden />
          {t("pages.profile.preferences.onboardingReset")}
        </Button>
      </div>
    </SettingsSection>
  );
};
