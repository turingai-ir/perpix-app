import type { FC } from "react";
import { useAtom } from "jotai";
import { MonitorIcon, MoonIcon, SunIcon } from "@animateicons/react/lucide";

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { globalAtom } from "@/shared/state";
import { THEMES, type Theme } from "@/shared/utils/consts-only";
import { useEditUserInfo, useUser } from "../../hooks/user-queries";
import { SettingsSection } from "./settings-section";

const CHOICES = [
  { theme: THEMES.SYSTEM, icon: MonitorIcon },
  { theme: THEMES.DARK, icon: MoonIcon },
  { theme: THEMES.LIGHT, icon: SunIcon },
];

/** The system, light, or dark theme, synced to the user's account and cached on this device. */
export const AppearanceSettings: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [state, setState] = useAtom(globalAtom);
  const { data: user } = useUser();
  const { mutate: editUserInfo } = useEditUserInfo();

  return (
    <SettingsSection
      title={t("pages.profile.appearance.title")}
      description={t("pages.profile.appearance.description")}
    >
      <ToggleGroup
        aria-label={t("pages.profile.appearance.title")}
        className="w-full"
        value={[state.theme]}
        onValueChange={(value) => {
          // A toggle can be pressed off; one theme is always chosen, so that is ignored.
          const theme = value[0] as Theme | undefined;
          if (!theme || theme === state.theme) return;
          setState((current) => ({ ...current, theme }));
          editUserInfo({
            body: {
              user_setting: {
                ...user?.user_setting,
                web_app: { ...user?.user_setting?.web_app, theme },
              },
            },
          });
        }}
      >
        {CHOICES.map(({ theme, icon: Icon }) => (
          <ToggleGroupItem key={theme} value={theme} className="flex-1">
            <Icon aria-hidden="true" />
            {t(`pages.profile.appearance.${theme}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </SettingsSection>
  );
};
