import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ClapperboardIcon, ImageIcon } from "@animateicons/react/lucide";
import {
  ChoiceTile,
  ChoiceTileGroup,
} from "@perpix/ui/components/choice-tile";

const RATIOS = [
  { value: "9:16", hint: "ریلز و استوری", ratio: 9 / 16 },
  { value: "4:5", hint: "پست اینستا", ratio: 4 / 5 },
  { value: "1:1", hint: "مربع", ratio: 1 },
  { value: "16:9", hint: "یوتیوب", ratio: 16 / 9 },
];

const meta = {
  title: "Components/ChoiceTile",
  component: ChoiceTile,
  args: { label: "گزینه", value: "one" },
  argTypes: { layout: { control: "inline-radio", options: ["tile", "row"] } },
  decorators: [
    (Story) => (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChoiceTile>;

export default meta;
type Story = StoryObj<typeof meta>;

function Ratios() {
  const [value, setValue] = useState("9:16");
  return (
    <ChoiceTileGroup
      aria-label="نسبت تصویر"
      value={value}
      onValueChange={setValue}
    >
      {RATIOS.map((item) => (
        <ChoiceTile
          key={item.value}
          value={item.value}
          label={<bdi dir="ltr">{item.value}</bdi>}
          description={item.hint}
          media={
            <span
              className="block h-8 rounded-sm border-2 border-current"
              style={{ aspectRatio: String(item.ratio) }}
            />
          }
        />
      ))}
    </ChoiceTileGroup>
  );
}

export const Tiles: Story = { render: () => <Ratios /> };

export const Rows: Story = {
  render: () => (
    <ChoiceTileGroup aria-label="مدل" columns={1} defaultValue="open">
      <ChoiceTile
        layout="row"
        value="open"
        media={<ImageIcon />}
        label="Nano Banana"
        description="سریع و دقیق برای عکس محصول"
        meta="حدود ۴۰ توکن"
      />
      <ChoiceTile
        layout="row"
        value="locked"
        media={<ClapperboardIcon />}
        label="Veo"
        description="ویدیوی سینمایی با صدا"
        lockedLabel="با اشتراک باز می‌شه"
      />
      <ChoiceTile layout="row" value="off" label="غیرفعال" disabled />
    </ChoiceTileGroup>
  ),
};
