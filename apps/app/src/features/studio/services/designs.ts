import { apiClient } from "@/shared/api";
import {
  designListSchema,
  designSchema,
  designSummarySchema,
  type Design,
  type DesignList,
  type DesignSummary,
  type NewDesign,
} from "../model/design";
import { isMissing } from "../model/design-error";

export const listDesigns = async (
  offset: number,
  limit: number,
  signal: AbortSignal,
): Promise<DesignList> => {
  const { data } = await apiClient.GET("/api/v1/studio/designs", {
    params: { query: { offset, limit } },
    signal,
  });
  return designListSchema.parse(data);
};

export const getDesign = async (
  uuid: string,
  signal?: AbortSignal,
): Promise<Design> => {
  const { data } = await apiClient.GET("/api/v1/studio/designs/{design_uuid}", {
    params: { path: { design_uuid: uuid } },
    signal,
  });
  return designSchema.parse(data);
};

export const createDesign = async (design: NewDesign): Promise<Design> => {
  const { data } = await apiClient.POST("/api/v1/studio/designs", {
    body: design,
  });
  return designSchema.parse(data);
};

interface DesignSave {
  document: Record<string, unknown>;
  schema_version: number;
  /** The revision the document was made from. */
  revision: number;
}

export const saveDesign = async (
  uuid: string,
  save: DesignSave,
): Promise<Design> => {
  const { data } = await apiClient.PUT("/api/v1/studio/designs/{design_uuid}", {
    params: { path: { design_uuid: uuid } },
    body: save,
  });
  return designSchema.parse(data);
};

export const renameDesign = async (
  uuid: string,
  title: string,
): Promise<DesignSummary> => {
  const { data } = await apiClient.PATCH(
    "/api/v1/studio/designs/{design_uuid}",
    { params: { path: { design_uuid: uuid } }, body: { title } },
  );
  return designSummarySchema.parse(data);
};

/** A design that is already gone is as good as deleted. */
export const deleteDesign = async (uuid: string): Promise<void> => {
  try {
    await apiClient.DELETE("/api/v1/studio/designs/{design_uuid}", {
      params: { path: { design_uuid: uuid } },
    });
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
};
