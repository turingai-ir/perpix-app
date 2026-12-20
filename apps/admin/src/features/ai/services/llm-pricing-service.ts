import { apiClient } from "@/services/api";
import type { components } from "@/services/api/api";
import type { LlmLinkPricing } from "../model/llm-pricing";

export interface LinkPricingTarget {
  linkId: number;
  pricing: LlmLinkPricing | null;
}

const path = (linkId: number) => ({
  params: { path: { link_id: linkId } },
});

export async function listLinkPricing(
  aiModelId: number,
): Promise<readonly components["schemas"]["LinkPricingEntrySchema"][]> {
  const res = await apiClient.GET(
    "/api/admin/v1/llm-gateway/models/{ai_model_id}/links",
    { params: { path: { ai_model_id: aiModelId } } },
  );
  if (res.error || !res.data)
    throw new Error("link pricing could not be loaded");
  return res.data as unknown as readonly components["schemas"]["LinkPricingEntrySchema"][];
}

export async function getLinkPricing(
  aiModelId: number,
  aiProviderId: number,
): Promise<LinkPricingTarget> {
  const links = await listLinkPricing(aiModelId);
  const entry = links.find((link) => link.ai_provider_id === aiProviderId);
  if (!entry) throw new Error("link pricing could not be loaded");
  return { linkId: entry.link_id, pricing: entry.pricing };
}

export async function saveLinkPricing(
  linkId: number,
  body: LlmLinkPricing,
): Promise<void> {
  const res = await apiClient.PUT(
    "/api/admin/v1/llm-gateway/links/{link_id}/pricing",
    { ...path(linkId), body },
  );
  if (res.error) throw new Error("link pricing could not be saved");
}

export async function deleteLinkPricing(linkId: number): Promise<void> {
  const res = await apiClient.DELETE(
    "/api/admin/v1/llm-gateway/links/{link_id}/pricing",
    path(linkId),
  );
  if (res.error) throw new Error("link pricing could not be removed");
}
