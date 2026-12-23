import { redirect, type LoaderFunctionArgs } from "react-router";

import { bootstrapSession, getLoginPath, sessionStore } from "@/features/auth";
import { userQueryOptions } from "@/features/user/hooks/user-queries";
import { queryClient } from "@/shared/lib/react-query";

/** Loader for a page outside the app shell that needs a signed-in user. */
export const requireSession = async ({ request }: LoaderFunctionArgs) => {
  const status = sessionStore.getStatus();
  const resolved =
    status === "initializing" ? await bootstrapSession() : status;
  if (resolved === "anonymous") {
    const url = new URL(request.url);
    throw redirect(getLoginPath(url.pathname + url.search + url.hash));
  }

  void queryClient.query(userQueryOptions()).catch(() => undefined);

  return null;
};
