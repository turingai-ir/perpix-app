import { useEffect } from "react";
import { useRouteError } from "react-router";
import { isChunkLoadError, reloadOnce } from "./dynamic-import-recovery";
import { AppBackdrop } from "@/shared/components/app-backdrop";
import { ErrorFallbackPage } from "@/shared/components/error-boundary";
import { captureError } from "@/shared/lib/observability";

export function RouteErrorFallback() {
  const error = useRouteError();
  const isChunkError = isChunkLoadError(error);

  useEffect(() => {
    if (isChunkError) {
      reloadOnce();
    }
    captureError(error);
  }, [error, isChunkError]);

  return (
    <>
      <AppBackdrop />
      <ErrorFallbackPage isChunkError={isChunkError} />
    </>
  );
}
