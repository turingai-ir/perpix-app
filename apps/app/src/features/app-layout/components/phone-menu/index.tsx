import { memo, type FC } from "react";
import { LogOutIcon, SendIcon, XIcon } from "@animateicons/react/lucide";

import { edition } from "#edition";
import RecentWork from "#edition/task-history";
import { Button } from "@perpix/ui/components/button";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import { useSignOutActions } from "@/features/auth";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { PHONE_PLACES } from "../../model/phone-places";
import { useSupportEntry } from "../../hooks/use-support-entry";
import AppLayoutSidebarPlanCard from "../sidebar/plan-card";
import { AccountRow } from "./account-row";
import { ExternalTile, PlaceTile } from "./place-tile";

interface PhoneMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenWalletCharge: () => void;
}

/** Apart from the sheet, so that opening and closing it does not render the whole menu again. */
const PhoneMenuBody = memo(function PhoneMenuBody({
  onOpenWalletCharge,
}: Pick<PhoneMenuProps, "onOpenWalletCharge">) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { signOut, isPending } = useSignOutActions();
  const title = t("pages.app.layout.sidebar.toggle.menu");
  const support = useSupportEntry();
  const supportTile = {
    href: support.href,
    icon: <SendIcon aria-hidden />,
    children: support.unread
      ? t("pages.app.layout.phoneMenu.supportUnread", {
          count: support.unread.toLocaleString("fa-IR"),
        })
      : t("pages.app.layout.phoneMenu.support"),
  };

  return (
    <>
      <SheetTitle className="sr-only">{title}</SheetTitle>
      <div className="mx-auto flex w-full max-w-3xl shrink-0 items-center gap-2">
        <AccountRow />
        <SheetClose
          aria-label={t("common.close")}
          render={<Button variant="subtle" size="icon-sm" />}
        >
          <XIcon aria-hidden />
        </SheetClose>
      </div>
      <SheetBody>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
          <nav
            aria-label={title}
            className="grid gap-3 md:grid-cols-2 short:grid-cols-2"
          >
            <AppLayoutSidebarPlanCard
              surface="flat"
              onOpenWalletCharge={
                edition.hasWallet ? onOpenWalletCharge : undefined
              }
            />
            <ul className="m-0 grid list-none grid-cols-3 content-start gap-2 p-0">
              {PHONE_PLACES.map(
                ({ key, href, label, shortLabel, Icon, hue }) => (
                  <li key={key} className="min-w-0">
                    <PlaceTile
                      href={href}
                      icon={<Icon aria-hidden />}
                      hue={hue}
                    >
                      {t(shortLabel ?? label)}
                    </PlaceTile>
                  </li>
                ),
              )}
              <li className="min-w-0">
                {support.inApp ? (
                  <PlaceTile {...supportTile} />
                ) : (
                  <ExternalTile {...supportTile} />
                )}
              </li>
            </ul>
          </nav>
          {edition.hasTaskHistory ? <RecentWork layout="row" /> : null}
          <Button
            variant="plain"
            size="sm"
            className="self-center text-destructive"
            disabled={isPending}
            onClick={() => void signOut()}
          >
            <LogOutIcon aria-hidden />
            {t("pages.app.layout.sidebar.user.logout")}
          </Button>
        </div>
      </SheetBody>
    </>
  );
});

/**
 * The menu of a phone and a tablet: the account and what the tab bar has no room for, as wide as the screen and seen
 * at once. It is not the desktop sidebar in a narrow drawer; the places the tabs already have are left out.
 */
export const PhoneMenu: FC<PhoneMenuProps> = ({
  open,
  onOpenChange,
  onOpenWalletCharge,
}) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent>
      <PhoneMenuBody onOpenWalletCharge={onOpenWalletCharge} />
    </SheetContent>
  </Sheet>
);
