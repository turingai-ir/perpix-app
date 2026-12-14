import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { usePaymentDetails } from "../hooks/use-payment-details";
import { PaymentBreakdown } from "./payment-breakdown";

export function PaymentDetailsDialog({
  intentUuid,
  onClose,
}: {
  intentUuid: string;
  onClose: () => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const details = usePaymentDetails(intentUuid);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent closeLabel={t("common.close")}>
        <DialogHeader>
          <DialogTitle>{t("pages.profile.payments.details")}</DialogTitle>
          <DialogDescription>{intentUuid}</DialogDescription>
        </DialogHeader>
        {details.isLoading ? <LoadingSection variant="dialog" /> : null}
        {details.isError ? (
          <ErrorSection onRetry={() => void details.refetch()} />
        ) : null}
        {details.data ? <PaymentBreakdown payment={details.data} /> : null}
      </DialogContent>
    </Dialog>
  );
}
