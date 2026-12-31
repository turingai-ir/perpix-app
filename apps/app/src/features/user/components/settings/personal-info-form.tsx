import type { FC, ReactNode } from "react";
import type { UseFormReturn } from "react-hook-form";
import {
  LoaderCircleIcon,
  MailIcon,
  PhoneIcon,
  UserRoundIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ProfileSettingsFormValues } from "../../model/profile-settings-schema";
import { SettingsSection } from "./settings-section";

interface PersonalInfoFormProps {
  form: UseFormReturn<ProfileSettingsFormValues>;
  isPending: boolean;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<void>;
}

const ICON_CLASS = "size-4 text-muted-foreground";

interface FieldProps {
  form: UseFormReturn<ProfileSettingsFormValues>;
  name: keyof ProfileSettingsFormValues;
  label: string;
  icon: ReactNode;
  hint?: string;
  inputProps?: Partial<React.ComponentProps<typeof Input>>;
}

const Field: FC<FieldProps> = ({
  form,
  name,
  label,
  icon,
  hint,
  inputProps,
}) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input {...field} startIcon={icon} {...inputProps} />
        </FormControl>
        {hint ? (
          <p className="text-footnote text-muted-foreground">{hint}</p>
        ) : null}
        <FormMessage />
      </FormItem>
    )}
  />
);

export const PersonalInfoForm: FC<PersonalInfoFormProps> = ({
  form,
  isPending,
  onSubmit,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <SettingsSection
      title={t("pages.profile.settings.personalInfo")}
      description={t("pages.profile.settings.personalInfoHint")}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              form={form}
              name="name"
              label={t("pages.profile.settings.userInfo.form.name.label")}
              icon={<UserRoundIcon aria-hidden="true" className={ICON_CLASS} />}
              inputProps={{ autoComplete: "name" }}
            />
            <Field
              form={form}
              name="email"
              label={t("pages.profile.settings.userInfo.form.email.label")}
              icon={<MailIcon aria-hidden="true" className={ICON_CLASS} />}
              inputProps={{ type: "email", dir: "ltr", autoComplete: "email" }}
            />
            <Field
              form={form}
              name="mobile"
              label={t("pages.profile.settings.userInfo.form.mobile.label")}
              icon={<PhoneIcon aria-hidden="true" className={ICON_CLASS} />}
              hint={t("pages.profile.settings.mobileReadOnly")}
              inputProps={{
                type: "tel",
                dir: "ltr",
                autoComplete: "tel",
                disabled: true,
              }}
            />
          </div>
          <div className="flex justify-end">
            <Button
              variant="tinted"
              type="submit"
              disabled={isPending || !form.formState.isDirty}
            >
              {isPending ? (
                <LoaderCircleIcon
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
              ) : null}
              {t("pages.profile.settings.userInfo.form.submit")}
            </Button>
          </div>
        </form>
      </Form>
    </SettingsSection>
  );
};
