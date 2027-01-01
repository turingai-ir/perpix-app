import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@perpix/ui/components/field";
import { Input } from "@perpix/ui/components/input";
import { Switch } from "@perpix/ui/components/switch";
import { useAppTranslate } from "@/hooks";
import { rangeOf, takesDigitsOnly } from "../model/changes";
import type { SettingsField } from "../services/settings-api";

export function SettingInput({
  section,
  field,
  value,
  disabled,
  onChange,
}: {
  section: string;
  field: SettingsField;
  /** What the admin typed; undefined while the field is untouched. */
  value: string | undefined;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const { t } = useAppTranslate();
  const key = `serviceSettings.fields.${section}.${field.name}`;
  const shown = value ?? field.value;

  if (field.kind === "switch") {
    const about = t(`${key}.hint`, { defaultValue: "" });
    return (
      <Field>
        <div className="flex items-center justify-between gap-4">
          <FieldLabel>{t(`${key}.label`)}</FieldLabel>
          <Switch
            checked={shown === "true"}
            disabled={disabled}
            onCheckedChange={(checked) => onChange(String(checked))}
          />
        </div>
        {about && <FieldDescription>{about}</FieldDescription>}
      </Field>
    );
  }

  const limits = rangeOf(field);
  const range = limits ? t("serviceSettings.range", limits) : "";
  const hint = [t(`${key}.hint`, { defaultValue: "" }), range]
    .filter(Boolean)
    .join(" ");
  return (
    <Field>
      <FieldLabel>{t(`${key}.label`)}</FieldLabel>
      <Input
        dir="ltr"
        type={field.is_secret ? "password" : "text"}
        autoComplete={field.is_secret ? "new-password" : "off"}
        inputMode={takesDigitsOnly(field) ? "numeric" : undefined}
        placeholder={
          field.is_secret && field.is_set
            ? t("serviceSettings.secretKept")
            : undefined
        }
        value={shown}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <FieldDescription>{hint}</FieldDescription>}
    </Field>
  );
}
