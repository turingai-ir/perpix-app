import type { ModelImportPlan } from "../model/model-import";
import type { AiRegistryModelDetail } from "../model/types";
import {
  AiActionError,
  addProviderToModel,
  createAiModel,
  updateAiModel,
  updateModelProviderLink,
} from "./ai-service";
import { listLinkPricing, saveLinkPricing } from "./llm-pricing-service";

export interface ImportTarget {
  /** Empty creates a new model; otherwise that model is updated (and created if it does not exist). */
  modelUuid: string;
  /** Provider UUID by the provider's name in the JSON. */
  providerUuids: Record<string, string>;
}

export type ImportStep = { label: string; ok: boolean; detail?: string };

const isMissing = (error: unknown) =>
  error instanceof AiActionError && error.kind === "not_found";

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "خطای ناشناخته";

async function upsertModel(
  plan: ModelImportPlan,
  modelUuid: string,
): Promise<{ detail: AiRegistryModelDetail; created: boolean }> {
  if (!modelUuid) {
    return { detail: await createAiModel(plan.model), created: true };
  }
  try {
    return {
      detail: await updateAiModel(modelUuid, plan.model),
      created: false,
    };
  } catch (error) {
    if (!isMissing(error)) throw error;
    return { detail: await createAiModel(plan.model), created: true };
  }
}

async function upsertLink(
  modelUuid: string,
  providerUuid: string,
  link: ModelImportPlan["providers"][number]["link"],
): Promise<AiRegistryModelDetail> {
  try {
    return await updateModelProviderLink(modelUuid, providerUuid, link);
  } catch (error) {
    if (!isMissing(error)) throw error;
    return addProviderToModel(modelUuid, {
      ai_provider_uuid: providerUuid,
      priority: link.priority ?? 10,
      is_active: link.is_active ?? true,
      modes: link.modes ?? undefined,
      workflow_modes: link.workflow_modes ?? undefined,
    });
  }
}

async function priceLink(
  detail: AiRegistryModelDetail,
  providerUuid: string,
  pricing: NonNullable<ModelImportPlan["providers"][number]["pricing"]>,
): Promise<void> {
  const link = (detail.provider_links ?? []).find(
    (l) => l.provider_uuid === providerUuid,
  );
  if (!link?.ai_model_id) throw new Error("اتصال پس از ثبت پیدا نشد.");
  const entries = await listLinkPricing(link.ai_model_id);
  const entry = entries.find((e) => e.ai_provider_id === link.ai_provider_id);
  if (!entry) throw new Error("ردیف قیمت این اتصال پیدا نشد.");
  await saveLinkPricing(entry.link_id, pricing);
}

/**
 * Applies the plan the way `scripts/update_models` does: model first, then each provider link, then its LLM price.
 * It stops at the first failure and reports what was done; earlier writes stay (there is no rollback).
 */
export async function runModelImport(
  plan: ModelImportPlan,
  target: ImportTarget,
  onStep: (step: ImportStep) => void,
): Promise<boolean> {
  let model: Awaited<ReturnType<typeof upsertModel>>;
  try {
    model = await upsertModel(plan, target.modelUuid.trim());
  } catch (error) {
    onStep({ label: "مدل", ok: false, detail: messageOf(error) });
    return false;
  }
  const modelUuid = model.detail.uuid;
  const createdNote = model.created
    ? `ساخته شد، UUID: ${modelUuid}`
    : "به‌روز شد";
  onStep({ label: "مدل", ok: true, detail: createdNote });

  for (const provider of plan.providers) {
    const providerUuid = target.providerUuids[provider.name].trim();
    try {
      const detail = await upsertLink(modelUuid, providerUuid, provider.link);
      onStep({ label: `اتصال ${provider.name}`, ok: true });
      if (provider.pricing) {
        await priceLink(detail, providerUuid, provider.pricing);
        onStep({ label: `قیمت LLM ${provider.name}`, ok: true });
      }
    } catch (error) {
      onStep({ label: provider.name, ok: false, detail: messageOf(error) });
      return false;
    }
  }
  return true;
}
