import type { FC } from "react";

import { AppearanceSettings } from "./appearance-settings";
import { OnboardingResetSettings } from "./onboarding-reset-settings";

export const PreferencesPage: FC = () => {
  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <AppearanceSettings />
      <OnboardingResetSettings />
    </div>
  );
};

export default PreferencesPage;
