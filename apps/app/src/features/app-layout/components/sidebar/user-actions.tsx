import { type FC } from "react";
import { SendIcon } from "@animateicons/react/lucide";
import { buttonVariants } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { supportLink } from "../../model/support-link";

const AppLayoutSidebarUserActions: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const support = supportLink();

  return (
    <div className="flex w-full flex-col gap-2">
      <a
        href={support.href}
        rel="noreferrer"
        target="_blank"
        {...iconAnimationProps()}
        className={cn(
          buttonVariants({ variant: "glass", size: "default" }),
          "w-full justify-start gap-2 rounded-control px-3 text-footnote font-semibold text-sidebar-foreground/90",
        )}
      >
        <SendIcon aria-hidden="true" className="size-4 text-(--hue) hue-cyan" />
        {t(support.label)}
      </a>
    </div>
  );
};

export default AppLayoutSidebarUserActions;
