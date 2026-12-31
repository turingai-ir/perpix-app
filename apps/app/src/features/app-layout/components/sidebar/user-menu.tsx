import { memo, type FC } from "react";

import AppLayoutSidebarUserActions from "./user-actions";
import AppLayoutSidebarUserProfileMenu from "./user-profile-menu";

const AppLayoutSidebarUserMenu: FC = () => {
  return (
    <div className="flex w-full flex-col gap-2">
      <AppLayoutSidebarUserActions />
      <AppLayoutSidebarUserProfileMenu />
    </div>
  );
};

export default memo(AppLayoutSidebarUserMenu);
