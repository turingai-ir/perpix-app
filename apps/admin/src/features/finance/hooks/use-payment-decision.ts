import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/hooks";
import {
  decidePayment,
  type PaymentDecision,
} from "../services/finance-service";

export function usePaymentDecision(intentUuid: string) {
  const queryClient = useQueryClient();
  const { t } = useAppTranslate();

  return useMutation({
    mutationFn: ({
      decision,
      reason,
    }: {
      decision: PaymentDecision;
      reason: string;
    }) => decidePayment(intentUuid, decision, reason),
    onSuccess: (_answer, { decision }) => {
      toast.success(t(`features.finance.payments.review.${decision}.done`));
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
    // Even a refusal means the purchase may not be what the page shows.
    onSettled: () => queryClient.invalidateQueries(),
  });
}
