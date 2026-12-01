import type { Meta, StoryObj } from "@storybook/react-vite";

import { Backdrop } from "@perpix/ui/components/backdrop";
import { Button } from "@perpix/ui/components/button";
import { Card, CardDescription, CardTitle } from "@perpix/ui/components/card";

const meta = {
  title: "Components/Backdrop",
  component: Backdrop,
  parameters: { layout: "fullscreen" },
  argTypes: {
    variant: { control: "inline-radio", options: ["mesh", "plain"] },
  },
  args: { variant: "mesh" },
  render: (args) => (
    <div className="relative isolate flex min-h-dvh flex-col gap-section p-inset-lg">
      <Backdrop {...args} />
      <header className="flex items-center justify-between rounded-full glass px-inset py-2">
        <span className="text-headline font-semibold">طرح‌های من</span>
        <Button variant="tinted" size="sm">
          طرح جدید
        </Button>
      </header>
      <div className="grid grid-cols-2 gap-block">
        <Card>
          <CardTitle>محتوا روی سطح جامد</CardTitle>
          <CardDescription>
            کارت‌ها جامد می‌مانند؛ فقط نوارهای شناور شیشه‌ای‌اند.
          </CardDescription>
        </Card>
        <Card variant="glass">
          <CardTitle>سطح شیشه‌ای</CardTitle>
          <CardDescription>
            رنگ‌های پس‌زمینه از پشت شیشه دیده می‌شوند.
          </CardDescription>
        </Card>
      </div>
    </div>
  ),
} satisfies Meta<typeof Backdrop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Mesh: Story = {};
export const Plain: Story = { args: { variant: "plain" } };
