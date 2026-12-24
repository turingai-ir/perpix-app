import type { FC } from "react";
import {
  ChevronLeftIcon,
  CreditCardIcon,
  HistoryIcon,
  KeyIcon,
} from "@animateicons/react/lucide";
import { Link } from "react-router";

import { Card } from "@perpix/ui/components/card";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const ROW_CLASS =
  "focus-ring flex min-h-touch items-center gap-3 rounded-control px-3 py-2 text-subhead font-semibold text-foreground transition-colors duration-(--duration-press) hover:bg-muted/60 motion-reduce:transition-none";

/** Shortcuts to the wallet history, payments and API keys pages. */
export const AccountLinks: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const links = [
    {
      to: APP_ROUTES_KEY.profile.walletTransactions.path,
      label: t("pages.profile.settings.walletHistory"),
      icon: HistoryIcon,
    },
    {
      to: APP_ROUTES_KEY.profile.payments.path,
      label: t("pages.profile.settings.paymentHistory"),
      icon: CreditCardIcon,
    },
    {
      to: APP_ROUTES_KEY.developers.path,
      label: t("pages.developers.navLabel"),
      icon: KeyIcon,
    },
  ];

  return (
    <Card padding="sm">
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          {...iconAnimationProps()}
          className={ROW_CLASS}
        >
          <link.icon
            aria-hidden="true"
            className="size-5 text-muted-foreground"
          />
          <span className="flex-1">{link.label}</span>
          <ChevronLeftIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground ltr:rotate-180 rtl:rotate-0"
          />
        </Link>
      ))}
    </Card>
  );
};
