import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@phosphor-icons/react";
import { Toggle } from "@perpix/ui/components/toggle";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";

const meta = {
  title: "Components/Toggle",
  component: Toggle,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-center justify-center p-inset-lg">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline", "glass", "plain"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg"],
    },
    shape: {
      control: "select",
      options: ["rounded", "pill"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "default",
    size: "default",
    shape: "rounded",
    disabled: false,
    children: "ضخیم",
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Toggle {...args} aria-label="ضخیم">
      <TextBIcon aria-hidden="true" />
      <span>ضخیم</span>
    </Toggle>
  ),
};

export const StudioToolbarGroups: Story = {
  render: () => {
    const [align, setAlign] = useState<string[]>(["center"]);
    const [format, setFormat] = useState<string[]>(["bold"]);

    return (
      <div className="flex flex-col items-center gap-block">
        <ToggleGroup
          variant="glass"
          value={align}
          onValueChange={setAlign}
          aria-label="تراز متن"
        >
          <ToggleGroupItem value="start" aria-label="تراز ابتدا">
            <TextAlignRightIcon className="ltr:rotate-180" aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="وسط‌چین">
            <TextAlignCenterIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="end" aria-label="تراز انتها">
            <TextAlignLeftIcon className="ltr:rotate-180" aria-hidden="true" />
          </ToggleGroupItem>
        </ToggleGroup>

        <ToggleGroup
          multiple
          variant="default"
          value={format}
          onValueChange={setFormat}
          aria-label="قالب‌بندی متن"
        >
          <ToggleGroupItem value="bold" aria-label="ضخیم">
            <TextBIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="کج">
            <TextItalicIcon aria-hidden="true" />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="زیرخط">
            <TextUnderlineIcon aria-hidden="true" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    );
  },
};

export const AllVariantsAndSizes: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-block">
      <div className="flex flex-wrap items-center gap-group">
        {(["default", "outline", "glass", "plain"] as const).map((variant) => (
          <Toggle key={variant} variant={variant} defaultPressed>
            {variant}
          </Toggle>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-group">
        {(["xs", "sm", "default", "lg"] as const).map((size) => (
          <Toggle key={size} size={size} variant="outline">
            {size}
          </Toggle>
        ))}
      </div>
    </div>
  ),
};
