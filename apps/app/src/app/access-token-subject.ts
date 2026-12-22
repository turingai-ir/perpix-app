const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The user uuid (`sub`) in our own access token. Only the payload is read, for
 * labelling error reports; the server still checks the token on every call.
 */
function accessTokenSubject(token: string | null): string | null {
  const payload = token?.split(".")[1];
  if (!payload) return null;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims: unknown = JSON.parse(atob(base64));
    const sub =
      typeof claims === "object" && claims !== null && "sub" in claims
        ? claims.sub
        : null;

    return typeof sub === "string" && UUID.test(sub) ? sub : null;
  } catch {
    return null;
  }
}

export { accessTokenSubject };
