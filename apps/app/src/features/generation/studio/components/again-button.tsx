import { useState } from "react";
import { RotateCcwIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import { useWalletChargeDialog } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { formatTokenAmount } from "@/shared/utils";
import { useRepeatCost, type RepeatRequest } from "../hooks/use-repeat-cost";
import type { StudioMedia } from "../model/templates";

/** Makes another one with the same request. It costs again, so it says how much and asks first. */
export function AgainButton({
  media,
  request,
  disabled,
  onConfirm,
}: {
  media: StudioMedia;
  request: RepeatRequest;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const { t } = useAppTranslate();
  const { openWalletCharge } = useWalletChargeDialog();
  const [open, setOpen] = useState(false);
  const { costUsdmicro, isLoading, shortfallTokens } = useRepeatCost(
    media,
    request,
    open,
  );
  const isShort = shortfallTokens > 0;
  const confirm = () => {
    setOpen(false);
    if (isShort) {
      openWalletCharge("insufficientBalance", String(shortfallTokens));
      return;
    }
    onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" size="sm" variant="plain" disabled={disabled} />
        }
      >
        <RotateCcwIcon aria-hidden="true" />
        {t("pages.generation.studio.again.label")}
      </DialogTrigger>
      <DialogContent closeLabel={t("common.close")}>
        <DialogHeader>
          <DialogTitle>{t("pages.generation.studio.again.title")}</DialogTitle>
          <DialogDescription>
            {t("pages.generation.studio.again.description")}
          </DialogDescription>
        </DialogHeader>
        <p role="status" className="text-footnote font-medium">
          {isLoading ? t("pages.generation.modelTokenPrice.estimating") : null}
          {costUsdmicro
            ? t("pages.generation.modelTokenPrice.estimated", {
                amount: formatTokenAmount(costUsdmicro),
              })
            : null}
          {isShort ? (
            <span className="block text-destructive">
              {t("pages.generation.studio.again.shortfall", {
                count: shortfallTokens.toLocaleString("fa-IR"),
              })}
            </span>
          ) : null}
        </p>
        <DialogFooter>
          <Button type="button" variant="plain" onClick={() => setOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="tinted"
            disabled={disabled}
            onClick={confirm}
          >
            {t(
              isShort
                ? "pages.generation.studio.again.charge"
                : "pages.generation.studio.again.confirm",
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
