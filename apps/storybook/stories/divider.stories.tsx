import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "@perpix/ui/components/card";
import { Divider } from "@perpix/ui/components/divider";
import { m } from "../i18n";

const meta = {
  title: "Components/Divider",
  component: Divider,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-lg">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
    variant: {
      control: "select",
      options: ["default", "subtle", "strong", "dashed"],
    },
    inset: {
      control: "select",
      options: ["none", "sm", "md"],
    },
    textAlign: {
      control: "select",
      options: ["center", "start", "end"],
    },
    decorative: {
      control: "boolean",
    },
  },
  args: {
    orientation: "horizontal",
    variant: "default",
    inset: "none",
    textAlign: "center",
    decorative: false,
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Card className="gap-block">
      <p className="text-body text-foreground">
        {m["divider.cardSectionOne"]()}
      </p>
      <Divider {...args} />
      <p className="text-body text-muted-foreground">
        {m["divider.cardSectionTwo"]()}
      </p>
    </Card>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <Card className="gap-block">
      {(["default", "subtle", "strong", "dashed"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="text-caption text-muted-foreground">{variant}</span>
          <Divider variant={variant} />
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <span className="text-caption text-muted-foreground">
          inset=&quot;md&quot;
        </span>
        <Divider inset="md" />
      </div>
    </Card>
  ),
};

export const WithLabels: Story = {
  render: () => (
    <Card className="gap-block">
      <Divider textAlign="center">{m["divider.orSignInWith"]()}</Divider>
      <Divider textAlign="start">{m["divider.advancedSettings"]()}</Divider>
      <Divider textAlign="end" variant="dashed">
        {m["divider.sectionEnd"]()}
      </Divider>
    </Card>
  ),
};

export const VerticalInRow: Story = {
  render: () => (
    <Card variant="glass" padding="sm">
      <div className="flex h-9 items-center justify-around gap-3 text-subhead font-medium text-foreground">
        <span>{m["common.projects"]()}</span>
        <Divider orientation="vertical" variant="subtle" inset="sm" />
        <span>{m["divider.templates"]()}</span>
        <Divider orientation="vertical" variant="subtle" inset="sm" />
        <span>{m["common.settings"]()}</span>
      </div>
    </Card>
  ),
};
