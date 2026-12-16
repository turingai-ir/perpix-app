import type { FC } from "react";
import {
  CreditCardIcon,
  HistoryIcon,
  SettingsIcon,
  UserRoundIcon,
} from "@animateicons/react/lucide";
import { NavLink } from "react-router";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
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
    to: APP_ROUTES_KEY.profile.preferences.path,
    label: "pages.profile.preferences.title",
    icon: SettingsIcon,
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
  "focus-ring flex min-h-touch shrink-0 items-center gap-2 rounded-control px-4 text-subhead font-semibold text-muted-foreground transition-colors duration-(--duration-press) hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-raised motion-reduce:transition-none";

/** Section switcher for the three profile routes. */
export const ProfileTabs: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <nav aria-label={t("pages.profile.navigationLabel")}>
      <ScrollArea
        orientation="horizontal"
        className="rounded-panel glass-flat p-1"
      >
        <div className="flex gap-1">
          {ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={LINK_CLASS}>
              <item.icon aria-hidden="true" className="size-4 shrink-0" />
              {t(item.label)}
            </NavLink>
          ))}
        </div>
      </ScrollArea>
    </nav>
  );
};
