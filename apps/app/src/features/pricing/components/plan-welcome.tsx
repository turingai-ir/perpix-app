import { Link } from "react-router";
import { CrownIcon } from "@animateicons/react/lucide";

import { buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { SchemaSubscriptionKind } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { usePaidPlans } from "../hooks/use-paid-plans";

const FIRST_TOOL: Record<SchemaSubscriptionKind, string> = {
  caption: APP_ROUTES_KEY.studio.path,
  core: APP_ROUTES_KEY.generation.image.path,
};

interface PlanWelcomeProps {
  /** The kind of plan that was just bought. */
  kind: SchemaSubscriptionKind;
  /** Left out when something else has to come first, like charging the wallet. */
  hasAction: boolean;
}

/** The first moment of a new plan: its name in its own colours, and the way to what it opened. */
export function PlanWelcome({ kind, hasAction }: PlanWelcomeProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const plan = usePaidPlans().plans.find((item) => item.kind === kind);
  // Not active yet (or not read): the receipt above already says what is known.
  if (!plan) return null;

  return (
    <Card
      render={<section />}
      variant="flat"
      className="mb-2 animate-card-arrival items-center gap-3 border-plan-ring text-center motion-reduce:animate-none"
      aria-label={t("features.pricing.welcome.title", { plan: plan.name })}
      data-plan-welcome={kind}
    >
      <span className="relative grid size-14 place-items-center" aria-hidden>
        <span className="absolute -inset-5 animate-plan-halo rounded-full bg-[radial-gradient(closest-side,var(--plan-accent-soft),transparent)] motion-reduce:animate-none" />
        <span className="relative grid size-full place-items-center rounded-full border border-plan-ring bg-plan-soft text-plan-crown">
          <CrownIcon className="size-6" />
        </span>
      </span>
      <Typography variant="title-3" render={<h2 />}>
        {t("features.pricing.welcome.title", { plan: plan.name })}
      </Typography>
      <Typography variant="subhead" tone="muted">
        {t(`features.pricing.welcome.${kind}.description`)}
      </Typography>
      {hasAction ? (
        <Link
          to={FIRST_TOOL[kind]}
          className={cn(buttonVariants({ variant: "brand" }), "w-full")}
          data-slot="button"
          data-variant="brand"
        >
          {t(`features.pricing.welcome.${kind}.action`)}
        </Link>
      ) : null}
    </Card>
  );
}
