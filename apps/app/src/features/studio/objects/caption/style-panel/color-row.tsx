import { useId } from "react";

import { Typography } from "@perpix/ui/components/typography";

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
      className="flex min-h-11 cursor-pointer items-center justify-between gap-group p-inset"
    >
      <Typography render={<span />} variant="subhead" weight="medium">
        {label}
      </Typography>
      <input
        id={id}
        type="color"
        value={value}
        className="h-10 w-16 cursor-pointer rounded-control"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
