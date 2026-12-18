import { apiClient, type SchemaCaptionTemplateInput } from "@/shared/api";
import { presetsSchema } from "./preset";

export const listPresets = async (signal?: AbortSignal) => {
  const { data } = await apiClient.GET("/api/v1/studio/caption-presets", {
    signal,
  });
  return presetsSchema.parse(data);
};

export const createPreset = async (input: {
  name: string;
  config: SchemaCaptionTemplateInput;
}) => {
  const { data } = await apiClient.POST("/api/v1/studio/caption-presets/mine", {
    body: {
      name: input.name,
      config: input.config,
      schema_version: 1,
    },
  });
  return data;
};

export const deletePreset = async (presetUuid: string) => {
  await apiClient.DELETE("/api/v1/studio/caption-presets/mine/{preset_uuid}", {
    params: { path: { preset_uuid: presetUuid } },
  });
};
