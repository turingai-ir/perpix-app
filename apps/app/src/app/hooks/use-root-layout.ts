import { useEffect, useRef } from "react";
import { useLocation, useMatches } from "react-router";
import { toast } from "@perpix/ui/components/toast";

import {
  FetchHttpError,
  FetchNetworkError,
  FetchTimeoutError,
} from "@/shared/utils/custom-fetch/fetch-errors";
import { HttpStatus } from "@/shared/utils";
import { useAppTranslate } from "@/shared/hooks";
import { getViewportBreakpoints } from "@/shared/hooks/use-viewport-breakpoint";
import { appEventBus, isApiErrorClaimed } from "@/shared/lib/event-bus";
import { useAuthStatus, useSessionLifecycle } from "@/features/auth";
import {
  isCaptionLimitError,
  parseUpgradeRequired,
  usePricingFeature,
} from "@/features/pricing";
import { useCloseSidebar } from "@/features/app-layout";

const AUTH_ENDPOINT_PREFIX = "/api/v1/auth/";
const AUTH_ENDPOINTS_WITH_OWN_ERRORS = "api-tokens";

/**
 * Reading the plan of a user who has none answers 426, and listing caption presets already falls back to the
 * built-in gallery with an inline retry. Neither is a blocked user action: opening the plans for them would
 * throw the sheet over the editor on load and again after every refetch, however often the user closes it.
 */
const isSilentUpgradeRead = (error: FetchHttpError): boolean => {
  const method =
    typeof error.request === "string"
      ? "get"
      : error.request.method.toLowerCase();
  if (method !== "get") return false;
  const url =
    typeof error.request === "string" ? error.request : error.request.url;
  const { pathname } = new URL(url, window.location.origin);
  return (
    pathname.endsWith("/user/subscription/active") ||
    pathname.endsWith("/studio/caption-presets")
  );
};

const isAuthEndpointError = (error: unknown): boolean => {
  if (!(error instanceof FetchHttpError)) return false;
  const url =
    typeof error.request === "string" ? error.request : error.request.url;
  const { pathname } = new URL(url, window.location.origin);

  return (
    pathname.startsWith(AUTH_ENDPOINT_PREFIX) &&
    !pathname.startsWith(AUTH_ENDPOINT_PREFIX + AUTH_ENDPOINTS_WITH_OWN_ERRORS)
  );
};

const HAS_PERSIAN_RE = /[\u0600-\u06FF]/;
const TOAST_COOLDOWN_MS = 4000;
const recentToasts = new Map<string, number>();

function toastErrorOnce(key: string, message: string) {
  const now = Date.now();
  const prev = recentToasts.get(key) ?? 0;
  if (now - prev < TOAST_COOLDOWN_MS) return;
  recentToasts.set(key, now);
  toast.error(message);
}

function humanizeApiDetail(detail: unknown, fallback: string): string {
  if (typeof detail === "string") {
    const trimmed = detail.trim();
    return trimmed && HAS_PERSIAN_RE.test(trimmed) ? trimmed : fallback;
  }
  if (Array.isArray(detail)) {
    for (const item of detail) {
      if (
        item &&
        typeof item === "object" &&
        "msg" in item &&
        typeof item.msg === "string" &&
        HAS_PERSIAN_RE.test(item.msg)
      ) {
        return item.msg.trim();
      }
    }
  }
  return fallback;
}

