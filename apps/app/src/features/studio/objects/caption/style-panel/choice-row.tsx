import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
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
      <ButtonGroup variant="outline" className="min-w-44" aria-label={label}>
        {choices.map((choice) => (
          <Button
            key={choice.value}
            size="sm"
            className="flex-1"
            variant={choice.value === value ? "tinted" : "plain"}
            aria-pressed={choice.value === value}
            onClick={() => onChoose(choice.value)}
          >
            {choice.label}
          </Button>
        ))}
      </ButtonGroup>
    </section>
  );
}
