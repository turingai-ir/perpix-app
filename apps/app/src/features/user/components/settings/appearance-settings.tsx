import type { FC } from "react";
import { useAtom } from "jotai";
import {
  CrownIcon,
  MonitorIcon,
  MoonIcon,
  MoonStarIcon,
  SunIcon,
} from "@animateicons/react/lucide";

import { edition } from "#edition";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { usePaidPlans, usePricingFeature } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { globalAtom } from "@/shared/state";
import { THEMES, type Theme } from "@/shared/utils/consts-only";
import { useEditUserInfo, useUser } from "../../hooks/user-queries";
import { mergeWebAppSettings } from "../../model/user-settings";
import { SettingsSection } from "./settings-section";

const CHOICES = [
  { theme: THEMES.SYSTEM, icon: MonitorIcon },
  { theme: THEMES.DARK, icon: MoonIcon },
  { theme: THEMES.LIGHT, icon: SunIcon },
  { theme: THEMES.OBSIDIAN, icon: MoonStarIcon },
];

/** The system, light, dark or (for subscribers) obsidian theme, synced to the user's account and cached on this device. */
export const AppearanceSettings: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [state, setState] = useAtom(globalAtom);
  const { data: user } = useUser();
  const { mutate: editUserInfo } = useEditUserInfo();
  const { openPricingFeature } = usePricingFeature();
  // While the plan is not known nothing is locked; the theme itself only shows with an active plan.
  const isLocked = usePaidPlans().look?.kind === "free";
  // Obsidian without a plan is the dark theme, so that is what is shown as chosen.
  const shown =
    isLocked && state.theme === THEMES.OBSIDIAN ? THEMES.DARK : state.theme;

  return (
    <SettingsSection
      title={t("pages.profile.appearance.title")}
      description={t("pages.profile.appearance.description")}
    >
      <ToggleGroup
        aria-label={t("pages.profile.appearance.title")}
        className="w-full"
        value={[shown]}
        onValueChange={(value) => {
          // A toggle can be pressed off; one theme is always chosen, so that is ignored.
          const theme = value[0] as Theme | undefined;
          if (!theme || theme === state.theme) return;
          if (theme === THEMES.OBSIDIAN && isLocked) {
            openPricingFeature({ kind: edition.planKinds[0] });
            return;
          }
          setState((current) => ({ ...current, theme }));
          editUserInfo({
            body: {
              user_setting: mergeWebAppSettings(user?.user_setting, { theme }),
            },
          });
        }}
      >
        {CHOICES.map(({ theme, icon: Icon }) => (
          <ToggleGroupItem
            key={theme}
            value={theme}
            className="min-w-0 flex-1 px-2"
            aria-label={
              theme === THEMES.OBSIDIAN && isLocked
                ? t("pages.profile.appearance.obsidianLocked")
                : undefined
            }
          >
            {theme === THEMES.OBSIDIAN && isLocked ? (
              <CrownIcon aria-hidden="true" className="text-plan-crown" />
            ) : (
              <Icon aria-hidden="true" />
            )}
            {t(`pages.profile.appearance.${theme}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {isLocked ? (
        <Typography variant="footnote" tone="muted">
          {t("pages.profile.appearance.obsidianHint")}
        </Typography>
      ) : null}
    </SettingsSection>
  );
};
