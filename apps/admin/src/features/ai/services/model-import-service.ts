import { apiClient } from "@/services/api";
import type { SchemaModelImportSchema } from "@/services/api/api";

import type { ModelImportPlan } from "../model/model-import";

export interface ImportTarget {
  /** Empty creates a new model; otherwise that model is updated. */
  modelUuid: string;
  /** Provider UUID by the provider's name in the JSON. */
  providerUuids: Record<string, string>;
}

export type ImportStep = { label: string; ok: boolean; detail?: string };

function toRequest(
  plan: ModelImportPlan,
  target: ImportTarget,
): SchemaModelImportSchema {
  return {
    ai_model_uuid: target.modelUuid.trim() || null,
    model: plan.model,
    providers: plan.providers.map(({ name, link, pricing }) => ({
      ai_provider_uuid: target.providerUuids[name].trim(),
      priority: link.priority ?? 10,
      is_active: link.is_active ?? true,
      modes: link.modes ?? undefined,
      workflow_modes: link.workflow_modes ?? undefined,
      llm_pricing: pricing ?? undefined,
    })),
  };
}

function errorDetail(error: unknown): string {
  if (typeof error === "object" && error !== null && "detail" in error) {
    const { detail } = error as { detail: unknown };
    if (typeof detail === "string") return detail;
  }
  return "خطای ناشناخته";
}

/**
 * Applies the plan with one request: the server writes the model, its provider links and their LLM prices in a
 * single transaction, so a failure leaves nothing half-applied.
 */
export async function runModelImport(
  plan: ModelImportPlan,
  target: ImportTarget,
  onStep: (step: ImportStep) => void,
): Promise<boolean> {
  try {
    const res = await apiClient.POST(
      "/api/admin/v1/llm-gateway/model-imports",
      { body: toRequest(plan, target) },
    );
    if (res.error || !res.data) {
      onStep({ label: "اعمال مدل", ok: false, detail: errorDetail(res.error) });
      return false;
    }
    onStep({
      label: "اعمال مدل",
      ok: true,
      detail: `UUID: ${res.data.ai_model_uuid}`,
    });
    return true;
  } catch (error) {
    onStep({
      label: "اعمال مدل",
      ok: false,
      detail: error instanceof Error ? error.message : "خطای ناشناخته",
    });
    return false;
  }
}
