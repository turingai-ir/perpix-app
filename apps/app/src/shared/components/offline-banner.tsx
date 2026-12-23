import type { FC } from "react";
import { WifiOffIcon } from "@animateicons/react/lucide";

import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate, useOnlineStatus } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

/** Slim glass strip under the top bar while the device is offline. */
export const OfflineBanner: FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  if (isOnline) return null;

  return (
    <div
      role="status"
      data-offline-banner
      className="mx-3 mt-[calc(0.5rem+env(safe-area-inset-top))] flex items-center gap-2 rounded-full glass-flat px-3 py-1.5"
    >
      <WifiOffIcon className="size-4 text-warning" aria-hidden />
      <Typography variant="footnote" weight="medium" truncate>
        {t("components.custom.offlineBanner.title")}
      </Typography>
    </div>
  );
};
