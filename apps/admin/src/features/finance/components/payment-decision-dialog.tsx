import { useState } from "react";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Textarea } from "@perpix/ui/components/textarea";
import { useAppTranslate } from "@/hooks";
import { usePaymentDecision } from "../hooks/use-payment-decision";
import type { PaymentDecision } from "../services/finance-service";

interface PaymentDecisionDialogProps {
  intentUuid: string;
  decision: PaymentDecision;
  onClose: () => void;
}

export function PaymentDecisionDialog({
  intentUuid,
  decision,
  onClose,
}: PaymentDecisionDialogProps) {
  const { t } = useAppTranslate();
  const [reason, setReason] = useState("");
  const { mutate, isPending } = usePaymentDecision(intentUuid);
  const key = `features.finance.payments.review.${decision}`;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    mutate({ decision, reason: reason.trim() }, { onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent closeLabel={t("features.finance.payments.review.close")}>
        <DialogHeader>
          <DialogTitle>{t(`${key}.action`)}</DialogTitle>
          <DialogDescription>{t(`${key}.warning`)}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2 text-body">
          <label className="block space-y-1">
            <span className="text-footnote font-semibold">
              {t("features.finance.payments.review.reason")}
            </span>
            <Textarea
              value={reason}
              maxLength={1000}
              required
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("features.finance.payments.review.cancel")}
            </Button>
            <Button
              type="submit"
              variant="tinted"
              disabled={reason.trim() === "" || isPending}
            >
              {t(`${key}.action`)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
