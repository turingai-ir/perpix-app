import { Component, type ErrorInfo, type ReactNode } from "react";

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
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    captureError(error, errorInfo.componentStack ?? undefined);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.inline) {
        return (
          <ErrorState onRetry={() => this.setState({ hasError: false })} />
        );
      }
      return <ErrorFallbackPage />;
    }

    return this.props.children;
  }
}

function ErrorFallbackPage() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 text-center text-foreground">
      <p className="text-base leading-7 font-medium sm:text-lg">
        {t("components.custom.errorBoundary.fallbackMessage")}
      </p>
    </main>
  );
}

export { ErrorBoundary, ErrorFallbackPage };
