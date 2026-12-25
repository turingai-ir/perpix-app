import { edition } from "#edition";
import type {
  SchemaSubscriptionKind,
  SchemaSubscriptionPlanResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import type { PlanLook, PlanTierLook } from "@/shared/lib/plan-look";
import { HttpStatus } from "@/shared/utils";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import { resolvePlanLook, type PlanTierByKind } from "../model/plan-look";
import { resolvePlanTiers } from "../model/plan-tiers";
import { useActiveSubscription, useSubscriptionPlans } from "./pricing-queries";

export interface PaidPlan {
  uuid: string;
  kind: SchemaSubscriptionKind;
  name: string;
}

/** Reading the plan of a user who has none is answered with 426. */
const hasNoPlan = (error: unknown) =>
  error instanceof FetchHttpError &&
  error.response.status === HttpStatus.UPGRADE_REQUIRED;

function usePlanOfKind(kind: SchemaSubscriptionKind) {
  const enabled = edition.planKinds.includes(kind);
  const active = useActiveSubscription(enabled, kind);
  const subscription = active.data as
    | SchemaUserSubscriptionResponse
    | undefined;
  const plan = subscription?.plan;
  const isPaid = Boolean(
    plan && !plan.is_default && !subscription?.is_default_plan,
  );
  // The list only tells whether this is the highest plan, so a user without one does not load it.
  const list = useSubscriptionPlans(enabled && isPaid, kind);

  const tier = ((): PlanTierLook | undefined => {
    if (!enabled) return undefined;
    if (!subscription) return hasNoPlan(active.error) ? "free" : undefined;
    if (!isPaid) return "free";
    const items = list.data?.items as
      | readonly SchemaSubscriptionPlanResponse[]
      | undefined;
    if (!items) return "active";
    const { status } = resolvePlanTiers(items, subscription, Date.now(), kind);
    return status === "top" ? "top" : "active";
  })();

  const paid: PaidPlan | null =
    enabled && isPaid && plan
      ? { uuid: plan.uuid, kind, name: plan.display_name ?? plan.name }
      : null;

  return {
    tier,
    paid,
    freeName: enabled && !isPaid ? plan?.display_name : undefined,
    isPending: enabled && (active.isPending || (isPaid && list.isPending)),
    isNamePending: enabled && active.isPending,
  };
}

interface PaidPlans {
  /** The plans the user pays for, in this edition's order. */
  plans: PaidPlan[];
  /** What the server calls the plan of a user who pays for none. */
  freeName: string | null | undefined;
  /** Null until it is known. */
  look: PlanLook | null;
  isLoading: boolean;
}

/** What the user has bought of the plans this edition sells: the one source for badges, names and colours. */
export function usePaidPlans(): PaidPlans {
  const core = usePlanOfKind("core");
  const caption = usePlanOfKind("caption");
  const byKind = { core, caption };

  const plans = edition.planKinds
    .map((kind) => byKind[kind].paid)
    .filter((plan) => plan !== null)
    .filter(
      (plan, index, all) =>
        all.findIndex(({ uuid }) => uuid === plan.uuid) === index,
    );
  const tiers: PlanTierByKind = { core: core.tier, caption: caption.tier };

  return {
    plans,
    freeName: byKind[edition.planKinds[0]].freeName,
    look: core.isPending || caption.isPending ? null : resolvePlanLook(tiers),
    isLoading: core.isNamePending || caption.isNamePending,
  };
}
