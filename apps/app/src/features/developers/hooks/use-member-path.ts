import { getLoginPath, useAuthStatus } from "@/features/auth";

/** Paths that need an account, usable from the public page too: a visitor signs in first and then lands there. */
export function useMemberPath() {
  const isMember = useAuthStatus() === "authenticated";
  return {
    isMember,
    memberPath: (path: string) => (isMember ? path : getLoginPath(path)),
  };
}
