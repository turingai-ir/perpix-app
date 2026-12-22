import type {
  SchemaJsonObjectInput,
  SchemaJsonValueInput,
} from "@/shared/api";

function isJsonObject(
  value: SchemaJsonValueInput | null | undefined,
): value is SchemaJsonObjectInput {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Reads `user_setting.web_app` safely as a JSON object (empty object when missing/invalid). */
export function readWebAppSettings(
  userSetting: SchemaJsonObjectInput | null | undefined,
): SchemaJsonObjectInput {
  const webApp = userSetting?.web_app;
  return isJsonObject(webApp) ? webApp : {};
}

/** Merges fields into `user_setting.web_app` without dropping sibling keys. */
export function mergeWebAppSettings(
  userSetting: SchemaJsonObjectInput | null | undefined,
  patch: SchemaJsonObjectInput,
): SchemaJsonObjectInput {
  return {
    ...userSetting,
    web_app: {
      ...readWebAppSettings(userSetting),
      ...patch,
    },
  };
}
