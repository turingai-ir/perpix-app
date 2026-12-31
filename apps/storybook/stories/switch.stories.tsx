import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "@perpix/ui/components/switch";
import { m } from "../i18n";

const meta = {
  title: "Components/Switch",
  component: Switch,
  args: {
    variant: "default",
    size: "default",
    disabled: false,
    error: false,
    defaultChecked: true,
    "aria-label": m["switch.toggleState"](),
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    size: {
      control: "inline-radio",
      options: ["sm", "default"],
    },
    disabled: {
      control: "boolean",
    },
    error: {
      control: "boolean",
    },
    defaultChecked: {
      control: "boolean",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Switch>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function SwitchDemo() {
  const id = useId();
  const descriptionId = useId();
  const [checked, setChecked] = useState(true);

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4 rounded-card glass p-inset">
      <div className="space-y-0.5">
        <label
          htmlFor={id}
          className="cursor-pointer text-body font-medium text-foreground"
        >
          {m["switch.autoRemoveSilences"]()}
        </label>
        <p id={descriptionId} className="text-footnote text-muted-foreground">
          {m["switch.removeSilencesDescription"]()}
        </p>
      </div>
      <Switch
        id={id}
        aria-describedby={descriptionId}
        checked={checked}
        onCheckedChange={setChecked}
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <SwitchDemo />,
};

export const States: Story = {
  name: m["switch.statesSizesStory"](),
  render: () => (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center gap-6">
        <Switch defaultChecked aria-label={m["switch.switchOn"]()} />
        <Switch aria-label={m["switch.switchOffUnchecked"]()} />
        <Switch
          disabled
          defaultChecked
          aria-label={m["switch.lockedSwitchOn"]()}
        />
        <Switch disabled aria-label={m["switch.lockedSwitchOff"]()} />
        <Switch error aria-label={m["switch.switchValidationError"]()} />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <Switch
          size="sm"
          defaultChecked
          aria-label={m["switch.smallSwitchOn"]()}
        />
        <Switch size="sm" aria-label={m["switch.smallSwitchOff"]()} />
        <Switch variant="glass" aria-label={m["switch.glassSwitchOff"]()} />
        <Switch
          variant="glass"
          defaultChecked
          aria-label={m["switch.glassSwitchOn"]()}
        />
      </div>
    </div>
  ),
};
