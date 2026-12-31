import { useAppTranslate } from "@/shared/hooks";
import { useOnlineStatus } from "@/shared/hooks/use-online-status";
import { formatTokenAmount } from "@/shared/utils";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import type { StudioMedia } from "../model/templates";
import { usePriceLabel } from "./use-price-label";

type StudioStatusKind =
  | "offline"
  | "failed"
  | "busy"
  | "noModels"
  | "locked"
  | "shortfall"
  | "price";

const isCost = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

/** The one line under the button: what keeps it from working, or what pressing it costs. */
export function useStudioStatus(
  media: StudioMedia,
  studio: ReturnType<typeof useGenerationPromptBox>,
  isGenerating: boolean,
) {
  const { t } = useAppTranslate();
  const formatPrice = usePriceLabel();
  const offline = !useOnlineStatus();
  const { estimatedCostUsdmicro, model, reservedCostUsdmicro } = studio;
  const { modelState, modelsListState } = model;
  const hasModelPrice =
    modelState.data?.uuid === model.currentModel &&
    !modelState.isPlaceholderData &&
    !modelState.isError;
  const cost =
    hasModelPrice && isCost(estimatedCostUsdmicro)
      ? formatTokenAmount(estimatedCostUsdmicro)
      : undefined;

  const getPrice = () => {
    if (cost) {
      return isCost(reservedCostUsdmicro)
        ? t("pages.generation.studio.cost.withCap", {
            amount: cost,
            max: formatTokenAmount(reservedCostUsdmicro),
          })
        : t("pages.generation.modelTokenPrice.estimatedAmount", {
            amount: cost,
          });
    }
    if (studio.isEstimating) {
      return t("pages.generation.modelTokenPrice.estimating");
    }
    const range = hasModelPrice
      ? formatPrice(modelState.data?.min_cost, modelState.data?.max_cost)
      : undefined;
    return range
      ? t("pages.generation.studio.cost.range", { range })
      : t("pages.generation.modelTokenPrice.empty");
  };
  const get = (): { kind: StudioStatusKind; text: string } => {
    if (offline) {
      return {
        kind: "offline",
        text: t("pages.generation.studio.status.offline"),
      };
    }
    if (
      modelState.isError ||
      modelsListState.isError ||
      model.activeSubscriptionState.isError
    ) {
      return {
        kind: "failed",
        text: t("pages.generation.studio.status.failed"),
      };
    }
    if (studio.isUploadingMedia) {
      return {
        kind: "busy",
        text: t("pages.generation.studio.status.uploading"),
      };
    }
    if (isGenerating) {
      return {
        kind: "busy",
        text: t("pages.generation.studio.status.generating"),
      };
    }
    if (modelsListState.isLoading || modelState.isLoading) {
      return {
        kind: "busy",
        text: t("pages.generation.studio.status.loading"),
      };
    }
    if (modelsListState.isSuccess && !modelsListState.data.length) {
      return {
        kind: "noModels",
        text: t("pages.generation.studio.status.noModels"),
      };
    }
    if (studio.isModelLocked) {
      return {
        kind: "locked",
        text: t("pages.generation.studio.status.locked"),
      };
    }
    if (studio.shortfallTokens > 0) {
      return {
        kind: "shortfall",
        text: t(
          media === "IMAGE"
            ? "pages.generation.studio.status.shortfallImage"
            : "pages.generation.studio.status.shortfallVideo",
          { count: studio.shortfallTokens.toLocaleString("fa-IR") },
        ),
      };
    }
    return { kind: "price", text: getPrice() };
  };

  return { ...get(), cost, isStale: studio.isEstimating };
}
