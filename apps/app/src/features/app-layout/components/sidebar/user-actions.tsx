import { type FC } from "react";
import { TelegramLogoIcon } from "@phosphor-icons/react";

import { buttonVariants } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import AppLayoutSidebarPlanCard from "./plan-card";
import { GLASS_PRESS_CLASS } from "./sidebar-styles";

const AppLayoutSidebarUserActions: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const telegramSupportUrl = import.meta.env.VITE_APP_TELEGRAM_SUPPORT;

  return (
    <div className="flex w-full flex-col gap-2">
      <AppLayoutSidebarPlanCard />
      <a
        href={telegramSupportUrl}
        rel="noreferrer"
        target="_blank"
        className={cn(
          buttonVariants({ variant: "ghost", size: "lg" }),
          GLASS_PRESS_CLASS,
          "w-full justify-start gap-3 rounded-2xl border border-foreground/10 bg-foreground/4 text-xs font-semibold text-sidebar-foreground/85",
        )}
      >
        <TelegramLogoIcon
          weight="fill"
          aria-hidden="true"
          className="size-4 text-accent-sky"
        />
        {t("pages.app.layout.sidebar.user.telegramSupport")}
      </a>
    </div>
  );
};

export default AppLayoutSidebarUserActions;
