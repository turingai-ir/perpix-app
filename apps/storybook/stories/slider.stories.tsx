import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "@perpix/ui/components/card";
import { Slider } from "@perpix/ui/components/slider";
import { m } from "../i18n";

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
    "aria-label": m["slider.sliderValue"](),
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
    <Card variant="glass" className="w-full space-y-2 rounded-card p-inset">
      <div className="flex justify-between text-footnote">
        <span id={labelId} className="text-muted-foreground">
          {m["slider.captionFontSize"]()}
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
    </Card>
  );
}

export const Default: Story = {
  render: () => <SliderDemo />,
};

function SliderBubbleDemo() {
  const labelId = useId();
  const [val, setVal] = useState(75);

  return (
    <Card variant="glass" className="w-full space-y-6 rounded-card p-inset-lg">
      <div className="flex justify-between text-footnote">
        <span id={labelId} className="text-muted-foreground">
          {m["slider.glassOpacityBubble"]()}
        </span>
        <span className="font-semibold text-primary">
          {val}
          {m["common.active"]()}
        </span>
      </div>
      <Slider
        aria-labelledby={labelId}
        value={val}
        showValueBubble
        formatValue={(v) => m["slider.percentValue"]({ v })}
        onValueChange={(newVal) => typeof newVal === "number" && setVal(newVal)}
        min={0}
        max={100}
      />
    </Card>
  );
}

export const WithValueBubble: Story = {
  name: m["slider.liveValueBubbleStory"](),
  render: () => <SliderBubbleDemo />,
};

function RangeSliderDemo() {
  const labelId = useId();
  const [range, setRange] = useState<[number, number]>([20, 75]);

  return (
    <Card variant="glass" className="w-full space-y-6 rounded-card p-inset-lg">
      <div className="flex justify-between text-footnote">
        <span id={labelId} className="text-muted-foreground">
          {m["slider.videoTrimRange"]()}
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
    </Card>
  );
}

export const RangeSlider: Story = {
  name: m["slider.rangeSliderStory"](),
  render: () => <RangeSliderDemo />,
};

export const States: Story = {
  name: m["slider.statesVariantsStory"](),
  render: () => (
    <Card
      variant="glass"
      className="flex w-full flex-col gap-block rounded-card p-inset-lg"
    >
      <div className="space-y-1.5">
        <span className="text-footnote text-muted-foreground">
          {m["slider.defaultLabel"]()}
        </span>
        <Slider
          defaultValue={55}
          aria-label={m["slider.defaultSliderAriaLabel"]()}
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-footnote text-muted-foreground">
          {m["common.glass"]()}
        </span>
        <Slider
          variant="glass"
          defaultValue={40}
          aria-label={m["slider.glassSliderAriaLabel"]()}
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-footnote text-muted-foreground">
          {m["slider.disabledLabel"]()}
        </span>
        <Slider
          disabled
          defaultValue={65}
          aria-label={m["slider.disabledSliderAriaLabel"]()}
        />
      </div>

      <div className="space-y-1.5">
        <span className="text-footnote text-destructive">
          {m["slider.errorLabel"]()}
        </span>
        <Slider
          error
          defaultValue={85}
          aria-label={m["slider.errorSliderAriaLabel"]()}
        />
      </div>
    </Card>
  ),
};
