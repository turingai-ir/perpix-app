import { memo, type FC } from "react";
import { Outlet } from "react-router";

import { AuthUnavailable } from "@/features/auth";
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

const RootOutletBody: FC = () => {
  const { authStatus, pageTitle, pageDescription, canonicalUrl } =
    useRootLayout();
  const pendingPath = usePendingRoutePath();
  const isStandalonePending =
    pendingPath !== null &&
    (pendingPath.startsWith("/studio/") ||
      pendingPath.startsWith("/payment") ||
      pendingPath.startsWith("/auth"));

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
      {authStatus === "unavailable" ? (
        <AuthUnavailable />
      ) : isStandalonePending ? (
        <div className="flex h-dvh w-full items-center justify-center">
          <RouteLoadingSkeleton pathname={pendingPath} />
        </div>
      ) : (
        <Outlet />
      )}
    </>
  );
};

const RootLayout: FC = () => (
  <>
    <StaticAppBackdrop />
    <RouteProgress />
    <StaticPaymentEventsProvider />
    <RootOutletBody />
  </>
);

export default RootLayout;
