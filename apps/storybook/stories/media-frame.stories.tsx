import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageIcon, RefreshCwIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";
import {
  MediaFrame,
  MediaFrameActions,
} from "@perpix/ui/components/media-frame";

const PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="hsl(268 60% 40%)"/><circle cx="200" cy="220" r="110" fill="hsl(30 90% 70%)"/></svg>',
)}`;

const meta = {
  title: "Components/MediaFrame",
  component: MediaFrame,
  args: { ratio: 4 / 5 },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["ready", "loading", "empty", "error"],
    },
    fit: { control: "inline-radio", options: ["cover", "contain"] },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MediaFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  render: (args) => (
    <MediaFrame {...args}>
      <img src={PHOTO} alt="نمونهٔ خروجی" />
      <MediaFrameActions>
        <Button variant="clear" size="sm">
          استفاده به‌عنوان مرجع
        </Button>
      </MediaFrameActions>
    </MediaFrame>
  ),
};

export const Selected: Story = { ...Ready, args: { selected: true } };
export const Loading: Story = { args: { status: "loading" } };

export const Failed: Story = {
  render: (args) => (
    <MediaFrame {...args} status="error">
      <EmptyState
        tone="destructive"
        icon={<ImageIcon />}
        title="فایل باز نشد"
        description="اینترنتت رو چک کن و دوباره امتحان کن."
        action={
          <Button variant="outline">
            <RefreshCwIcon aria-hidden="true" />
            تلاش دوباره
          </Button>
        }
      />
    </MediaFrame>
  ),
};
