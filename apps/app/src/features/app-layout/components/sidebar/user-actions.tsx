import { type FC } from "react";
import { Link } from "react-router";
import { SendIcon } from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import { buttonVariants } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useSupportEntry } from "../../hooks/use-support-entry";

const AppLayoutSidebarUserActions: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const support = useSupportEntry();
  const linkProps = {
    ...iconAnimationProps(),
    className: cn(
      buttonVariants({ variant: "glass", size: "default" }),
      "w-full justify-start gap-2 rounded-control px-3 text-footnote font-semibold text-sidebar-foreground/90",
    ),
  };
  const body = (
    <>
      <SendIcon aria-hidden="true" className="size-4 text-(--hue) hue-cyan" />
      {t(support.label)}
      {support.unread ? (
        <Badge
          count={support.unread}
          variant="destructive"
          size="xs"
          className="ms-auto"
        />
      ) : null}
    </>
  );

  return (
    <div className="flex w-full flex-col gap-2">
      {support.inApp ? (
        <Link to={support.href} {...linkProps}>
          {body}
        </Link>
      ) : (
        <a href={support.href} rel="noreferrer" target="_blank" {...linkProps}>
          {body}
        </a>
      )}
    </div>
  );
};

export default AppLayoutSidebarUserActions;
