import { Component, type ErrorInfo, type ReactNode } from "react";

import {
  forceReloadApp,
  isChunkLoadError,
  reloadOnce,
} from "@/app/router/dynamic-import-recovery";
import { useAppTranslate } from "@/shared/hooks";
import { captureError } from "@/shared/lib/observability";
import { APP_I18_KEYS } from "@/shared/i18n";
import { ErrorState } from "./error-state";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Render a retryable in-place error instead of the full-screen fallback (keeps the app shell). */
  inline?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    isChunkError: false,
  };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (isChunkLoadError(error)) {
      reloadOnce();
    }
    captureError(error, errorInfo.componentStack ?? undefined);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.inline) {
        return this.state.isChunkError ? (
          <ChunkUpdateFallback />
        ) : (
          <ErrorState
            onRetry={() =>
              this.setState({ hasError: false, isChunkError: false })
            }
          />
        );
      }
      return <ErrorFallbackPage isChunkError={this.state.isChunkError} />;
    }

    return this.props.children;
  }
}

function ChunkUpdateFallback() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <ErrorState
      title={t("components.custom.errorBoundary.updateTitle")}
      description={t("components.custom.errorBoundary.updateDescription")}
      onRetry={forceReloadApp}
    />
  );
}

function ErrorFallbackPage({ isChunkError = false }: { isChunkError?: boolean }) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 text-foreground">
      <ErrorState
        title={
          isChunkError
            ? t("components.custom.errorBoundary.updateTitle")
            : undefined
        }
        description={
          isChunkError
            ? t("components.custom.errorBoundary.updateDescription")
            : t("components.custom.errorBoundary.fallbackMessage")
        }
        onRetry={forceReloadApp}
      />
    </main>
  );
}

export { ErrorBoundary, ErrorFallbackPage };
