import type { FC } from "react";

import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { useProfileSettings } from "../../hooks/use-profile-settings";
import { AccountLinks } from "./account-links";
import { AppearanceSettings } from "./appearance-settings";
import { OnboardingResetSettings } from "./onboarding-reset-settings";
import { PasswordSecurity } from "./password-security";
import { PersonalInfoForm } from "./personal-info-form";
import { ProfileHeader } from "./profile-header";

export const ProfileSettingsPage: FC = () => {
  const { userState, editState, form, onSubmit } = useProfileSettings();

  if (userState.isError) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <ErrorSection onRetry={() => userState.refetch()} />
      </div>
    );
  }

  if (!userState.data) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoadingSection variant="profile" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ProfileHeader user={userState.data} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <PersonalInfoForm
            form={form}
            isPending={editState.isPending}
            onSubmit={onSubmit}
          />
          <PasswordSecurity />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <AccountLinks />
          <AppearanceSettings />
          <OnboardingResetSettings />
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;
