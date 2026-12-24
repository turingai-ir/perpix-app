import type { FC } from "react";
import { Outlet, useLocation } from "react-router";

import { edition } from "#edition";
import { Typography } from "@perpix/ui/components/typography";
import { ProfileTabs } from "@/features/user";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { cn } from "@/shared/lib/utils";

const ProfileLayout: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const hasBackButton = !edition.rootPaths.includes(useLocation().pathname);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6 md:gap-5 md:px-6 lg:py-6">
      <Typography
        variant="title-1"
        // On a phone the title shares its row with the shell's floating back button.
        className={cn(
          "max-lg:flex max-lg:min-h-touch max-lg:items-center max-lg:text-title-2",
          hasBackButton && "max-lg:ps-14",
        )}
        render={<h1 />}
      >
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
