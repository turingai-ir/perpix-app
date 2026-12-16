import type { FC, RefObject } from "react";
import {
  ChevronsUpDownIcon,
  CrownIcon,
  DownloadIcon,
  LogOutIcon,
  UserRoundIcon,
} from "@animateicons/react/lucide";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import AppLayoutSidebarUserAvatar from "./user-avatar";
import { IconTile } from "./sidebar-parts";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { cn } from "@perpix/ui/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@perpix/ui/components/dropdown-menu";
import { useSidebarUserProfile } from "../../hooks/use-sidebar-user-profile";

type UserProfileMenuProps = {
  canInstall: boolean;
  isInstallPending: boolean;
  isIosGuideOpen: boolean;
  requestInstall: () => Promise<void>;
  triggerRef: RefObject<HTMLButtonElement | null>;
};

const MENU_ITEM_CLASS =
  "min-h-11 cursor-pointer gap-2.5 rounded-control px-2 py-1.5 text-footnote font-semibold data-highlighted:bg-primary/12 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";

const MENU_ICON_CLASS =
  "size-8 rounded-control border-transparent bg-primary/10 text-primary";

type ProfileTextProps = {
  title: string;
  subtitle: string;
  badge?: boolean;
  loading?: boolean;
};

const ProfileText: FC<ProfileTextProps> = ({
  title,
  subtitle,
  badge,
  loading,
}) => (
  <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-start">
    <span className="w-full truncate text-footnote font-bold">{title}</span>
    {loading ? (
      <Skeleton className="mt-0.5 h-3.5 w-20 rounded-full" />
    ) : badge ? (
      <Badge variant="tinted" size="sm" className="max-w-full">
        {subtitle}
      </Badge>
    ) : (
      <small className="w-full truncate text-caption text-muted-foreground">
        {subtitle}
      </small>
    )}
  </div>
);

const AppLayoutSidebarUserProfileMenu: FC<UserProfileMenuProps> = ({
  canInstall,
  isInstallPending,
  isIosGuideOpen,
  requestInstall,
  triggerRef,
}) => {
  const {
    t,
    isPlanLoading,
    planName,
    navigateToProfile,
    handleOpenPricing,
    handleSignOut,
    isSignOutPending,
  } = useSidebarUserProfile();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="mt-auto"
        render={
          <Button
            ref={triggerRef}
            variant="glass"
            size="lg"
            className="group/profile h-auto min-h-13 w-full justify-start gap-3 rounded-control px-2.5 py-2 text-foreground [&_[data-slot=avatar]]:border [&_[data-slot=avatar]]:border-primary/30 [&_[data-slot=avatar]]:bg-primary/14"
          />
        }
      >
        <AppLayoutSidebarUserAvatar />
        <ProfileText
          title={t("pages.app.layout.sidebar.user.account")}
          subtitle={planName}
          loading={isPlanLoading}
        />
        <ChevronsUpDownIcon
          className="size-4 flex-none text-muted-foreground transition-transform duration-200 group-data-popup-open/profile:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        positionerClassName="z-70"
        className="z-70 w-(--anchor-width) min-w-56 rounded-card glass p-2 shadow-modal"
        side="top"
        align="end"
        sideOffset={8}
        finalFocus={!isIosGuideOpen}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="rounded-control bg-primary/8 p-2.5">
            <div className="flex items-center gap-2.5 [&_[data-slot=avatar]]:border [&_[data-slot=avatar]]:border-primary/25 [&_[data-slot=avatar]]:bg-primary/12">
              <AppLayoutSidebarUserAvatar />
              <ProfileText
                title={t("pages.app.layout.sidebar.user.membership")}
                subtitle={planName}
                badge
                loading={isPlanLoading}
              />
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuGroup className="mt-2 grid gap-1">
          <DropdownMenuItem
            className={MENU_ITEM_CLASS}
            onClick={navigateToProfile}
            onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
          >
            <IconTile data-slot="icon-tile" className={MENU_ICON_CLASS}>
              <UserRoundIcon aria-hidden="true" />
            </IconTile>
            <span>{t("pages.app.layout.sidebar.user.manageAccount")}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className={MENU_ITEM_CLASS}
            onClick={handleOpenPricing}
            onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
          >
            <IconTile data-slot="icon-tile" className={MENU_ICON_CLASS}>
              <CrownIcon aria-hidden="true" />
            </IconTile>
            <span>{t("pages.app.layout.sidebar.user.plan.manage")}</span>
          </DropdownMenuItem>
          {canInstall ? (
            <DropdownMenuItem
              className={cn(
                MENU_ITEM_CLASS,
                "[&_[data-slot=icon-tile]]:border-accent-sky/25 [&_[data-slot=icon-tile]]:bg-accent-sky/10 [&_[data-slot=icon-tile]]:text-accent-sky",
              )}
              disabled={isInstallPending}
              onClick={() => void requestInstall()}
              onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
              onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
              onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
            >
              <IconTile data-slot="icon-tile" className={MENU_ICON_CLASS}>
                <DownloadIcon aria-hidden="true" />
              </IconTile>
              <span>{t("features.pwaInstall.action")}</span>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            className={cn(
              MENU_ITEM_CLASS,
              "mt-1 text-destructive data-highlighted:bg-destructive/12 [&_[data-slot=icon-tile]]:border-destructive/25 [&_[data-slot=icon-tile]]:bg-destructive/10 [&_[data-slot=icon-tile]]:text-destructive",
            )}
            disabled={isSignOutPending}
            onClick={handleSignOut}
            onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
          >
            <IconTile data-slot="icon-tile" className={MENU_ICON_CLASS}>
              <LogOutIcon aria-hidden="true" />
            </IconTile>
            <span>{t("pages.app.layout.sidebar.user.logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AppLayoutSidebarUserProfileMenu;
