import type { FC, ReactNode } from "react";

import { Card } from "@perpix/ui/components/card";
import { cn } from "@perpix/ui/lib/utils";
import type { JsonSchemaProperty } from "@/features/dynamic-config/hooks/use-dynamic-config-form.ts";

import { resolvePropertyInputType } from "../../model/field-schema";

export type RenderDynamicConfigField = (props: {
  fieldName: string;
  property: JsonSchemaProperty;
}) => ReactNode;

export const DynamicConfigObjectField: FC<{
  fieldName: string;
  label: string;
  property: JsonSchemaProperty;
  renderField: RenderDynamicConfigField;
}> = ({ fieldName, label, property, renderField }) => (
  <Card variant="outline" padding="sm" role="group" aria-label={label}>
    <p className="text-footnote font-medium">{label}</p>
    <DynamicConfigObjectFields
      fieldName={fieldName}
      property={property}
      renderField={renderField}
    />
  </Card>
);

export const DynamicConfigObjectFields: FC<{
  fieldName: string;
  property: JsonSchemaProperty;
  renderField: RenderDynamicConfigField;
}> = ({ fieldName, property, renderField }) => (
  <div className="grid w-full grid-cols-1 gap-block md:grid-cols-2">
    {Object.entries(property.properties ?? {}).map(
      ([childName, childProperty]) => {
        const childFieldName = `${fieldName}.${childName}`;
        const isWide = ["array", "object"].includes(
          resolvePropertyInputType(childProperty),
        );
        return (
          <div
            key={childFieldName}
            className={cn("min-w-0", isWide && "md:col-span-2")}
          >
            {renderField({
              fieldName: childFieldName,
              property: childProperty,
            })}
          </div>
        );
      },
    )}
  </div>
);
