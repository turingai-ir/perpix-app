import type { FC } from "react";
import { Outlet } from "react-router";

import { AuthUnavailable } from "@/features/auth";
import { PaymentEventsProvider } from "@/features/payment";
import { useRootLayout } from "@/app/hooks/use-root-layout";
import { AppBackdrop } from "@/shared/components/app-backdrop";

const RootLayout: FC = () => {
  const { authStatus, pageTitle } = useRootLayout();

  return (
    <>
      <title>{pageTitle}</title>
      <AppBackdrop />
      <PaymentEventsProvider />
      {authStatus === "unavailable" ? <AuthUnavailable /> : <Outlet />}
    </>
  );
};

export default RootLayout;
