import type { FC } from "react";

import { Chip } from "@perpix/ui/components/chip";
import { Typography } from "@perpix/ui/components/typography";

interface Props {
  label: string;
  hint?: string;
  modelIds: readonly string[];
  value: string;
  onChange: (model: string) => void;
}

export const ModelChoice: FC<Props> = ({
  label,
  hint,
  modelIds,
  value,
  onChange,
}) => (
  <fieldset>
    <legend className="mb-2 text-footnote font-medium">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {modelIds.map((id) => (
        <Chip
          key={id}
          dir="ltr"
          variant="flat"
          selected={id === value}
          showCheckIcon={false}
          size="sm"
          onClick={() => onChange(id)}
        >
          {id}
        </Chip>
      ))}
    </div>
    {hint && (
      <Typography variant="caption" tone="muted" className="mt-2">
        {hint}
      </Typography>
    )}
  </fieldset>
);
