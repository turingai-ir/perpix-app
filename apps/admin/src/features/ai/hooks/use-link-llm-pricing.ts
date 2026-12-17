import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  formFromPricing,
  pricingFromForm,
  type LlmPricingForm,
} from "../model/llm-pricing";
import {
  deleteLinkPricing,
  getLinkPricing,
  saveLinkPricing,
} from "../services/llm-pricing-service";

/** Loads one link's LLM prices into a form and saves or removes them. */
export function useLinkLlmPricing(
  aiModelId: number,
  aiProviderId: number,
  onDone: () => void,
) {
  const [form, setForm] = useState<LlmPricingForm | null>(null);
  const [linkId, setLinkId] = useState<number | null>(null);
  const [hasPricing, setHasPricing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getLinkPricing(aiModelId, aiProviderId)
      .then((target) => {
        if (cancelled) return;
        setLinkId(target.linkId);
        setHasPricing(target.pricing !== null);
        setForm(formFromPricing(target.pricing));
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [aiModelId, aiProviderId]);

  const run = async (action: () => Promise<void>, success: string) => {
    setPending(true);
    try {
      await action();
      toast.success(success);
      onDone();
    } catch {
      toast.error("ذخیره نشد. دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  };

  const save = () => {
    if (!form || linkId === null) return;
    const body = pricingFromForm(form);
    if (typeof body === "string") {
      toast.error(body);
      return;
    }
    void run(() => saveLinkPricing(linkId, body), "قیمت LLM ذخیره شد.");
  };

  const remove = () => {
    if (linkId === null) return;
    void run(() => deleteLinkPricing(linkId), "قیمت LLM حذف شد.");
  };

  return { form, setForm, hasPricing, failed, pending, save, remove };
}
