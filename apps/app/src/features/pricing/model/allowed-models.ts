interface SubscriptionModels {
  readonly is_default_plan?: boolean;
  readonly plan: { readonly allowed_models: unknown };
}

const isPaid = (item: SubscriptionModels | undefined) =>
  Boolean(item) && !item?.is_default_plan;

/** Any paid subscription, of any kind, opens every model (undefined). Only the free plan limits them. */
export const resolveAllowedModelNames = (
  core: SubscriptionModels | undefined,
  caption: SubscriptionModels | undefined,
): readonly string[] | undefined => {
  if (isPaid(core) || isPaid(caption)) return undefined;
  return core?.plan.allowed_models as readonly string[] | undefined;
};
