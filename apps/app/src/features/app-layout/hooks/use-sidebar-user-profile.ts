import { useNavigate } from "react-router";

import { usePaidPlans, usePricingFeature } from "@/features/pricing";
import { useSignOutActions } from "@/features/auth";
import { useAppTranslate } from "@/shared/hooks";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { APP_I18_KEYS } from "@/shared/i18n";

export function useSidebarUserProfile() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const signOutActions = useSignOutActions();
  const { plans, freeName, isLoading: isPlanLoading } = usePaidPlans();
  const { openPricingFeature } = usePricingFeature();

  const hasPaidPlan = plans.length > 0;
  const planName = hasPaidPlan
    ? plans.map(({ name }) => name).join(" + ")
    : (freeName ?? t("features.pricing.plans.free.title"));

  const navigateToProfile = () => {
    navigate(APP_ROUTES_KEY.profile.root.path);
  };

  const handleOpenPricing = () => {
    openPricingFeature();
  };

  const handleSignOut = () => {
    void signOutActions.signOut();
  };

  return {
    t,
    isPlanLoading,
    planName,
    hasPaidPlan,
    navigateToProfile,
    handleOpenPricing,
    handleSignOut,
    isSignOutPending: signOutActions.isPending,
  };
}
