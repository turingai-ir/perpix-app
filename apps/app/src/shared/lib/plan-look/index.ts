export type PlanKindLook = "free" | "caption" | "core" | "dual";
export type PlanTierLook = "free" | "active" | "top";

export interface PlanLook {
  kind: PlanKindLook;
  tier: PlanTierLook;
}

/** Also read by the boot script in index.html, which shows the last known look before the first paint. */
const PLAN_LOOK_KEY = "perpix:plan-look";

/** Puts the plan's look on `<html>` (`plan-themes.css` in `@perpix/ui`) and keeps it for the next start. */
export function applyPlanLook({ kind, tier }: PlanLook) {
  const { dataset } = document.documentElement;
  dataset.planKind = kind;
  dataset.planTier = tier;
  try {
    localStorage.setItem(PLAN_LOOK_KEY, JSON.stringify({ kind, tier }));
  } catch {
    // Without storage the look only comes a moment later on the next start.
  }
}

/** Signing out: the next person starts from the plain look. */
export function clearPlanLook() {
  const { dataset } = document.documentElement;
  delete dataset.planKind;
  delete dataset.planTier;
  try {
    localStorage.removeItem(PLAN_LOOK_KEY);
  } catch {
    // Nothing was kept.
  }
}
