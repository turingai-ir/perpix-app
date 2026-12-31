type JsonObject = Record<string, unknown>;

function isJsonObject(value: unknown): value is JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** A user's `user_setting` as the API gives it: JSON, typed no closer than an object. */
type UserSetting = Readonly<Record<string, unknown>> | null | undefined;

/** Reads `user_setting.web_app` safely as a JSON object (empty object when missing/invalid). */
export function readWebAppSettings(userSetting: UserSetting): JsonObject {
  const webApp = userSetting?.web_app;
  return isJsonObject(webApp) ? webApp : {};
}

/** Merges fields into `user_setting.web_app` without dropping sibling keys. */
export function mergeWebAppSettings(
  userSetting: UserSetting,
  patch: JsonObject,
): JsonObject {
  return {
    // It came from the API as JSON.
    ...userSetting,
    web_app: {
      ...readWebAppSettings(userSetting),
      ...patch,
    },
  };
}
