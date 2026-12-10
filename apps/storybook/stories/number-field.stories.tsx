import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { NumberField } from "@perpix/ui/components/number-field";

const meta = {
  title: "Components/NumberField",
  component: NumberField,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-xs">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "glass"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    scrub: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
    error: {
      control: "boolean",
    },
  },
  args: {
    variant: "default",
    size: "default",
    scrub: true,
    disabled: false,
    error: false,
    label: "اندازه فونت",
    unit: "px",
    min: 8,
    max: 120,
    step: 1,
    decrementLabel: "کاهش مقدار",
    incrementLabel: "افزایش مقدار",
  },
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [val, setVal] = useState<number | null>(24);
    return (
      <NumberField
        {...args}
        value={val}
        onValueChange={setVal}
        helperText="برچسب را به چپ و راست بکشید یا از دکمه‌ها استفاده کنید."
      />
    );
  },
};

export const StudioInspectorGrid: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-block rounded-card bg-card p-inset shadow-raised">
      <NumberField
        size="sm"
        label="عرض"
        unit="px"
        scrub
        defaultValue={1920}
        min={1}
        decrementLabel="کاهش عرض"
        incrementLabel="افزایش عرض"
      />
      <NumberField
        size="sm"
        label="ارتفاع"
        unit="px"
        scrub
        defaultValue={1080}
        min={1}
        decrementLabel="کاهش ارتفاع"
        incrementLabel="افزایش ارتفاع"
      />
      <NumberField
        size="sm"
        label="شفافیت"
        unit="%"
        scrub
        defaultValue={85}
        min={0}
        max={100}
        decrementLabel="کاهش شفافیت"
        incrementLabel="افزایش شفافیت"
      />
      <NumberField
        size="sm"
        label="چرخش"
        unit="°"
        scrub
        defaultValue={0}
        min={-180}
        max={180}
        decrementLabel="کاهش چرخش"
        incrementLabel="افزایش چرخش"
      />
    </div>
  ),
};

export const VariantsAndStates: Story = {
  render: () => (
    <div className="flex flex-col gap-block">
      <NumberField
        variant="glass"
        label="نسخه شیشه‌ای"
        unit="px"
        defaultValue={16}
        decrementLabel="کاهش"
        incrementLabel="افزایش"
      />
      <NumberField
        label="حالت خطا"
        defaultValue={150}
        max={100}
        error
        errorText="مقدار نباید از ۱۰۰ بیشتر باشد."
        decrementLabel="کاهش"
        incrementLabel="افزایش"
      />
      <NumberField
        label="غیرفعال"
        defaultValue={50}
        disabled
        decrementLabel="کاهش"
        incrementLabel="افزایش"
      />
    </div>
  ),
};
