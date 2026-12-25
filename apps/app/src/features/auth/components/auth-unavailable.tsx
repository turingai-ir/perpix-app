import { useEffect, useEffectEvent, useState, type FC } from "react";
import { useLocation, useNavigate } from "react-router";

import { getLoginPath } from "../model/auth-navigation";

import { retryBootstrap } from "../services/session-manager";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

/** Shown when the session check failed for network/server reasons, not credentials. */
export const AuthUnavailable: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const [isRetrying, setIsRetrying] = useState(false);

  const retry = async () => {
    setIsRetrying(true);
    const status = await retryBootstrap();
    setIsRetrying(false);
    if (status === "anonymous") {
      void navigate(getLoginPath(pathname + search + hash), { replace: true });
    }
  };

  // Mostly there was no network yet: try again by itself once it is back or the user returns.
  const retryByItself = useEffectEvent(() => {
    if (!isRetrying && document.visibilityState === "visible") void retry();
  });
  useEffect(() => {
    const onChange = () => retryByItself();
    window.addEventListener("online", onChange);
    document.addEventListener("visibilitychange", onChange);
    return () => {
      window.removeEventListener("online", onChange);
      document.removeEventListener("visibilitychange", onChange);
    };
  }, []);

  return (
    <main
      role="alert"
      className="grid h-dvh w-full place-content-center justify-items-center gap-4 p-4 text-center"
    >
      <Typography variant="title-2">
        {t("features.auth.bootstrap.unavailableTitle")}
      </Typography>
      <Typography variant="body">
        {t("features.auth.bootstrap.unavailableDescription")}
      </Typography>
      <Button variant="tinted" onClick={retry} disabled={isRetrying}>
        {t("features.auth.bootstrap.retry")}
      </Button>
    </main>
  );
};
