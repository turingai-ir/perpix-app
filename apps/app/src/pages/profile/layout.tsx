import type { FC } from "react";
import { Outlet, useLocation } from "react-router";

import { UserRoundIcon } from "@animateicons/react/lucide";
import { edition } from "#edition";
import { PageHeader } from "@perpix/ui/components/page-header";
import { ProfileTabs } from "@/features/user";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const ProfileLayout: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const hasBackButton = !edition.rootPaths.includes(useLocation().pathname);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6 md:gap-5 md:px-6 lg:py-6">
      <PageHeader
        title={t("pages.profile.pageTitle")}
        icon={<UserRoundIcon />}
        insetStart={hasBackButton}
      />
      <ProfileTabs />
      <div className="min-h-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
};

export default ProfileLayout;
