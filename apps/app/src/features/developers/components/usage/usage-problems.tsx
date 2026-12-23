import type { FC } from "react";
import { Link } from "react-router";

import { Button, buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useWalletChargeDialog } from "@/features/wallet";
import type { SchemaApiTokenResponse } from "@/shared/api";
import { ProfileListError } from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGatewayRefusals } from "../../hooks/use-gateway-refusals";
import { REFUSAL_FIXES, type RefusalFix } from "../../model/usage";
import { RefusalText } from "./refusal-text";

const { developers } = APP_ROUTES_KEY;

const FIX_PATHS = {
  limit: developers.path,
  newKey: developers.connect.root.path,
  models: developers.models.path,
} as const;

const FixButton: FC<{ fix: RefusalFix; connection: string }> = ({
  fix,
  connection,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openWalletCharge } = useWalletChargeDialog();
  if (fix === null) return null;
  const label = t(`pages.developers.usage.fixes.${fix}`);
  if (fix === "charge") {
    return (
      <Button
        variant="tinted"
        size="sm"
        onClick={() => openWalletCharge(undefined, "2000")}
      >
        {label}
      </Button>
    );
  }
  return (
    <Link
      to={FIX_PATHS[fix]}
      state={fix === "limit" ? { connection } : undefined}
      className={buttonVariants({ variant: "tinted", size: "sm" })}
    >
      {label}
    </Link>
  );
};

interface Props {
  days: number;
  now: number;
  allKeysById: ReadonlyMap<string, SchemaApiTokenResponse>;
}

/** Answers "why did my tool stop?"; nothing is shown when nothing was refused. */
export const UsageProblems: FC<Props> = ({ days, now, allKeysById }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const refusals = useGatewayRefusals(days);

  if (refusals.isError) {
    return <ProfileListError onRetry={() => void refusals.refetch()} />;
  }
  if (!refusals.data?.length) return null;

  return (
    <Card variant="flat" className="flex flex-col gap-3">
      <h3 className="text-headline font-semibold">
        {t("pages.developers.usage.problems")}
      </h3>
      <ul className="flex flex-col divide-y divide-border/60">
        {refusals.data.map((refusal) => {
          const key = allKeysById.get(refusal.token_uuid);
          const isLive =
            key && !key.revoked_at && Date.parse(key.expires_at) > now;
          const fix = REFUSAL_FIXES[refusal.reason];
          return (
            <li
              key={`${refusal.token_uuid}-${refusal.reason}`}
              data-refusal={refusal.reason}
              className="flex flex-wrap items-center gap-3 py-3"
            >
              <RefusalText
                refusal={refusal}
                now={now}
                keyName={key?.name ?? t("pages.developers.usage.deletedKey")}
              />
              {isLive && (
                <FixButton fix={fix} connection={refusal.token_uuid} />
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
};
