import type { SchemaSubscriptionKind } from "@/shared/api";
import type { PlanLook, PlanTierLook } from "@/shared/lib/plan-look";

/** The tier of each kind this edition has; a kind that could not be read is left out. */
export type PlanTierByKind = Partial<
  Record<SchemaSubscriptionKind, PlanTierLook>
>;

/** The look of the plans a user has. Null when none could be read: the last known look then stays. */
export function resolvePlanLook({
  core,
  caption,
}: PlanTierByKind): PlanLook | null {
  if (!core && !caption) return null;
  const paid = [core, caption].filter((tier) => tier && tier !== "free");
  if (paid.length === 0) return { kind: "free", tier: "free" };

  const tier = paid.includes("top") ? "top" : "active";
  if (paid.length === 2) return { kind: "dual", tier };
  return { kind: core && core !== "free" ? "core" : "caption", tier };
}
