import type { FC } from "react";
import type { UseFormReturn } from "react-hook-form";
import {
  ArrowLeftIcon,
  LoaderCircleIcon,
  LockKeyholeIcon,
  MailIcon,
  PhoneIcon,
  UserRoundIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Input } from "@perpix/ui/components/input";
import { cn } from "@/shared/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ProfileSettingsFormValues } from "../../model/profile-settings-schema";
import {
  SettingsEyebrow,
  SettingsIconBox,
  SettingsPanel,
} from "./settings-parts";

const SETTINGS_INPUT_CLASS =
  "h-12 rounded-lg border-[color-mix(in_srgb,var(--primary)_15%,var(--border))] bg-muted/38 inset-shadow-highlight-sm";

interface PersonalInfoFormProps {
  form: UseFormReturn<ProfileSettingsFormValues>;
  isPending: boolean;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
}

export const PersonalInfoForm: FC<PersonalInfoFormProps> = ({
  form,
  isPending,
  onSubmit,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <SettingsPanel
      className="min-w-0 p-5 sm:p-8"
      aria-labelledby="personal-info-title"
    >
      <div className="mb-8 flex items-start gap-4">
        <SettingsIconBox>
          <UserRoundIcon aria-hidden="true" className="size-5" />
        </SettingsIconBox>
        <div>
          <SettingsEyebrow>
            {t("pages.profile.settings.accountDetails")}
          </SettingsEyebrow>
          <h2
            id="personal-info-title"
            className="mt-1 text-xl font-bold tracking-tight sm:text-2xl"
          >
            {t("pages.profile.settings.personalInfo")}
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            {t("pages.profile.settings.personalInfoHint")}
          </p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("pages.profile.settings.userInfo.form.name.label")}
                  </FormLabel>
                  <div className="group/wrap relative">
                    <UserRoundIcon
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 right-3.5 z-1 size-4 -translate-y-1/2 text-muted-foreground group-has-[input[dir=ltr]]/wrap:right-auto group-has-[input[dir=ltr]]/wrap:left-3.5"
                    />
                    <FormControl>
                      <Input
                        {...field}
                        autoComplete="name"
                        className={cn(SETTINGS_INPUT_CLASS, "pr-10")}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("pages.profile.settings.userInfo.form.email.label")}
                  </FormLabel>
                  <div className="group/wrap relative">
                    <MailIcon
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 right-3.5 z-1 size-4 -translate-y-1/2 text-muted-foreground group-has-[input[dir=ltr]]/wrap:right-auto group-has-[input[dir=ltr]]/wrap:left-3.5"
                    />
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        dir="ltr"
                        autoComplete="email"
                        className={cn(SETTINGS_INPUT_CLASS, "ps-10 pe-3.5")}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="mobile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t("pages.profile.settings.userInfo.form.mobile.label")}
                  </FormLabel>
                  <div className="group/wrap relative">
                    <PhoneIcon
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 right-3.5 z-1 size-4 -translate-y-1/2 text-muted-foreground group-has-[input[dir=ltr]]/wrap:right-auto group-has-[input[dir=ltr]]/wrap:left-3.5"
                    />
                    <FormControl>
                      <Input
                        {...field}
                        disabled
                        type="tel"
                        dir="ltr"
                        autoComplete="tel"
                        className={cn(SETTINGS_INPUT_CLASS, "ps-10 pe-3.5")}
                      />
                    </FormControl>
                  </div>
                  <p className="text-xs leading-6 text-muted-foreground">
                    {t("pages.profile.settings.mobileReadOnly")}
                  </p>
                </FormItem>
              )}
            />
          </div>
          <div className="flex flex-col gap-4 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <LockKeyholeIcon aria-hidden="true" className="size-4" />
              {t("pages.profile.settings.secureNote")}
            </p>
            <Button variant="brand"
              type="submit"
              disabled={isPending || !form.formState.isDirty}
              className="h-11 min-w-44 gap-2 rounded-xl shadow-[0_8px_24px_-8px_var(--primary)]"
            >
              {isPending ? (
                <LoaderCircleIcon
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : (
                <ArrowLeftIcon aria-hidden="true" className="size-4" />
              )}
              {t("pages.profile.settings.userInfo.form.submit")}
            </Button>
          </div>
        </form>
      </Form>
    </SettingsPanel>
  );
};
