import type { FC } from "react";
import { Outlet } from "react-router";
import {
  MenuIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Backdrop } from "@perpix/ui/components/backdrop";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { TooltipProvider } from "@/shared/ui/tooltip";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { APP_LAYOUT_SIDEBAR_WIDTH } from "@/shared/utils";
import { useLocation } from "react-router";
import { ErrorBoundary } from "@/shared/components/error-boundary";
import { OfflineBanner } from "@/shared/components/offline-banner";
import { RouteProgress } from "@/shared/components/route-progress";
import { PaymentRedirectPortal } from "@/features/payment";
import { AiTaskEventsProvider } from "@/features/ai-task-events";

import { ShellFx } from "./shell-fx";
import { ShellPullRefresh } from "./shell-pull-refresh";
import { ShellScrollRestoration } from "./shell-scroll-restoration";
import AppLayoutSidebar from "./sidebar";
import HeaderSlogan from "./header-slogan";
import AccountWidget from "./account-widget/account-widget";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { AppTopBar } from "./app-top-bar";
import { useAppLayout } from "../hooks/use-app-layout";

const HEADER_SURFACE_CLASS =
  "glass border-b border-glass-edge-light bg-sidebar/32 bg-[radial-gradient(ellipse_at_50%_-40%,var(--ambient-brand),transparent_65%)] inset-shadow-highlight";

export const AppLayout: FC = () => {
  const {
    appLayoutState,
    scrollAreaRef,
    sidebarRef,
    userState,
    sidebarToggleLabel,
    toggleSidebar,
  } = useAppLayout();

  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();

  if (userState.isError) {
    return (
      <div className="mx-auto flex h-dvh w-full max-w-md items-center justify-center px-4">
        <Alert variant="destructive" className="w-full">
          <TriangleAlertIcon aria-hidden />
          <AlertTitle>{t("pages.app.layout.shellErrorTitle")}</AlertTitle>
          <AlertDescription>
            {t("pages.app.layout.shellErrorDescription")}
          </AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="brand"
              onClick={() => void userState.refetch()}
            >
              <RefreshCwIcon aria-hidden />
              {t("pages.app.layout.retry")}
            </Button>
          </AlertAction>
        </Alert>
      </div>
    );
  }

  if (userState.isLoading || !userState.data) {
    return (
      <div className="mx-auto flex h-dvh w-full max-w-6xl flex-col gap-5 px-3 py-4 sm:px-5 sm:py-6">
        <Skeleton className="h-14 w-full rounded-full" />
        <Skeleton className="h-56 w-full rounded-panel" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-44 rounded-card" />
          <Skeleton className="h-44 rounded-card" />
          <Skeleton className="hidden h-44 rounded-card lg:block" />
        </div>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Backdrop />
      <ShellFx />
      <ShellPullRefresh />
      <ShellScrollRestoration />
      <RouteProgress />
      <PaymentRedirectPortal />
      <AiTaskEventsProvider />

      <main
        className="grid h-dvh w-full min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden transition-[grid-template-columns] duration-300 ease-in-out lg:grid-cols-[var(--sidebar-width,0px)_minmax(0,calc(100%-var(--sidebar-width,0px)))]"
        style={{
          ["--sidebar-width" as any]: appLayoutState.isSidebarOpen
            ? APP_LAYOUT_SIDEBAR_WIDTH
            : "0px",
        }}
      >
        <AppLayoutSidebar
          sidebarWidth={APP_LAYOUT_SIDEBAR_WIDTH}
          sidebarRef={sidebarRef}
        />
        <ScrollArea
          ref={(r) => {
            if (r) {
              scrollAreaRef.current = r;
            }
          }}
          className="relative flex h-full max-h-full min-h-0 w-full min-w-0 flex-col overflow-hidden"
          viewportClassName="[&>div]:!grid [&>div]:!min-h-full [&>div]:!grid-cols-[minmax(0,1fr)] [&>div]:!grid-rows-[auto_1fr] pb-20 lg:pb-0"
        >
          <header
            className={`${HEADER_SURFACE_CLASS} sticky top-0 z-10 hidden min-h-16 w-full min-w-0 items-center justify-between gap-3 px-4 lg:flex xl:px-5`}
          >
            <Button
              variant="glass"
              size="icon"
              shape="pill"
              aria-expanded={appLayoutState.isSidebarOpen}
              aria-label={sidebarToggleLabel}
              title={sidebarToggleLabel}
              onClick={toggleSidebar}
            >
              <MenuIcon aria-hidden="true" className="size-4" />
            </Button>
            <HeaderSlogan />
            <AccountWidget />
          </header>
          <AppTopBar />
          <OfflineBanner />
          <ErrorBoundary key={pathname} inline>
            <Outlet />
          </ErrorBoundary>
        </ScrollArea>
      </main>
      <MobileBottomNav />
    </TooltipProvider>
  );
};

export default AppLayout;
