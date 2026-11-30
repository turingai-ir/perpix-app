import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";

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
    closeLabel: "بستن پیام",
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Alert {...args}>
      <AlertTitle>به‌روزرسانی مدل پردازش</AlertTitle>
      <AlertDescription>
        نسخه جدید موتور زیرنویس با دقت بالاتر در تشخیص گفتار فارسی فعال شده
        است.
      </AlertDescription>
    </Alert>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      {VARIANTS.map((variant) => (
        <Alert key={variant} variant={variant}>
          <AlertTitle>وضعیت {variant}</AlertTitle>
          <AlertDescription>
            این یک پیام نمونه برای بررسی خوانایی رنگ‌ها و آیکون در تم روشن و
            تاریک است.
          </AlertDescription>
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
          <AlertTitle>بنر شیشه‌ای ({variant})</AlertTitle>
          <AlertDescription>
            مناسب برای نمایش اعلان‌های شناور روی پس‌زمینه‌های رنگی و تصویری.
          </AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};

export const DismissibleAndWithAction: Story = {
  render: () => {
    const [open, setOpen] = useState(true);

    if (!open) {
      return (
        <div className="flex justify-center">
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            نمایش دوباره هشدار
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
        closeLabel="بستن هشدار"
      >
        <AlertTitle>اعتبار حساب رو به اتمام است</AlertTitle>
        <AlertDescription>
          برای ادامه پردازش ویدیوهای طولانی، بسته خود را تمدید کنید.
        </AlertDescription>
        <AlertAction>
          <Button type="button" size="xs" variant="tinted">
            افزایش اعتبار
          </Button>
          <Button
            type="button"
            size="xs"
            variant="plain"
            onClick={() => setOpen(false)}
          >
            بعداً یادآوری کن
          </Button>
        </AlertAction>
      </Alert>
    );
  },
};
