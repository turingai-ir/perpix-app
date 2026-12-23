import { ensureAccessToken, recoverAccessToken } from "./session-manager";
import { sessionStore } from "./session-store";

import { AuthRequestError } from "../model/auth-failure";

import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import { HttpStatus } from "@/shared/utils/custom-fetch/http-status";

const AUTH_PREFIX = "/api/v1/auth/";
const COOKIE_OR_PUBLIC_AUTH_PATHS = [
  "start",
  "registrations",
  "login",
  "password-reset-challenges",
  "password-resets",
  "challenges/",
  "csrf",
  "refresh",
  "logout",
];
const NO_AUTO_RECOVERY_PATHS = [
  ...COOKIE_OR_PUBLIC_AUTH_PATHS,
  "password-changes",
];

/** Reads that visitors see before signing in, such as prices on public pages. */
const PUBLIC_READS: readonly string[] = [
  "/api/v1/user/subscription/plans",
  "/api/v1/llm-gateway/models",
  "/api/v1/currency-exchange-rate",
];

const startsWithAny = (pathname: string, names: string[]) =>
  names.some((name) => pathname.startsWith(`${AUTH_PREFIX}${name}`)) &&
  // "logout" must not match "logout-all"
  !pathname.startsWith(`${AUTH_PREFIX}logout-all`);

/**
 * Wraps a fetch so protected API calls carry the in-memory access token and a
 * 401 triggers at most one coordinated refresh and one retry of the request.
 * Auth endpoints themselves are never recovered automatically.
 */
export function createAuthorizedFetch(
  innerFetch: (request: Request) => Promise<Response>,
) {
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);
    const isPublicRead =
      request.method === "GET" && PUBLIC_READS.includes(pathname);
    if (isPublicRead || startsWithAny(pathname, COOKIE_OR_PUBLIC_AUTH_PATHS)) {
      return innerFetch(request);
    }

    const retryable = request.clone();
    const cycle = sessionStore.getCycle();
    const assertCurrentCycle = () => {
      if (cycle !== sessionStore.getCycle()) {
        throw new DOMException("Auth session changed", "AbortError");
      }
    };
    const sentToken = await ensureAccessToken();
    request.signal.throwIfAborted();
    if (!sentToken) {
      throw sessionStore.getStatus() === "anonymous"
        ? new AuthRequestError({ kind: "invalid-credentials" }, 401)
        : new AuthRequestError({ kind: "network" });
    }
    assertCurrentCycle();
    request.headers.set("Authorization", `Bearer ${sentToken}`);

    try {
      const response = await innerFetch(request);
      assertCurrentCycle();
      return response;
    } catch (error) {
      const isRecoverable =
        error instanceof FetchHttpError &&
        error.response.status === HttpStatus.UNAUTHORIZED &&
        sessionStore.getStatus() === "authenticated" &&
        !startsWithAny(pathname, NO_AUTO_RECOVERY_PATHS);
      if (!isRecoverable) throw error;

      const token = await recoverAccessToken(sentToken, cycle);
      if (!token) throw error;
      retryable.headers.set("Authorization", `Bearer ${token}`);

      const response = await innerFetch(retryable);
      assertCurrentCycle();
      return response;
    }
  };
}
