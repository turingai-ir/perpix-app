import type { FC } from "react";

import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const defaultPerpixMainUrl = "https://perpixai.ir";

function getPerpixMainUrl(): URL {
  const configuredPerpixMainUrl = import.meta.env.VITE_PERPIX_MAIN_URL;

  try {
    return new URL(configuredPerpixMainUrl || defaultPerpixMainUrl);
  } catch {
    return new URL(defaultPerpixMainUrl);
  }
}

const perpixMainUrl = getPerpixMainUrl();
const termsUrl = new URL("/terms/", perpixMainUrl).toString();
const privacyUrl = new URL("/privacy/", perpixMainUrl).toString();

const RegistrationPolicies: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <Typography variant="subhead" tone="muted" className="text-center">
      {t("pages.auth.login.registrationPolicies.description")}{" "}
      <a
        className="text-primary underline"
        href={termsUrl}
        target="_blank"
        rel="noreferrer"
      >
        {t("pages.auth.login.registrationPolicies.terms")}
      </a>{" "}
      <span aria-hidden="true">
        {t("pages.auth.login.registrationPolicies.separator")}
      </span>{" "}
      <a
        className="text-primary underline"
        href={privacyUrl}
        target="_blank"
        rel="noreferrer"
      >
        {t("pages.auth.login.registrationPolicies.privacy")}
      </a>{" "}
      {t("pages.auth.login.registrationPolicies.agreementSuffix")}
    </Typography>
  );
};

export default RegistrationPolicies;
