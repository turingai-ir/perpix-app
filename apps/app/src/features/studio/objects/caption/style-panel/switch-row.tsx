import { useId } from "react";

import { Switch } from "@perpix/ui/components/switch";
import { Typography } from "@perpix/ui/components/typography";

interface SwitchRowProps {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/** A setting that is on or off: its name and a line of help on the start side, the switch on the end side. */
export function SwitchRow({
  label,
  hint,
  checked,
  disabled,
  onCheckedChange,
}: SwitchRowProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-group p-inset"
    >
      <span className="min-w-0 flex-1">
        <Typography
          render={<span />}
          variant="subhead"
          weight="medium"
          className="block"
        >
          {label}
        </Typography>
        <Typography
          render={<span />}
          variant="footnote"
          tone="muted"
          className="block"
        >
          {hint}
        </Typography>
      </span>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </label>
  );
}
