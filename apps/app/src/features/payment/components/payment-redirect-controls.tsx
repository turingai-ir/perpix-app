import { useCallback, useEffect, useRef } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

export function PaymentRedirectControls({
  paymentUrl,
  onEdit,
  onBeforeRedirect,
}: {
  paymentUrl: string;
  onEdit?: () => void;
  onBeforeRedirect?: () => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const redirected = useRef(false);

  const redirect = useCallback(() => {
    if (redirected.current) return;
    redirected.current = true;
    onBeforeRedirect?.();
    window.location.assign(paymentUrl);
  }, [onBeforeRedirect, paymentUrl]);

  useEffect(() => {
    const allowAgain = () => {
      if (document.visibilityState === "visible") redirected.current = false;
    };
    document.addEventListener("visibilitychange", allowAgain);
    return () => document.removeEventListener("visibilitychange", allowAgain);
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="brand"
        className="h-touch w-full text-sm font-semibold transition-transform duration-150 active:scale-[0.98]"
        onClick={redirect}
      >
        {t("pages.payment.redirect.continue")}
      </Button>
      {onEdit ? (
        <Button
          type="button"
          variant="ghost"
          className="h-touch w-full"
          onClick={onEdit}
        >
          {t("pages.app.layout.sidebar.balanceCard.chargeWallet.editAmount")}
        </Button>
      ) : null}
    </div>
  );
}
