import { ListSwitch } from "@perpix/ui/components/list";

interface SwitchRowProps {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/** A setting that is on or off: its name and a line of help on the start side, the switch on the end side. */
export function SwitchRow({ label, hint, ...props }: SwitchRowProps) {
  return (
    <ListSwitch description={hint} {...props}>
      {label}
    </ListSwitch>
  );
}
