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

export async function getLinkPricing(
  aiModelId: number,
  aiProviderId: number,
): Promise<LinkPricingTarget> {
  const res = await apiClient.GET(
    "/api/admin/v1/llm-gateway/models/{ai_model_id}/links",
    { params: { path: { ai_model_id: aiModelId } } },
  );
  const links = res.data as
    | readonly components["schemas"]["LinkPricingEntrySchema"][]
    | undefined;
  const entry = links?.find((link) => link.ai_provider_id === aiProviderId);
  if (res.error || !entry) throw new Error("link pricing could not be loaded");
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
