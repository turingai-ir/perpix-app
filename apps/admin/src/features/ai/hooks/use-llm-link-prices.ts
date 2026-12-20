import { useCallback, useEffect, useState } from "react";
import type { LlmLinkPricing } from "../model/llm-pricing";
import { listLinkPricing } from "../services/llm-pricing-service";

/** Token prices by provider id; `undefined` while unknown (loading or not allowed). */
export type LlmLinkPrices = ReadonlyMap<number, LlmLinkPricing | null>;

export function useLlmLinkPrices(aiModelId: number | null, linkCount: number) {
  const [loaded, setLoaded] = useState<{
    aiModelId: number;
    prices: LlmLinkPrices;
  }>();
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((n) => n + 1), []);

  useEffect(() => {
    if (aiModelId === null) return;
    let cancelled = false;
    listLinkPricing(aiModelId)
      .then((entries) => {
        if (cancelled) return;
        const prices = new Map(
          entries.map((e) => [e.ai_provider_id, e.pricing]),
        );
        setLoaded({ aiModelId, prices });
      })
      // The global API error handler reports it; the rows then claim nothing about prices.
      .catch(() => !cancelled && setLoaded(undefined));
    return () => {
      cancelled = true;
    };
  }, [aiModelId, linkCount, revision]);

  const prices =
    loaded && loaded.aiModelId === aiModelId ? loaded.prices : undefined;
  return { prices, reload };
}
