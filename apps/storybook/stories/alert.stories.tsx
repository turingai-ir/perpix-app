import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { m } from "../i18n";

const VARIANTS = [
  "default",
  "info",
  "success",
  "warning",
  "destructive",
] as const;

const meta = {
  title: "Components/Alert",
  component: Alert,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-xl">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: [...VARIANTS],
    },
    surface: {
      control: "select",
      options: ["solid", "glass"],
    },
    hideIcon: {
      control: "boolean",
    },
    dismissible: {
      control: "boolean",
    },
  },
  args: {
    variant: "info",
    surface: "solid",
    hideIcon: false,
    dismissible: false,
    closeLabel: m["alert.closeMessage"](),
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Alert {...args}>
      <AlertTitle>{m["alert.modelUpdateTitle"]()}</AlertTitle>
      <AlertDescription>{m["alert.modelUpdateDescription"]()}</AlertDescription>
    </Alert>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {VARIANTS.map((variant) => (
        <Alert key={variant} variant={variant}>
          <AlertTitle>
            {m["common.status"]()} {variant}
          </AlertTitle>
          <AlertDescription>{m["alert.readabilityNote"]()}</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};

export const GlassSurfaceAlerts: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {VARIANTS.map((variant) => (
        <Alert key={variant} variant={variant} surface="glass">
          <AlertTitle>
            {m["alert.glassBanner"]()}
            {variant})
          </AlertTitle>
          <AlertDescription>{m["alert.floatingNotice"]()}</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};

export const DismissibleAndWithAction: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);

    if (!open) {
      return (
        <div className="flex justify-center">
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            {m["alert.showAlertAgain"]()}
          </Button>
        </div>
      );
    }

    return (
      <Alert
        variant="warning"
        dismissible
        open={open}
        onOpenChange={setOpen}
        closeLabel={m["alert.closeAlert"]()}
      >
        <AlertTitle>{m["alert.lowCreditTitle"]()}</AlertTitle>
        <AlertDescription>{m["alert.lowCreditDescription"]()}</AlertDescription>
        <AlertAction>
          <Button type="button" size="xs" variant="tinted">
            {m["alert.addCredit"]()}
          </Button>
          <Button
            type="button"
            size="xs"
            variant="plain"
            onClick={() => setOpen(false)}
          >
            {m["alert.remindLater"]()}
          </Button>
        </AlertAction>
      </Alert>
    );
  },
};
