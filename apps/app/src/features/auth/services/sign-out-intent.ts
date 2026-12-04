const LOCAL_SIGN_OUT_KEY = "perpix:local-sign-out";

// Persist only the user's sign-out intent, never a credential or token.
export function localSignOut(value?: boolean): boolean | undefined {
  try {
    if (value === true) localStorage.setItem(LOCAL_SIGN_OUT_KEY, "1");
    if (value === false) localStorage.removeItem(LOCAL_SIGN_OUT_KEY);
    return localStorage.getItem(LOCAL_SIGN_OUT_KEY) === "1";
  } catch {
    return undefined;
  }
}
