import { useState, type FC } from "react";
import { PlusIcon, Trash2Icon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Textarea } from "@perpix/ui/components/textarea";
import { Toggle } from "@perpix/ui/components/toggle";
import { getPrimaryType } from "@/features/dynamic-config/hooks/use-dynamic-config-form.ts";
import { useAppTranslate } from "@/shared/hooks";

import {
  getDefaultValueForProperty,
  normalizeArrayValue,
} from "../../model/field-schema";
import type { DynamicConfigFieldProps } from "../../model/field-types";
import { ConfigField } from "./config-field";
import {
  DynamicConfigObjectFields,
  type RenderDynamicConfigField,
} from "./object-field";

const EDITED = { shouldDirty: true, shouldValidate: true } as const;

type ArrayFieldProps = DynamicConfigFieldProps & {
  renderField: RenderDynamicConfigField;
};

export const DynamicConfigArrayField: FC<ArrayFieldProps> = (props) => {
  const { items } = props.property;
  if (!items) return null;
  if (getPrimaryType(items) === "object")
    return <ObjectArrayField {...props} />;
  if (items.enum?.length) return <EnumArrayField {...props} />;
  return <TextArrayField {...props} />;
};

/** A list the user adds to, such as the shots of a video. */
function ObjectArrayField({
  disabled,
  dynamicForm,
  fieldName,
  hint,
  label,
  property,
  renderField,
}: ArrayFieldProps) {
  const { t } = useAppTranslate();
  const itemProperty = property.items;
  const value = normalizeArrayValue(dynamicForm.watch(fieldName));
  const isFull =
    property.maxItems !== undefined && value.length >= property.maxItems;
  if (!itemProperty) return null;

  const add = () =>
    dynamicForm.setValue(
      fieldName,
      [
        ...value,
        getDefaultValueForProperty(itemProperty, undefined, value.length),
      ],
      // The new item is empty: do not call it wrong before anyone has typed.
      { shouldDirty: true },
    );
  const remove = (index: number) =>
    dynamicForm.setValue(
      fieldName,
      value.filter((_, itemIndex) => itemIndex !== index),
      EDITED,
    );

  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full flex-col gap-group"
    >
      <div className="flex items-center justify-between gap-group">
        <span className="text-footnote font-medium">{label}</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isFull}
          aria-label={`${t("common.dynamicConfig.addItem")} ${label}`}
          onClick={add}
        >
          <PlusIcon aria-hidden="true" />
          {t("common.dynamicConfig.addItem")}
        </Button>
      </div>
      {hint ? (
        <p className="text-caption text-muted-foreground">{hint}</p>
      ) : null}
      {value.map((_, index) => (
        <Card key={`${fieldName}-${index}`} variant="outline" padding="sm">
          <div className="flex items-center justify-between gap-group">
            <span className="text-footnote font-medium">
              {label} {(index + 1).toLocaleString("fa-IR")}
            </span>
            <Button
              type="button"
              variant="plain"
              size="icon-sm"
              disabled={disabled}
              aria-label={t("common.dynamicConfig.removeItem", {
                name: `${label} ${(index + 1).toLocaleString("fa-IR")}`,
              })}
              onClick={() => remove(index)}
            >
              <Trash2Icon aria-hidden="true" />
            </Button>
          </div>
          <DynamicConfigObjectFields
            fieldName={`${fieldName}.${index}`}
            property={itemProperty}
            renderField={renderField}
          />
        </Card>
      ))}
    </div>
  );
}

function EnumArrayField({
  disabled,
  dynamicForm,
  fieldName,
  hint,
  label,
  property,
}: ArrayFieldProps) {
  const value = normalizeArrayValue(dynamicForm.watch(fieldName));
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full flex-col gap-group"
    >
      <span className="text-footnote font-medium">{label}</span>
      <div className="flex flex-wrap gap-group">
        {property.items?.enum
          ?.filter((option) => option !== null)
          .map((option) => (
            <Toggle
              key={String(option)}
              variant="outline"
              disabled={disabled}
              pressed={value.some((item) => Object.is(item, option))}
              onPressedChange={(pressed) =>
                dynamicForm.setValue(
                  fieldName,
                  pressed
                    ? [...value, option]
                    : value.filter((item) => !Object.is(item, option)),
                  EDITED,
                )
              }
            >
              {String(option)}
            </Toggle>
          ))}
      </div>
      {hint ? (
        <p className="text-caption text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

const parseLines = (text: string) =>
  text
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

/** A list of words, one per line. The text is kept as typed, so a new empty line does not vanish. */
function TextArrayField(props: ArrayFieldProps) {
  const [draft, setDraft] = useState("");
  return (
    <ConfigField {...props}>
      {(field) => {
        const saved = normalizeArrayValue(field.value).join("\n");
        const isCurrent = parseLines(draft).join("\n") === saved;
        return (
          <Textarea
            ref={field.ref}
            name={field.name}
            onBlur={field.onBlur}
            value={isCurrent ? draft : saved}
            onChange={(event) => {
              setDraft(event.target.value);
              field.onChange(parseLines(event.target.value));
            }}
            disabled={props.disabled}
          />
        );
      }}
    </ConfigField>
  );
}
