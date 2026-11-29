import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SlidersHorizontalIcon } from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@perpix/ui/components/popover";
import { Switch } from "@perpix/ui/components/switch";

const meta = {
  title: "Components/Popover",
  component: PopoverContent,
  args: {
    variant: "glass",
    side: "bottom",
    align: "center",
    sideOffset: 8,
    closeLabel: "بستن",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
    },
    side: {
      control: "select",
      options: ["top", "bottom", "inline-start", "inline-end"],
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
    },
    sideOffset: {
      control: { type: "number", min: 0, max: 24, step: 2 },
    },
    closeLabel: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PopoverContent>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>
        نمایش اطلاعات حساب
      </PopoverTrigger>
      <PopoverContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
        closeLabel={args.closeLabel}
      >
        <PopoverTitle>اعتبار باقی‌مانده حساب</PopoverTitle>
        <PopoverDescription className="mt-1">
          شما ۱۲۰ دقیقه اعتبار پردازش زیرنویس هوشمند تا پایان ماه جاری در اختیار
          دارید.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
};

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>
        نمایش اطلاعات شیشه‌ای
      </PopoverTrigger>
      <PopoverContent closeLabel="بستن">
        <PopoverTitle>اعتبار باقی‌مانده حساب</PopoverTitle>
        <PopoverDescription className="mt-1">
          شما ۱۲۰ دقیقه اعتبار پردازش زیرنویس هوشمند تا پایان ماه جاری در اختیار
          دارید.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
};

export const OpenVariants: Story = {
  name: "حالت باز و متریال‌ها (Open & Variants)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-24 py-12">
      <Popover open>
        <PopoverTrigger render={<Button variant="glass" />}>
          متریال شیشه‌ای (Glass)
        </PopoverTrigger>
        <PopoverContent variant="glass" side="top" closeLabel="بستن">
          <PopoverTitle>پنجره شیشه‌ای</PopoverTitle>
          <PopoverDescription className="mt-1">
            نمایش روی پس‌زمینه مش و عکس برای بررسی کنتراست در دو تم.
          </PopoverDescription>
        </PopoverContent>
      </Popover>

      <Popover open>
        <PopoverTrigger render={<Button variant="glass" />}>
          متریال مات (Flat)
        </PopoverTrigger>
        <PopoverContent variant="flat" side="bottom" closeLabel="بستن">
          <PopoverTitle>پنجره بدون بلور</PopoverTitle>
          <PopoverDescription className="mt-1">
            مناسب برای نمایش روی ویدیو یا بوم در حال پخش.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  ),
};

export const PlacementsAndRTL: Story = {
  name: "جهت‌یابی منطقی و RTL (Logical Placements)",
  render: () => (
    <div className="grid grid-cols-2 gap-group sm:grid-cols-4">
      {(["top", "bottom", "inline-start", "inline-end"] as const).map(
        (side) => (
          <Popover key={side}>
            <PopoverTrigger render={<Button variant="glass" size="sm" />}>
              جهت {side}
            </PopoverTrigger>
            <PopoverContent side={side} closeLabel="بستن">
              <PopoverTitle>جایگیری {side}</PopoverTitle>
              <PopoverDescription className="mt-1">
                پاپ‌اور در جهت منطقی {side} باز می‌شود.
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        ),
      )}
    </div>
  ),
};

function InteractiveSettingsPopover() {
  const autoSyncId = useId();
  const [autoSync, setAutoSync] = useState(true);

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="tinted" />}>
        <SlidersHorizontalIcon aria-hidden="true" />
        تنظیمات سریع خروجی
      </PopoverTrigger>
      <PopoverContent closeLabel="بستن">
        <PopoverTitle>تنظیمات سریع</PopoverTitle>
        <PopoverDescription className="mt-1">
          تنظیمات خروجی زیرنویس را بدون ترک تایم‌لاین تغییر دهید.
        </PopoverDescription>
        <div className="mt-4 flex items-center justify-between gap-group">
          <label
            htmlFor={autoSyncId}
            className="cursor-pointer text-body font-medium text-foreground"
          >
            همگام‌سازی خودکار
          </label>
          <Switch
            id={autoSyncId}
            checked={autoSync}
            onCheckedChange={setAutoSync}
          />
        </div>
        <div className="mt-4 flex justify-end gap-group">
          <PopoverClose render={<Button variant="brand" size="sm" />}>
            تایید و بستن
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const InteractiveSettings: Story = {
  name: "فرم و اکشن تعاملی (Interactive Form)",
  render: () => <InteractiveSettingsPopover />,
};
