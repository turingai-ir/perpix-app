import { memo, type FC } from "react";
import { Outlet } from "react-router";

import { AuthUnavailable, useAuthStatus } from "@/features/auth";
import { PaymentEventsProvider } from "@/features/payment";
import { useRootLayout } from "@/app/hooks/use-root-layout";
import { AppBackdrop } from "@/shared/components/app-backdrop";
import {
  RouteLoadingSkeleton,
  usePendingRoutePath,
} from "@/shared/components/route-loading";
import { RouteProgress } from "@/shared/components/route-progress";

const StaticAppBackdrop = memo(AppBackdrop);
const StaticPaymentEventsProvider = memo(PaymentEventsProvider);

/** Metadata only: keeps `useLocation`/`useMatches` out of the `<Outlet />` tree so fixed layouts do not re-render. */
const RootHead: FC = memo(function RootHead() {
  const { pageTitle, pageDescription, canonicalUrl } = useRootLayout();

  return (
    <>
      <title>{pageTitle}</title>
      {pageDescription && (
        <meta name="description" content={pageDescription} />
      )}
      <meta property="og:title" content={pageTitle} />
      {pageDescription && (
        <meta property="og:description" content={pageDescription} />
      )}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
    </>
  );
});

const RootOutletBody: FC = memo(function RootOutletBody() {
  const authStatus = useAuthStatus();
  const pendingPath = usePendingRoutePath();
  const isStandalonePending =
    pendingPath !== null &&
    (pendingPath.startsWith("/studio/") ||
      pendingPath.startsWith("/payment") ||
      pendingPath.startsWith("/auth"));

  if (authStatus === "unavailable") {
    return <AuthUnavailable />;
  }
  if (isStandalonePending) {
    return (
      <div className="flex h-dvh w-full items-center justify-center">
        <RouteLoadingSkeleton pathname={pendingPath} />
      </div>
    );
  }
  return <Outlet />;
});

const RootLayout: FC = () => (
  <>
    <StaticAppBackdrop />
    <RouteProgress />
    <StaticPaymentEventsProvider />
    <RootHead />
    <RootOutletBody />
  </>
);

export default RootLayout;
