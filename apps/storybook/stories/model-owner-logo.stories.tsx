import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import { ModelOwnerLogo } from "@perpix/ui/components/model-owner-logo";
import { MODEL_OWNER_LOGOS } from "@perpix/ui/lib/model-owner-logos";

const meta = {
  title: "Components/ModelOwnerLogo",
  component: ModelOwnerLogo,
  args: { owner: "OPEN_AI" },
  argTypes: {
    owner: { control: "select", options: Object.keys(MODEL_OWNER_LOGOS) },
  },
} satisfies Meta<typeof ModelOwnerLogo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { className: "size-12" } };

/** Point at one: its mark moves once. */
export const AllOwners: Story = {
  render: () => (
    <div className="flex flex-wrap gap-group p-inset-lg">
      {Object.keys(MODEL_OWNER_LOGOS).map((owner) => (
        <Button key={owner} variant="outline">
          <ModelOwnerLogo owner={owner} />
          <bdi dir="ltr">{owner}</bdi>
        </Button>
      ))}
    </div>
  ),
};
