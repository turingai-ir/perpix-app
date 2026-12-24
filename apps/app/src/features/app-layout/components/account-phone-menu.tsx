import type { FC } from "react";
import { LogOutIcon } from "@animateicons/react/lucide";

import { edition } from "#edition";
import { Button } from "@perpix/ui/components/button";
import { useSignOutActions } from "@/features/auth";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import AppLayoutSidebarPlanCard from "./sidebar/plan-card";
import AppLayoutSidebarUserActions from "./sidebar/user-actions";

/** On a phone without a menu, the account page starts with the plan the menu would show. */
export const AccountPlan: FC = () =>
  edition.hasPhoneMenu ? null : (
    <div className="lg:hidden">
      <AppLayoutSidebarPlanCard />
    </div>
  );

/** The menu's other two entries, support and signing out, for the end of the account page. */
export const AccountActions: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { signOut, isPending } = useSignOutActions();
  if (edition.hasPhoneMenu) return null;

  return (
    <div className="flex flex-col gap-2 lg:hidden">
      <AppLayoutSidebarUserActions />
      <Button
        variant="glass"
        className="w-full justify-start rounded-control text-destructive"
        disabled={isPending}
        onClick={() => void signOut()}
      >
        <LogOutIcon aria-hidden />
        {t("pages.app.layout.sidebar.user.logout")}
      </Button>
    </div>
  );
};
