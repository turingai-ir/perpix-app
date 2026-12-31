import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";

interface ChoiceRowProps<T extends string | number> {
  label: string;
  choices: readonly { value: T; label: string }[];
  value?: T;
  onChoose: (value: T) => void;
}

/** One setting with a few exclusive choices: a named group of pressed/unpressed buttons. */
export function ChoiceRow<T extends string | number>({
  label,
  choices,
  value,
  onChoose,
}: ChoiceRowProps<T>) {
  return (
    <section
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-group p-inset"
    >
      <Typography render={<h3 />} variant="subhead" weight="medium">
        {label}
      </Typography>
      <ToggleGroup
        className="min-w-44"
        aria-label={label}
        value={value === undefined ? [] : [String(value)]}
        onValueChange={([next]) => {
          const chosen = choices.find(
            (choice) => String(choice.value) === next,
          );
          if (chosen) onChoose(chosen.value);
        }}
      >
        {choices.map((choice) => (
          <ToggleGroupItem
            key={choice.value}
            value={String(choice.value)}
            size="sm"
            className="flex-1"
          >
            {choice.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </section>
  );
}
