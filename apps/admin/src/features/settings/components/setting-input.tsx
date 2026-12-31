import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@perpix/ui/components/field";
import { Input } from "@perpix/ui/components/input";
import { Switch } from "@perpix/ui/components/switch";
import { useAppTranslate } from "@/hooks";
import { isNumeric } from "../model/changes";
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
    return (
      <Field className="flex-row items-center justify-between">
        <FieldLabel>{t(`${key}.label`)}</FieldLabel>
        <Switch
          checked={shown === "true"}
          disabled={disabled}
          onCheckedChange={(checked) => onChange(String(checked))}
        />
      </Field>
    );
  }

  const range =
    field.kind === "number"
      ? t("serviceSettings.range", {
          least: field.least ?? 0,
          most: field.most,
        })
      : "";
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
        inputMode={isNumeric(field) ? "numeric" : undefined}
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
