import { useEffect } from "react";
import {
  CoinsIcon,
  LockIcon,
  WalletCardsIcon,
  WifiOffIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  PromptComposerActions,
  PromptComposerSubmit,
} from "@perpix/ui/components/prompt-composer";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import { isModelAllowed } from "../../model/model-access";
import { useStudioStatus } from "../hooks/use-studio-status";
import type { StudioMedia } from "../model/templates";
import { MediaSwitch } from "./media-switch";

const STATUS_ICONS = {
  offline: WifiOffIcon,
  locked: LockIcon,
  shortfall: WalletCardsIcon,
  price: CoinsIcon,
} as const;

/** The button, what pressing it costs, and the way out when it cannot work yet. */
export function ComposerFooter({
  media,
  studio,
  isGenerating,
}: {
  media: StudioMedia;
  studio: ReturnType<typeof useGenerationPromptBox>;
  isGenerating: boolean;
}) {
  const { t } = useAppTranslate();
  const { model } = studio;
  const status = useStudioStatus(media, studio, isGenerating);
  const { kind } = status;
  useEffect(() => {
    if (kind === "shortfall") trackEvent("generation_shortfall_view");
    if (kind === "locked") trackEvent("generation_locked_model_view");
  }, [kind]);

  const openModel =
    kind === "locked"
      ? model.modelsListState.data?.find((item) =>
          isModelAllowed(item, model.allowedModelNames),
        )
      : undefined;
  const Icon =
    kind in STATUS_ICONS
      ? STATUS_ICONS[kind as keyof typeof STATUS_ICONS]
      : undefined;
  let label = t("pages.generation.studio.create");
  if (kind === "locked") label = t("common.seePlans");
  if (kind === "shortfall")
    label = t("pages.generation.studio.chargeAndCreate");

  return (
    <div className="flex flex-col gap-1">
      <PromptComposerActions>
        <MediaSwitch
          media={media}
          dynamicForm={studio.dynamicForm}
          disabled={studio.isUploadingMedia}
        />
        <PromptComposerSubmit
          haptic="medium"
          loading={isGenerating}
          disabled={studio.isSubmitDisabled || kind === "offline"}
          cost={
            status.cost && kind !== "locked" ? (
              <span className={cn(status.isStale && "opacity-60")}>
                ~{status.cost}
              </span>
            ) : undefined
          }
        >
          {label}
        </PromptComposerSubmit>
      </PromptComposerActions>
      <div className="flex flex-wrap items-center justify-between gap-x-group">
        <div
          role="status"
          data-studio-status={kind}
          className="flex min-w-0 items-center gap-1 text-caption text-muted-foreground"
        >
          {Icon ? (
            <Icon aria-hidden="true" className="size-4 shrink-0" />
          ) : null}
          {status.text}
        </div>
        {openModel ? (
          <Button
            type="button"
            size="sm"
            variant="plain"
            onClick={() => model.setCurrentModel(openModel.uuid)}
          >
            {t("pages.generation.studio.status.continueWithOpen", {
              model: openModel.display_name || openModel.name,
            })}
          </Button>
        ) : null}
        {kind === "failed" ? (
          <Button
            type="button"
            size="sm"
            variant="plain"
            onClick={() => {
              void model.modelsListState.refetch();
              void model.modelState.refetch();
              void model.activeSubscriptionState.refetch();
            }}
          >
            {t("pages.generation.studio.status.retry")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
