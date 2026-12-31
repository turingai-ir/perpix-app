import * as accountActions from "../services/account-actions";
import * as sessionManager from "../services/session-manager";
import { sessionStore } from "../services/session-store";
import { createAuthorizedFetch } from "../services/authorized-fetch";
import { queryClient } from "@/shared/lib/react-query";
import "@/app/private-data";

const manager = { ...sessionManager, ...accountActions };

export { manager, sessionStore, queryClient, createAuthorizedFetch };
export const issued = (token: string, expiresInSeconds = 900) => ({
  accessToken: token,
  csrfToken: "synthetic-csrf",
  expiresInSeconds,
});
