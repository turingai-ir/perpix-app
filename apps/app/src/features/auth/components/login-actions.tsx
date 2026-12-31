import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface LoginActionsProps {
  disabled: boolean;
  onBack: () => void;
  onForgotPassword: () => Promise<void>;
}

export function LoginActions({
  disabled,
  onBack,
  onForgotPassword,
}: LoginActionsProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <>
      <Button
        type="button"
        variant="plain"
        disabled={disabled}
        onClick={onForgotPassword}
      >
        {t("features.auth.login.forgotPassword")}
      </Button>
      <Button
        type="button"
        variant="plain"
        disabled={disabled}
        onClick={onBack}
      >
        {t("features.auth.login.changePhone")}
      </Button>
    </>
  );
}
