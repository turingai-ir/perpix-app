import { apiClient, type components } from "@/services/api";

export type ServiceSettings = components["schemas"]["ServiceSettings"];
export type SettingsField = components["schemas"]["SettingsField"];

export async function fetchSettings() {
  const { data } = await apiClient.GET("/api/admin/v1/settings");
  if (!data) throw new Error("No settings in the answer");
  // The client types arrays of an answer as mapped objects, so they are named again here.
  return (data.sections ?? []) as readonly ServiceSettings[];
}

export async function saveSettings(
  section: string,
  values: Record<string, string>,
) {
  await apiClient.PUT("/api/admin/v1/settings/{section}", {
    params: { path: { section } },
    body: { values },
  });
}

export async function checkSettings(
  section: string,
  values: Record<string, string>,
  target?: string,
) {
  await apiClient.POST("/api/admin/v1/settings/{section}/check", {
    params: { path: { section } },
    body: { values, target },
  });
}
