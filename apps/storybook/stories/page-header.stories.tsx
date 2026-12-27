import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayoutGridIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { PageHeader } from "@perpix/ui/components/page-header";
import { HUES } from "@perpix/ui/lib/hue";

const meta = {
  title: "Components/PageHeader",
  component: PageHeader,
  args: {
    title: "Your creations",
    description: "Everything you made, in one place.",
    icon: <LayoutGridIcon />,
    hue: "amber",
    actions: <Button variant="tinted">New</Button>,
  },
  argTypes: {
    hue: { control: "select", options: [undefined, ...HUES] },
    icon: { control: false },
    actions: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-full p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const TitleOnly: Story = {
  args: { icon: undefined, description: undefined, actions: undefined },
};
