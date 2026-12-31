import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchIcon, TriangleAlertIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  args: {
    icon: <SearchIcon />,
    title: "مدلی پیدا نشد",
    description: "اسم دیگه‌ای رو امتحان کن.",
  },
  argTypes: {
    size: { control: "inline-radio", options: ["default", "sm"] },
    tone: { control: "inline-radio", options: ["default", "destructive"] },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
export const WithAction: Story = {
  args: {
    icon: <TriangleAlertIcon />,
    tone: "destructive",
    title: "گفتگو باز نشد",
    description: "چیزی از دست نرفته. دوباره امتحان کن.",
    action: <Button variant="outline">تلاش دوباره</Button>,
  },
};
