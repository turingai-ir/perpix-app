import * as authHttp from "./auth-http";
import {
  assertSessionCycle,
  endSession,
  ensureAccessToken,
  recoverAccessToken,
} from "./session-manager";
import { sessionStore } from "./session-store";

import { AuthRequestError, isAuthRequestError } from "../model/auth-failure";

/** Runs a call with the access token, and once more with a recovered one if it was rejected with 401. */
async function withBearer<T>(
  call: (token: string) => Promise<T>,
  retryOnUnauthorized: boolean,
): Promise<T> {
  const cycle = sessionStore.getCycle();
  const token = await ensureAccessToken();
  assertSessionCycle(cycle);
  if (!token) {
    if (sessionStore.getStatus() === "anonymous") {
      throw new AuthRequestError({ kind: "invalid-credentials" }, 401);
    }
    throw new AuthRequestError({ kind: "network" });
  }
  try {
    const result = await call(token);
    assertSessionCycle(cycle);
    return result;
  } catch (error) {
    assertSessionCycle(cycle);
    const unauthorized = isAuthRequestError(error) && error.status === 401;
    if (!retryOnUnauthorized || !unauthorized) throw error;
    const next = await recoverAccessToken(token, cycle);
    assertSessionCycle(cycle);
    if (!next) throw error;

    const result = await call(next);
    assertSessionCycle(cycle);
    return result;
  }
}

export async function signOutEverywhere(): Promise<void> {
  const cycle = sessionStore.getCycle();
  await withBearer(authHttp.logoutAll, true);
  assertSessionCycle(cycle);
  endSession("signed-out", true);
}

export async function changePassword(body: {
  current_password: string;
  new_password: string;
}): Promise<void> {
  const cycle = sessionStore.getCycle();
  await withBearer((token) => authHttp.changePassword(token, body), false);
  assertSessionCycle(cycle);
  endSession("credentials-changed", true);
}

export async function completePasswordReset(body: {
  challenge_id: string;
  otp_code: string;
  new_password: string;
}): Promise<void> {
  const cycle = sessionStore.getCycle();
  await authHttp.completePasswordReset(body);
  assertSessionCycle(cycle);
  endSession("credentials-changed", true);
}
