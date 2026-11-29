import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "@perpix/ui/components/switch";

const meta = {
  title: "Components/Switch",
  component: Switch,
  args: {
    variant: "default",
    size: "default",
    disabled: false,
    error: false,
    defaultChecked: true,
    "aria-label": "تغییر وضعیت",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    size: {
      control: "inline-radio",
      options: ["sm", "default"],
    },
    disabled: {
      control: "boolean",
    },
    error: {
      control: "boolean",
    },
    defaultChecked: {
      control: "boolean",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Switch>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function SwitchDemo() {
  const id = useId();
  const descriptionId = useId();
  const [checked, setChecked] = useState(true);

  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-4 rounded-card glass p-inset">
      <div className="space-y-0.5">
        <label
          htmlFor={id}
          className="cursor-pointer text-body font-medium text-foreground"
        >
          حذف خودکار سکوت‌ها
        </label>
        <p id={descriptionId} className="text-footnote text-muted-foreground">
          فواصل خالی بین صحبت‌ها را حذف می‌کند.
        </p>
      </div>
      <Switch
        id={id}
        aria-describedby={descriptionId}
        checked={checked}
        onCheckedChange={setChecked}
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <SwitchDemo />,
};

export const States: Story = {
  name: "همه حالت‌ها (States & Sizes)",
  render: () => (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center gap-6">
        <Switch defaultChecked aria-label="سوییچ فعال" />
        <Switch aria-label="سوییچ غیرفعال انتخاب‌نشده" />
        <Switch disabled defaultChecked aria-label="سوییچ قفل‌شده فعال" />
        <Switch disabled aria-label="سوییچ قفل‌شده غیرفعال" />
        <Switch error aria-label="سوییچ با خطای اعتبارسنجی" />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <Switch size="sm" defaultChecked aria-label="سوییچ کوچک فعال" />
        <Switch size="sm" aria-label="سوییچ کوچک خاموش" />
        <Switch variant="glass" aria-label="سوییچ شیشه‌ای خاموش" />
        <Switch variant="glass" defaultChecked aria-label="سوییچ شیشه‌ای فعال" />
      </div>
    </div>
  ),
};
