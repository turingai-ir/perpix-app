import { useId } from "react";

import { Typography } from "@perpix/ui/components/typography";
import { ColorInput } from "../../../components/color-input";

interface ColorRowProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
}

/** A colour setting: its name and the native colour picker, which is labelled for assistive technology. */
export function ColorRow({ label, value, onChange }: ColorRowProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex min-h-touch cursor-pointer items-center justify-between gap-group p-inset"
    >
      <Typography render={<span />} variant="subhead" weight="medium">
        {label}
      </Typography>
      <ColorInput
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