export function useRootLayout() {
  const { t } = useAppTranslate();
  const authStatus = useAuthStatus();
  useSessionLifecycle();
  const { openPricingFeature, closePricingFeature } = usePricingFeature();
  const location = useLocation();
  const closeSidebar = useCloseSidebar();
  const previousPathnameRef = useRef(location.pathname);

  useEffect(() => {
    const errorhandler = async (error: unknown) => {
      if (
        error instanceof FetchNetworkError ||
        error instanceof FetchTimeoutError
      ) {
        toastErrorOnce("network", t("common.fetchErrors.network"));
        return;
      }

      if (isAuthEndpointError(error)) {
        return;
      }

      if (error instanceof FetchHttpError && (await isApiErrorClaimed(error))) {
        return;
      }

      if (
        error instanceof FetchHttpError &&
        error.response.status >= HttpStatus.INTERNAL_SERVER_ERROR
      ) {
        const isNonGet =
          typeof error.request !== "string" &&
          error.request.method.toLowerCase() !== "get";
        // An unavailable service on a mutation carries a message written for the user (say, a model not switched on).
        if (
          isNonGet &&
          error.response.status === HttpStatus.SERVICE_UNAVAILABLE
        ) {
          let message = t("common.fetchErrors.serverError");
          try {
            const parseError = await error.response.clone().json();
            if (typeof parseError?.detail === "string") {
              message = parseError.detail;
            }
          } catch {
            /* empty */
          }
          toast.error(message);
          return;
        }
        toastErrorOnce("server", t("common.fetchErrors.serverError"));
        return;
      }

      if (
        error instanceof FetchHttpError &&
        error.response.status === HttpStatus.UPGRADE_REQUIRED &&
        !isSilentUpgradeRead(error)
      ) {
        const parsedError = await error.parseJson();
        const requestUrl =
          typeof error.request === "string" ? error.request : error.request.url;
        const isStudioContext =
          window.location.pathname.startsWith("/studio") ||
          /\/(studio|caption|transcript)/i.test(requestUrl);
        openPricingFeature(
          parseUpgradeRequired(parsedError, {
            defaultKind: isStudioContext ? "caption" : "core",
          }),
        );
      }

      if (
        error instanceof FetchHttpError &&
        typeof error.request !== "string" &&
        error.request.method.toLowerCase() !== "get"
      ) {
        const fallback = t("common.fetchErrors.serverError");
        if (
          error.response.status === HttpStatus.UNPROCESSABLE_ENTITY ||
          error.response.status === HttpStatus.BAD_REQUEST
        ) {
          try {
            const parseError = (await error.response.clone().json()) as {
              detail?: unknown;
            };
            toast.error(humanizeApiDetail(parseError?.detail, fallback));
          } catch {
            toast.error(fallback);
          }
        }
        if (error.response.status === HttpStatus.FORBIDDEN) {
          const forbiddenFallback = t("common.fetchErrors.forbidden");
          let message = forbiddenFallback;
          try {
            const parseError = (await error.response.clone().json()) as {
              detail?: unknown;
            };
            message = humanizeApiDetail(parseError?.detail, forbiddenFallback);
          } catch {
            /* empty */
          }
          toastErrorOnce("forbidden", message);
        }
        if (error.response.status === HttpStatus.TOO_MANY_REQUESTS) {
          try {
            const parseError = await error.response.clone().json();
            if (isCaptionLimitError(parseError)) {
              openPricingFeature({ kind: "caption" });
            } else {
              const detail =
                parseError &&
                typeof parseError === "object" &&
                "detail" in parseError
                  ? (parseError as { detail?: unknown }).detail
                  : undefined;
              toast.error(humanizeApiDetail(detail, fallback));
            }
          } catch {
            /* empty */
          }
        }
      }
    };

    const unsubscribe = appEventBus.on("API_ERROR_EVENT", errorhandler);
    return () => {
      unsubscribe();
    };
  }, [openPricingFeature, t]);

  useEffect(() => {
    if (previousPathnameRef.current === location.pathname) {
      return;
    }

    previousPathnameRef.current = location.pathname;

    // Global dialogs must not outlive the page that opened them.
    closePricingFeature();

    if (getViewportBreakpoints().lg) return;

    closeSidebar();
  }, [location.pathname, closeSidebar, closePricingFeature]);

  const matches = useMatches();
  const matchWithTitle = [...matches]
    .reverse()
    .find(
      (m) => m.handle && typeof m.handle === "object" && "title" in m.handle,
    );
  const titleKey = matchWithTitle
    ? (matchWithTitle.handle as { title: string }).title
    : "";
  const pageTitle = titleKey ? t(titleKey) : "PerPix";

  const matchWithDescription = [...matches]
    .reverse()
    .find(
      (m) =>
        m.handle && typeof m.handle === "object" && "description" in m.handle,
    );
  const descriptionKey = matchWithDescription
    ? (matchWithDescription.handle as { description: string }).description
    : "";
  const pageDescription = descriptionKey ? t(descriptionKey) : null;
  const canonicalUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${location.pathname}`
      : null;

  return {
    authStatus,
    pageTitle,
    pageDescription,
    canonicalUrl,
  };
}
