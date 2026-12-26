import type { SchemaJsonObjectInput, SchemaJsonValueInput } from "@/shared/api";

function isJsonObject(
  value: SchemaJsonValueInput | null | undefined,
): value is SchemaJsonObjectInput {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** A user's `user_setting` as the API gives it: JSON, typed no closer than an object. */
type UserSetting = Readonly<Record<string, unknown>> | null | undefined;

/** Reads `user_setting.web_app` safely as a JSON object (empty object when missing/invalid). */
export function readWebAppSettings(
  userSetting: UserSetting,
): SchemaJsonObjectInput {
  const webApp = userSetting?.web_app as SchemaJsonValueInput | undefined;
  return isJsonObject(webApp) ? webApp : {};
}

/** Merges fields into `user_setting.web_app` without dropping sibling keys. */
export function mergeWebAppSettings(
  userSetting: UserSetting,
  patch: SchemaJsonObjectInput,
): SchemaJsonObjectInput {
  return {
    // It came from the API as JSON.
    ...(userSetting as SchemaJsonObjectInput | null | undefined),
    web_app: {
      ...readWebAppSettings(userSetting),
      ...patch,
    },
  };
}
