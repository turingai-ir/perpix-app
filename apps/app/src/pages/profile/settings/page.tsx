import { edition } from "#edition";
import { AccountActions, AccountPlan } from "@/features/app-layout";
import { TodayQuota } from "@/features/studio/objects/caption/quota/today-quota";
import { ProfileSettingsPage } from "@/features/user/components/settings/profile-settings-page";

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-5">
      <AccountPlan />
      {edition.hasPhoneMenu ? null : <TodayQuota />}
      <ProfileSettingsPage />
      <AccountActions />
    </div>
  );
}
