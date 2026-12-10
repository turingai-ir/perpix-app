import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@perpix/ui/components/radio-group";

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ExportFormatCards: Story = {
  render: function Render() {
    const [format, setFormat] = useState("png");

    return (
      <div className="w-80">
        <RadioGroup
          value={format}
          onValueChange={(val) => setFormat(String(val))}
          aria-label="فرمت خروجی"
        >
          <RadioGroupCard>
            <RadioGroupItem value="png" className="mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-body font-medium text-foreground">
                PNG بدون افت کیفیت
              </span>
              <span className="text-caption text-muted-foreground">
                مناسب برای زیرنویس، لوگو و پس‌زمینه شفاف
              </span>
            </div>
          </RadioGroupCard>
          <RadioGroupCard>
            <RadioGroupItem value="webp" className="mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-body font-medium text-foreground">
                WebP بهینه
              </span>
              <span className="text-caption text-muted-foreground">
                حجم کم با کیفیت بالا برای وب و شبکه‌های اجتماعی
              </span>
            </div>
          </RadioGroupCard>
          <RadioGroupCard>
            <RadioGroupItem value="jpg" className="mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <span className="text-body font-medium text-foreground">JPG</span>
              <span className="text-caption text-muted-foreground">
                سازگار با همه دستگاه‌ها و پلتفرم‌ها
              </span>
            </div>
          </RadioGroupCard>
        </RadioGroup>
      </div>
    );
  },
};

export const HorizontalInline: Story = {
  render: () => (
    <RadioGroup
      defaultValue="1x"
      orientation="horizontal"
      aria-label="مقیاس خروجی"
    >
      {/* RadioGroupItem is the control wrapped by this label. */}
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className="flex cursor-pointer items-center gap-2 text-body">
        <RadioGroupItem value="1x" size="sm" />
        <span>۱x</span>
      </label>
      {/* RadioGroupItem is the control wrapped by this label. */}
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className="flex cursor-pointer items-center gap-2 text-body">
        <RadioGroupItem value="2x" size="sm" />
        <span>۲x</span>
      </label>
      {/* RadioGroupItem is the control wrapped by this label. */}
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className="flex cursor-pointer items-center gap-2 text-body">
        <RadioGroupItem value="3x" size="sm" />
        <span>۳x</span>
      </label>
    </RadioGroup>
  ),
};
