import { ChangePasswordForm } from "@/features/auth";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

import { SettingsSection } from "./settings-section";

export function PasswordSecurity() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <SettingsSection
      title={t("features.auth.changePassword.title")}
      description={t("features.auth.changePassword.description")}
    >
      <ChangePasswordForm />
    </SettingsSection>
  );
}
