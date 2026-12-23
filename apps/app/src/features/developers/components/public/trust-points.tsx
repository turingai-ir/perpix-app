import type { FC } from "react";
import {
  LockKeyholeIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
} from "@animateicons/react/lucide";

import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const POINTS = [
  ["privacy", LockKeyholeIcon],
  ["zeroCharge", ShieldCheckIcon],
  ["failover", RefreshCwIcon],
] as const;

export const TrustPoints: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {POINTS.map(([id, Icon]) => (
        <li key={id} className="flex items-start gap-3">
          <Icon
            aria-hidden="true"
            size={20}
            className="shrink-0 text-primary"
          />
          <div className="flex flex-col gap-1">
            <Typography variant="subhead" weight="semibold">
              {t(`pages.developers.public.trust.${id}.title`)}
            </Typography>
            <Typography variant="footnote" tone="muted">
              {t(`pages.developers.public.trust.${id}.text`)}
            </Typography>
          </div>
        </li>
      ))}
    </ul>
  );
};
