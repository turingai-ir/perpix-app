import {
  CreditCardIcon,
  SettingsIcon,
  WalletIcon,
} from "@animateicons/react/lucide";

import { edition } from "#edition";
import type { EditionNavItem } from "@/app/edition/types";
import { APP_ROUTES_KEY } from "@/app/router/routes";

const { profile } = APP_ROUTES_KEY;

const WALLET_PLACE: EditionNavItem = {
  key: "wallet",
  label: "pages.profile.walletTransactions.navLabel",
  href: profile.walletTransactions.path,
  Icon: WalletIcon,
};

const ACCOUNT_PLACES: EditionNavItem[] = [
  ...(edition.hasWallet ? [WALLET_PLACE] : []),
  {
    key: "payments",
    label: "pages.profile.payments.title",
    href: profile.payments.path,
    Icon: CreditCardIcon,
  },
  {
    key: "settings",
    label: "pages.profile.preferences.title",
    href: profile.settings.path,
    Icon: SettingsIcon,
  },
];

const tabPaths = new Set(edition.tabs.map(({ href }) => href));

/** What the phone menu leads to: the places the tab bar under it does not already have, then the account's. */
export const PHONE_PLACES: EditionNavItem[] = [
  ...edition.sidebar.filter(({ href }) => !tabPaths.has(href)),
  ...ACCOUNT_PLACES,
];
