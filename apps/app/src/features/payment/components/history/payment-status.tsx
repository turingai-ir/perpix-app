import {
  CircleCheckIcon,
  ClockIcon,
  LoaderCircleIcon,
  ShieldAlertIcon,
  CircleXIcon,
} from "@animateicons/react/lucide";

import type { PaymentViewStatus } from "@/features/payment";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { FinanceStatus } from "@/shared/components/finance/finance-status";

const statusView = {
  pending: { icon: ClockIcon, tone: "pending" },
  processing: { icon: LoaderCircleIcon, tone: "pending" },
  succeeded: { icon: CircleCheckIcon, tone: "positive" },
  failed: { icon: CircleXIcon, tone: "negative" },
  review: { icon: ShieldAlertIcon, tone: "review" },
} as const;

export function PaymentStatus({ status }: { status: PaymentViewStatus }) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { icon: Icon, tone } = statusView[status];

  return (
    <FinanceStatus tone={tone} icon={Icon}>
      {t(`pages.profile.payments.states.${status}`)}
    </FinanceStatus>
  );
}
