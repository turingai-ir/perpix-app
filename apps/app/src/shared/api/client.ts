import createFetch, { type Middleware } from "openapi-fetch";
import createQueryClient from "openapi-react-query";

import { appEventBus } from "../lib/event-bus";
import { recordApiFailure } from "../lib/observability";

import type { paths } from "./api";

import { createAuthorizedFetch } from "@/features/auth/session";
import { APP_KEYS, createCustomFetch } from "@/shared/utils";

const customFetch = createCustomFetch(globalThis.fetch, {
  retryOnNetworkError: false,
  maxRetries: 0,
  maxRetryDelayMs: 0,
  retryDelayMs: 0,
});

export const apiClient = createFetch<paths>({
  fetch: createAuthorizedFetch(customFetch),
  baseUrl: APP_KEYS.API_BASE_URL,
  credentials: "include",
});

const errorMiddleware: Middleware = {
  onResponse: ({ response, schemaPath, request }) => {
    if (response.ok) return;
    recordApiFailure({
      method: request.method,
      path: schemaPath,
      status: response.status,
      requestId: response.headers.get("x-request-id"),
    });
  },
  onError: ({ error }) => {
    appEventBus.emit("API_ERROR_EVENT", error);
    throw error;
  },
};

apiClient.use(errorMiddleware);

/** Shared openapi-react-query client used by both React hooks and React Router loaders. */
export const rqClient = createQueryClient(apiClient);
