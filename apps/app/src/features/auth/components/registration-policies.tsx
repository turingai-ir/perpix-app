import type { FC } from "react";

import { Typography } from "@perpix/ui/components/typography";
import { LegalLink } from "@/features/legal";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const KEY = "pages.auth.login.registrationPolicies";

interface RegistrationPoliciesProps {
  /** `start` is shown where the phone number is asked for, before anything is sent. */
  step?: "start" | "complete";
}

const RegistrationPolicies: FC<RegistrationPoliciesProps> = ({
  step = "complete",
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <Typography variant="subhead" tone="muted" className="text-center">
      {step === "start"
        ? t(`${KEY}.startDescription`)
        : t(`${KEY}.description`)}{" "}
      <LegalLink document="terms" className="text-primary underline">
        {t(`${KEY}.terms`)}
      </LegalLink>{" "}
      <span aria-hidden="true">{t(`${KEY}.separator`)}</span>{" "}
      <LegalLink document="privacy" className="text-primary underline">
        {t(`${KEY}.privacy`)}
      </LegalLink>{" "}
      {t(`${KEY}.agreementSuffix`)}
    </Typography>
  );
};

export default RegistrationPolicies;
