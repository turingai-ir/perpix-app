import { type FC } from "react";
import { SendIcon } from "@animateicons/react/lucide";
import { buttonVariants } from "@perpix/ui/components/button";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import AppLayoutSidebarPlanCard from "./plan-card";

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
        onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
        onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
        onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
        className={cn(
          buttonVariants({ variant: "glass", size: "default" }),
          "w-full justify-start gap-2.5 rounded-control px-2.5 text-footnote font-semibold text-sidebar-foreground/90",
        )}
      >
        <SendIcon aria-hidden="true" className="size-4 text-accent-sky" />
        {t("pages.app.layout.sidebar.user.telegramSupport")}
      </a>
    </div>
  );
};

export default AppLayoutSidebarUserActions;
