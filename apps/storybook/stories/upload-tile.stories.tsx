import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageIcon } from "@animateicons/react/lucide";
import { UploadItem, UploadTile } from "@perpix/ui/components/upload-tile";

const PHOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="hsl(200 60% 45%)"/></svg>',
)}`;

const meta = {
  title: "Components/UploadTile",
  component: UploadTile,
  args: { label: "افزودن عکس" },
  argTypes: {
    size: { control: "inline-radio", options: ["icon", "tile", "wide"] },
  },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UploadTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Icon: Story = { args: { size: "icon" } };
export const Wide: Story = {
  args: { size: "wide", icon: <ImageIcon aria-hidden="true" /> },
};
export const Disabled: Story = { args: { disabled: true } };

export const Items: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-group">
      <UploadItem onRemove={() => {}} removeLabel="حذف عکس">
        <img src={PHOTO} alt="مرجع ۱" />
      </UploadItem>
      <UploadItem status="uploading" statusLabel="در حال آپلود" />
      <UploadItem
        status="error"
        statusLabel="حجمش زیاده"
        onRemove={() => {}}
        removeLabel="حذف فایل ناموفق"
      />
      <UploadTile {...args} />
    </div>
  ),
};
