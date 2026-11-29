import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { GlassSurface } from "@perpix/ui/components/glass-surface";
import { Slider } from "@perpix/ui/components/slider";

const meta = {
  title: "Components/Slider",
  component: Slider,
  args: {
    variant: "default",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 48,
    disabled: false,
    error: false,
    showValueBubble: false,
    "aria-label": "مقدار اسلایدر",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "glass"],
    },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    disabled: { control: "boolean" },
    error: { control: "boolean" },
    showValueBubble: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center gap-6 p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

function SliderDemo() {
  const labelId = useId();
  const [value, setValue] = useState(48);

  return (
    <GlassSurface className="w-full space-y-2 rounded-card p-inset">
      <div className="flex justify-between text-footnote">
        <span id={labelId} className="text-muted-foreground">
          اندازه فونت زیرنویس
        </span>
        <span dir="ltr" className="font-semibold text-primary">
          {value}px
        </span>
      </div>
      <Slider
        aria-labelledby={labelId}
        value={value}
        onValueChange={(val) => typeof val === "number" && setValue(val)}
        min={16}
        max={96}
      />
    </GlassSurface>
  );
}

export const Default: Story = {
  render: () => <SliderDemo />,
};

function SliderBubbleDemo() {
  const labelId = useId();
  const [val, setVal] = useState(75);

  return (
    <GlassSurface className="w-full space-y-6 rounded-card p-inset-lg">
      <div className="flex justify-between text-footnote">
        <span id={labelId} className="text-muted-foreground">
          میزان شفافیت شیشه (با حباب شناور)
        </span>
        <span className="font-semibold text-primary">{val}٪</span>
      </div>
      <Slider
        aria-labelledby={labelId}
        value={val}
        showValueBubble
        formatValue={(v) => `${v}٪`}
        onValueChange={(newVal) => typeof newVal === "number" && setVal(newVal)}
        min={0}
        max={100}
      />
    </GlassSurface>
  );
}

export const WithValueBubble: Story = {
  name: "حباب مقدار شناور (Live Value Bubble)",
  render: () => <SliderBubbleDemo />,
};

function RangeSliderDemo() {
  const labelId = useId();
  const [range, setRange] = useState<[number, number]>([20, 75]);

  return (
    <GlassSurface className="w-full space-y-6 rounded-card p-inset-lg">
      <div className="flex justify-between text-footnote">
        <span id={labelId} className="text-muted-foreground">
          بازه زمانی برش ویدیو
        </span>
        <span dir="ltr" className="font-semibold text-primary">
          {range[0]}s – {range[1]}s
        </span>
      </div>
      <Slider
        aria-labelledby={labelId}
        value={range}
        showValueBubble
        formatValue={(v) => `${v}s`}
        onValueChange={(newVal) => {
          if (Array.isArray(newVal) && newVal.length >= 2) {
            setRange([newVal[0] ?? 0, newVal[1] ?? 100]);
          }
        }}
        min={0}
        max={100}
      />
    </GlassSurface>
  );
}

export const RangeSlider: Story = {
  name: "انتخاب بازه (Range Slider)",
  render: () => <RangeSliderDemo />,
};

export const States: Story = {
  name: "همه حالت‌ها (States & Variants)",
  render: () => (
    <GlassSurface className="flex w-full flex-col gap-block rounded-card p-inset-lg">
      <div className="space-y-1.5">
        <span className="text-footnote text-muted-foreground">پیش‌فرض (Default)</span>
        <Slider defaultValue={55} aria-label="اسلایدر پیش‌فرض" />
      </div>

      <div className="space-y-1.5">
        <span className="text-footnote text-muted-foreground">شیشه‌ای (Glass)</span>
        <Slider variant="glass" defaultValue={40} aria-label="اسلایدر شیشه‌ای" />
      </div>

      <div className="space-y-1.5">
        <span className="text-footnote text-muted-foreground">غیرفعال (Disabled)</span>
        <Slider disabled defaultValue={65} aria-label="اسلایدر غیرفعال" />
      </div>

      <div className="space-y-1.5">
        <span className="text-footnote text-destructive">خطا (Error)</span>
        <Slider error defaultValue={85} aria-label="اسلایدر با خطا" />
      </div>
    </GlassSurface>
  ),
};
