import type { FC } from "react";
import {
  CreditCardIcon,
  HistoryIcon,
  UserRoundIcon,
} from "@animateicons/react/lucide";
import { NavLink } from "react-router";

import { Link } from "@perpix/ui/components/link";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const ITEMS = [
  {
    to: APP_ROUTES_KEY.profile.settings.path,
    label: "pages.profile.settings.accountDetails",
    icon: UserRoundIcon,
  },
  {
    to: APP_ROUTES_KEY.profile.payments.path,
    label: "pages.profile.payments.title",
    icon: CreditCardIcon,
  },
  {
    to: APP_ROUTES_KEY.profile.walletTransactions.path,
    label: "pages.profile.walletTransactions.navLabel",
    icon: HistoryIcon,
  },
];

const LINK_CLASS =
  "focus-ring flex min-h-touch min-w-0 items-center justify-center gap-2 rounded-control px-1 whitespace-nowrap sm:px-4 text-subhead font-semibold text-muted-foreground transition-colors duration-(--duration-press) hover-capable:hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-raised motion-reduce:transition-none";

/** Section switcher for the three profile routes. */
export const ProfileTabs: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <nav aria-label={t("pages.profile.navigationLabel")}>
      <div className="grid grid-cols-3 gap-1 rounded-panel glass-flat p-1 sm:flex">
        {ITEMS.map((item) => (
          <Link
            key={item.to}
            variant="plain"
            underline="none"
            startIcon={
              <item.icon
                aria-hidden="true"
                className="size-4 shrink-0 max-sm:hidden"
              />
            }
            render={<NavLink to={item.to} />}
            className={LINK_CLASS}
          >
            {t(item.label)}
          </Link>
        ))}
      </div>
    </nav>
  );
};
