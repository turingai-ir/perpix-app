import { useEffect, useState } from "react";
import { toast } from "@perpix/ui/components/toast";
import { FetchHttpError } from "@/utils/custom-fetch/fetch-errors";
import {
  formFromPricing,
  pricingFromForm,
  type LlmPricingForm,
  type Protocol,
} from "../model/llm-pricing";
import {
  deleteLinkPricing,
  getLinkPricing,
  saveLinkPricing,
} from "../services/llm-pricing-service";

const isForbidden = (error: unknown) =>
  error instanceof FetchHttpError && error.response.status === 403;

/** Loads one link's LLM prices into a form and saves or removes them. */
export function useLinkLlmPricing(
  aiModelId: number,
  aiProviderId: number,
  onDone: () => void,
  defaultProtocol: Protocol,
) {
  const [form, setForm] = useState<LlmPricingForm | null>(null);
  const [linkId, setLinkId] = useState<number | null>(null);
  const [hasPricing, setHasPricing] = useState(false);
  const [loadError, setLoadError] = useState<"forbidden" | "failed" | null>(
    null,
  );
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getLinkPricing(aiModelId, aiProviderId)
      .then((target) => {
        if (cancelled) return;
        setLinkId(target.linkId);
        setHasPricing(target.pricing !== null);
        setForm(formFromPricing(target.pricing, defaultProtocol));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(isForbidden(error) ? "forbidden" : "failed");
      });
    return () => {
      cancelled = true;
    };
  }, [aiModelId, aiProviderId, defaultProtocol]);

  const run = async (
    action: () => Promise<void>,
    success: string,
    failure: string,
  ) => {
    setPending(true);
    try {
      await action();
      toast.success(success);
      onDone();
    } catch (error) {
      // The global API error handler already reports a missing permission.
      if (!isForbidden(error)) toast.error(failure);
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
    void run(
      () => saveLinkPricing(linkId, body),
      "قیمت LLM ذخیره شد.",
      "ذخیره نشد. دوباره تلاش کنید.",
    );
  };

  const remove = () => {
    if (linkId === null) return;
    void run(
      () => deleteLinkPricing(linkId),
      "قیمت LLM حذف شد.",
      "حذف نشد. دوباره تلاش کنید.",
    );
  };

  return { form, setForm, hasPricing, loadError, pending, save, remove };
}
