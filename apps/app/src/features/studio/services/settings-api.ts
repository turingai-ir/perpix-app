import { apiClient, type SchemaSaveStudioSettingsRequest } from "@/shared/api";

/** The studio settings kept on the account: the brand (with its logo) and the preferences. */
export const fetchSettings = async () => {
  const { data } = await apiClient.GET("/api/v1/studio/settings");
  if (!data) throw new Error("The settings came back empty");
  return data;
};

/** Replaces only the sections sent; `brand: null` removes the brand. */
export const patchSettings = async (changes: {
  brand?: Record<string, unknown> | null;
  preferences?: Record<string, unknown>;
}): Promise<void> => {
  await apiClient.PATCH("/api/v1/studio/settings", {
    // Both sections are made of JSON values only.
    body: changes as SchemaSaveStudioSettingsRequest,
  });
};
