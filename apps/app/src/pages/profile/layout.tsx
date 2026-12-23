import type { FC } from "react";
import { Outlet } from "react-router";

import { Typography } from "@perpix/ui/components/typography";
import { ProfileTabs } from "@/features/user";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const ProfileLayout: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-5 px-4 pt-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] pb-24 md:px-6 lg:py-6">
      <Typography variant="title-1" render={<h1 />}>
        {t("pages.profile.pageTitle")}
      </Typography>
      <ProfileTabs />
      <div className="min-h-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
};

export default ProfileLayout;
