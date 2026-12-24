import { type FC } from "react";
import { SendIcon } from "@animateicons/react/lucide";
import { buttonVariants } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";
import { supportMailto } from "@/features/legal";

const AppLayoutSidebarUserActions: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  // The stores do not accept a messenger as the way to get service.
  const isStore = isStoreBuild();
  const supportUrl = isStore
    ? supportMailto()
    : import.meta.env.VITE_APP_TELEGRAM_SUPPORT;

  return (
    <div className="flex w-full flex-col gap-2">
      <a
        href={supportUrl}
        rel="noreferrer"
        target="_blank"
        {...iconAnimationProps()}
        className={cn(
          buttonVariants({ variant: "glass", size: "default" }),
          "w-full justify-start gap-2.5 rounded-control px-2.5 text-footnote font-semibold text-sidebar-foreground/90",
        )}
      >
        <SendIcon aria-hidden="true" className="size-4 text-accent-sky" />
        {isStore
          ? t("pages.legal.settings.support")
          : t("pages.app.layout.sidebar.user.telegramSupport")}
      </a>
    </div>
  );
};

export default AppLayoutSidebarUserActions;
