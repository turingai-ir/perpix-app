import type { SchemaModelSummary } from "@/shared/api";

export const isModelAllowed = (
  model: Pick<SchemaModelSummary, "name">,
  allowedModelNames: readonly string[] | null | undefined,
) => !allowedModelNames || allowedModelNames.includes(model.name);

export const getDefaultAccessibleModel = <
  TModel extends Pick<SchemaModelSummary, "name" | "uuid">,
>(
  models: readonly TModel[] | undefined,
  allowedModelNames: readonly string[] | null | undefined,
) =>
  models?.find((model) => isModelAllowed(model, allowedModelNames)) ??
  models?.[0];
