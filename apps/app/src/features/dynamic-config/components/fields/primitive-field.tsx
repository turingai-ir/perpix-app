import type { FC } from "react";

import { Input } from "@perpix/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@perpix/ui/components/select";
import { Switch } from "@perpix/ui/components/switch";
import { Textarea } from "@perpix/ui/components/textarea";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import type { JsonSchemaProperty } from "@/features/dynamic-config/hooks/use-dynamic-config-form.ts";

import { coerceSelectValue, resolveFieldValue } from "../../model/field-schema";
import type {
  DynamicConfigForm,
  DynamicConfigOptions,
  FieldInputType,
} from "../../model/field-types";
import { ConfigField } from "./config-field";

interface PrimitiveFieldProps {
  disabled?: boolean;
  dynamicForm: DynamicConfigForm;
  fieldName: string;
  hint?: string;
  inputType: FieldInputType;
  label: string;
  optionLabels?: Record<string, string>;
  options?: DynamicConfigOptions;
  property: JsonSchemaProperty;
}

const textOf = (value: unknown) => (value == null ? "" : String(value));

export const DynamicConfigPrimitiveField: FC<PrimitiveFieldProps> = (props) => {
  switch (props.inputType) {
    case "switch":
      return <SegmentedField {...props} />;
    case "select":
      return <SelectField {...props} />;
    case "checkbox":
      return <SwitchField {...props} />;
    case "number":
      return <NumberField {...props} />;
    default:
      return <TextField {...props} />;
  }
};

const optionsOf = ({ options, property }: PrimitiveFieldProps) =>
  (options ?? property.enum ?? []).filter((option) => option !== null);

/** A few options, all in view. */
function SegmentedField(props: PrimitiveFieldProps) {
  const { disabled, label, optionLabels, property } = props;
  const options = optionsOf(props);
  return (
    <ConfigField {...props} labelSide="top">
      {(field) => (
        <ToggleGroup
          aria-label={label}
          disabled={disabled}
          className="max-w-full flex-wrap self-start"
          value={[textOf(resolveFieldValue(field.value, property.default))]}
          onValueChange={([next]) => {
            if (next !== undefined) {
              field.onChange(coerceSelectValue(next, options));
            }
          }}
        >
          {options.map((option) => (
            <ToggleGroupItem key={String(option)} value={String(option)}>
              {optionLabels?.[String(option)] ?? String(option)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
    </ConfigField>
  );
}

function SelectField(props: PrimitiveFieldProps) {
  const { disabled, label, optionLabels, property } = props;
  const options = optionsOf(props);
  const items = options.map((option) => ({
    value: String(option),
    label: optionLabels?.[String(option)] ?? String(option),
  }));
  return (
    <ConfigField {...props}>
      {(field) => (
        <Select
          name={field.name}
          value={
            textOf(resolveFieldValue(field.value, property.default)) || null
          }
          items={items}
          onValueChange={(value) =>
            field.onChange(coerceSelectValue(value ?? "", options))
          }
          disabled={disabled}
        >
          <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
            <SelectValue placeholder={label} />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </ConfigField>
  );
}

function SwitchField(props: PrimitiveFieldProps) {
  const { disabled, property } = props;
  return (
    <ConfigField {...props} labelSide="end">
      {(field) => (
        <Switch
          name={field.name}
          ref={field.ref}
          checked={Boolean(resolveFieldValue(field.value, property.default))}
          onBlur={field.onBlur}
          onCheckedChange={(checked) => field.onChange(checked)}
          disabled={disabled}
        />
      )}
    </ConfigField>
  );
}

function NumberField(props: PrimitiveFieldProps) {
  const { disabled, property } = props;
  return (
    <ConfigField {...props}>
      {(field, { invalid }) => (
        <Input
          name={field.name}
          ref={field.ref}
          type="number"
          dir="ltr"
          className="text-start tabular-nums"
          value={textOf(resolveFieldValue(field.value, property.default))}
          onBlur={field.onBlur}
          onChange={(event) => {
            const nextValue = event.target.value;
            field.onChange(nextValue === "" ? "" : Number(nextValue));
          }}
          step={property.type === "integer" ? 1 : "any"}
          min={property.minimum}
          max={property.maximum}
          disabled={disabled}
          aria-invalid={invalid || undefined}
        />
      )}
    </ConfigField>
  );
}

function TextField(props: PrimitiveFieldProps) {
  const Control = props.inputType === "textarea" ? Textarea : Input;
  return (
    <ConfigField {...props}>
      {(field, { invalid }) => (
        <Control
          name={field.name}
          ref={field.ref}
          value={textOf(field.value)}
          onBlur={field.onBlur}
          onChange={field.onChange}
          disabled={props.disabled}
          aria-invalid={invalid || undefined}
        />
      )}
    </ConfigField>
  );
}
