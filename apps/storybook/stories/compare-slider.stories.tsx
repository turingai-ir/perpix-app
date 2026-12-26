import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import { CompareSlider } from "@perpix/ui/components/compare-slider";

const toSvgDataUri = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const BEFORE_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(230 12% 48%)" />
      <stop offset="55%" stop-color="hsl(225 10% 66%)" />
      <stop offset="100%" stop-color="hsl(220 8% 76%)" />
    </linearGradient>
    <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(225 10% 56%)" />
      <stop offset="100%" stop-color="hsl(230 14% 34%)" />
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(%23sky)" />
  <circle cx="400" cy="300" r="88" fill="hsl(220 8% 84%)" opacity="0.65" />
  <path d="M0 500 L150 320 L310 440 L470 250 L650 420 L800 310 L800 500 Z" fill="hsl(230 10% 42%)" />
  <path d="M0 500 L210 380 L380 465 L560 330 L740 455 L800 410 L800 500 Z" fill="hsl(230 12% 30%)" />
  <rect y="500" width="800" height="300" fill="url(%23lake)" />
  <rect x="310" y="530" width="180" height="10" rx="5" fill="hsl(220 10% 80%)" opacity="0.35" />
  <rect x="340" y="556" width="120" height="8" rx="4" fill="hsl(220 10% 80%)" opacity="0.28" />
  <rect x="362" y="580" width="76" height="6" rx="3" fill="hsl(220 10% 80%)" opacity="0.22" />
</svg>
`);

const AFTER_SVG = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(268 78% 36%)" />
      <stop offset="50%" stop-color="hsl(312 82% 56%)" />
      <stop offset="100%" stop-color="hsl(28 96% 68%)" />
    </linearGradient>
    <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(292 64% 42%)" />
      <stop offset="100%" stop-color="hsl(248 68% 16%)" />
    </linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(48 100% 86%)" />
      <stop offset="100%" stop-color="hsl(18 96% 62%)" />
    </linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(%23sky)" />
  <circle cx="400" cy="300" r="126" fill="hsl(38 100% 72%)" opacity="0.28" />
  <circle cx="400" cy="300" r="88" fill="url(%23sun)" />
  <path d="M0 500 L150 320 L310 440 L470 250 L650 420 L800 310 L800 500 Z" fill="hsl(262 56% 24%)" />
  <path d="M0 500 L210 380 L380 465 L560 330 L740 455 L800 410 L800 500 Z" fill="hsl(252 62% 14%)" />
  <rect y="500" width="800" height="300" fill="url(%23lake)" />
  <rect x="290" y="530" width="220" height="10" rx="5" fill="hsl(44 100% 80%)" opacity="0.82" />
  <rect x="328" y="556" width="144" height="8" rx="4" fill="hsl(34 100% 72%)" opacity="0.68" />
  <rect x="358" y="580" width="84" height="6" rx="3" fill="hsl(320 90% 74%)" opacity="0.54" />
  <rect x="378" y="602" width="44" height="5" rx="2.5" fill="hsl(192 92% 72%)" opacity="0.45" />
</svg>
`);

const meta = {
  title: "Components/CompareSlider",
  component: CompareSlider,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <div className="w-full max-w-md">
          <Story />
        </div>
      </div>
    ),
  ],
  argTypes: {
    defaultValue: {
      control: { type: "range", min: 0, max: 100, step: 1 },
    },
    aspectClassName: {
      control: "select",
      options: ["aspect-square", "aspect-video", "aspect-[4/3]"],
    },
    dir: {
      control: "inline-radio",
      options: [undefined, "rtl", "ltr"],
    },
  },
  args: {
    beforeSrc: BEFORE_SVG,
    afterSrc: AFTER_SVG,
    beforeAlt: "تصویر اصلی پیش از اصلاح رنگ",
    afterAlt: "تصویر بهبودیافته پس از اصلاح رنگ",
    beforeLabel: "قبل",
    afterLabel: "بعد",
    label: "مقایسه تصویر قبل و بعد",
    defaultValue: 50,
    aspectClassName: "aspect-square",
  },
} satisfies Meta<typeof CompareSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Controlled: Story = {
  render: function Controlled(args) {
    const [position, setPosition] = useState(35);

    return (
      <div className="flex flex-col gap-block">
        <CompareSlider {...args} value={position} onValueChange={setPosition} />
        <div className="flex items-center justify-between gap-group">
          <span className="text-footnote font-medium text-muted-foreground tabular-nums">
            {Math.round(position)}%
          </span>
          <div className="flex items-center gap-group">
            <Button
              type="button"
              variant="subtle"
              size="sm"
              onClick={() => setPosition(0)}
            >
              بعد
            </Button>
            <Button
              type="button"
              variant="subtle"
              size="sm"
              onClick={() => setPosition(50)}
            >
              میانه
            </Button>
            <Button
              type="button"
              variant="subtle"
              size="sm"
              onClick={() => setPosition(100)}
            >
              قبل
            </Button>
          </div>
        </div>
      </div>
    );
  },
};

export const WithoutLabels: Story = {
  args: {
    beforeLabel: undefined,
    afterLabel: undefined,
  },
};

export const Widescreen: Story = {
  args: {
    aspectClassName: "aspect-video",
    defaultValue: 62,
  },
};

export const Directions: Story = {
  render: (args) => (
    <div className="grid grid-cols-1 gap-block sm:grid-cols-2">
      <div className="flex flex-col gap-group">
        <span className="text-footnote font-medium text-muted-foreground">
          RTL
        </span>
        <CompareSlider
          {...args}
          dir="rtl"
          defaultValue={30}
          beforeLabel="قبل"
          afterLabel="بعد"
          label="مقایسه در حالت راست‌به‌چپ"
        />
      </div>
      <div className="flex flex-col gap-group">
        <span className="text-footnote font-medium text-muted-foreground">
          LTR
        </span>
        <CompareSlider
          {...args}
          dir="ltr"
          defaultValue={30}
          beforeLabel="Before"
          afterLabel="After"
          label="Compare before and after"
        />
      </div>
    </div>
  ),
};
