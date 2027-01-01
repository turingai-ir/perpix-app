import {
  memo,
  useCallback,
  useEffect,
  type CSSProperties,
  type FC,
} from "react";
import { Outlet } from "react-router";
import { RefreshCwIcon, TriangleAlertIcon } from "@animateicons/react/lucide";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { TooltipProvider } from "@perpix/ui/components/tooltip";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { APP_LAYOUT_SIDEBAR_WIDTH } from "@/shared/utils";
import { useLocation } from "react-router";
import { ErrorBoundary } from "@/shared/components/error-boundary";
import { OfflineBanner } from "@/shared/components/offline-banner";
import {
  RouteLoadingSkeleton,
  usePendingRoutePath,
} from "@/shared/components/route-loading";
import { scheduleIdleRoutePreload } from "@/app/router/route-preload";
import { PaymentRedirectPortal } from "@/features/payment";
import { usePlanLook } from "@/features/pricing";
import { AiTaskEventsProvider } from "@/features/ai-task-events";
import { SupportEvents } from "@/features/support";

import { ShellPullRefresh } from "./shell-pull-refresh";
import { ShellScrollRestoration } from "./shell-scroll-restoration";
import AppLayoutSidebar from "./sidebar";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MobileBackButton } from "./mobile-back-button";
import { useAppLayout } from "../hooks/use-app-layout";

const MAIN_STYLE = {
  "--sidebar-width": APP_LAYOUT_SIDEBAR_WIDTH,
} as CSSProperties;

const AppLayoutOutlet: FC = () => {
  const { pathname } = useLocation();
  const pendingPath = usePendingRoutePath();
  // Key by top-level section so sibling subroutes (e.g. /profile/settings -> /profile/payments) keep their layout mounted.
  const sectionKey = pathname.split("/")[1] ?? "";

  return (
    // The studio fills the page, so its composer sits at the end even before the first result.
    <div className="min-h-0 min-w-0 [view-transition-name:page-content] has-[[data-generation-studio]]:row-start-2 has-[[data-generation-studio]]:grid has-[[data-generation-studio]]:grid-cols-[minmax(0,1fr)]">
      <ErrorBoundary key={sectionKey} inline>
        {pendingPath ? (
          <RouteLoadingSkeleton pathname={pendingPath} />
        ) : (
          <Outlet />
        )}
      </ErrorBoundary>
    </div>
  );
};

const AppLayoutBase: FC = () => {
  const { scrollAreaRef, userState } = useAppLayout();
  usePlanLook();

  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  useEffect(() => {
    scheduleIdleRoutePreload();
  }, []);

  const setScrollAreaRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) scrollAreaRef.current = node;
    },
    [scrollAreaRef],
  );

  if (userState.isError) {
    return (
      <div className="mx-auto flex h-dvh w-full max-w-md items-center justify-center px-4">
        <Alert
          variant="destructive"
          surface="glass"
          icon={<TriangleAlertIcon aria-hidden />}
          className="w-full"
        >
          <AlertTitle>{t("pages.app.layout.shellErrorTitle")}</AlertTitle>
          <AlertDescription>
            {t("pages.app.layout.shellErrorDescription")}
          </AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="tinted"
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

  return (
    <TooltipProvider>
      <ShellPullRefresh />
      <ShellScrollRestoration />
      <PaymentRedirectPortal />
      <AiTaskEventsProvider />
      <SupportEvents />

      <main
        className="grid h-dvh w-full min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden lg:grid-cols-[var(--sidebar-width,0px)_minmax(0,calc(100%-var(--sidebar-width,0px)))]"
        style={MAIN_STYLE}
      >
        <AppLayoutSidebar sidebarWidth={APP_LAYOUT_SIDEBAR_WIDTH} />
        <ScrollArea
          ref={setScrollAreaRef}
          overscroll="contain"
          className="relative flex h-full max-h-full min-h-0 w-full min-w-0 flex-col overflow-hidden"
          viewportClassName="[&>div]:!grid [&>div]:!min-h-full [&>div]:!grid-cols-[minmax(0,1fr)] [&>div]:!grid-rows-[auto_1fr] pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 [html[data-keyboard]_&]:pb-0"
        >
          <OfflineBanner />
          <AppLayoutOutlet />
        </ScrollArea>
      </main>
      {/* The phone's clock and icons sit on the page: what scrolls under them fades out. */}
      <div
        aria-hidden
        className="scroll-edge-top pointer-events-none fixed inset-x-0 top-0 z-20 h-[calc(env(safe-area-inset-top)*1.25)] lg:hidden"
      />
      {/* And what scrolls under the floating bar fades into the page. */}
      <div
        aria-hidden
        className="scroll-edge-bottom pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[calc(4.5rem+env(safe-area-inset-bottom))] lg:hidden [html[data-keyboard]_&]:hidden"
      />
      <MobileBackButton />
      <MobileBottomNav />
    </TooltipProvider>
  );
};

export const AppLayout = memo(AppLayoutBase);
export default AppLayout;
