import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowCounterClockwiseIcon,
  FloppyDiskIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@perpix/ui/components/tooltip";

const meta = {
  title: "Components/Tooltip",
  component: TooltipContent,
  args: {
    variant: "night",
    side: "top",
    align: "center",
    sideOffset: 6,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["night", "glass"],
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
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center p-inset-lg">
        <TooltipProvider delay={150}>
          <Story />
        </TooltipProvider>
      </div>
    ),
  ],
} satisfies Meta<typeof TooltipContent>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="glass" />}>
        واگرد (Undo)
      </TooltipTrigger>
      <TooltipContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
      >
        <span className="inline-flex items-center gap-1.5">
          <span>بازگشت به مرحله قبل</span>
          <kbd
            dir="ltr"
            className="rounded bg-current/15 px-1.5 py-0.5 text-caption font-medium"
          >
            Ctrl+Z
          </kbd>
        </span>
      </TooltipContent>
    </Tooltip>
  ),
};

export const OpenVariants: Story = {
  name: "حالت باز و متریال‌ها (Open & Variants)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-16 py-8">
      <Tooltip open>
        <TooltipTrigger render={<Button variant="glass" />}>
          متریال تیره (Night)
        </TooltipTrigger>
        <TooltipContent variant="night" side="top">
          توضیح راهنما با کنتراست بالا در هر دو تم
        </TooltipContent>
      </Tooltip>

      <Tooltip open>
        <TooltipTrigger render={<Button variant="glass" />}>
          متریال شیشه‌ای (Glass)
        </TooltipTrigger>
        <TooltipContent variant="glass" side="bottom">
          راهنمای شیشه‌ای هماهنگ با پس‌زمینه
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};

export const PlacementsAndRTL: Story = {
  name: "جهت‌یابی منطقی و RTL (Logical Placements)",
  render: () => (
    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          بالا (top)
        </TooltipTrigger>
        <TooltipContent side="top">نمایش در بالای دکمه</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          پایین (bottom)
        </TooltipTrigger>
        <TooltipContent side="bottom">نمایش در پایین دکمه</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          ابتدا (inline-start)
        </TooltipTrigger>
        <TooltipContent side="inline-start">
          ابتدای جهت فعلی (RTL / LTR)
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger render={<Button variant="glass" size="sm" />}>
          انتها (inline-end)
        </TooltipTrigger>
        <TooltipContent side="inline-end">
          انتهای جهت فعلی (RTL / LTR)
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};

export const IconButtonsWithShortcuts: Story = {
  name: "دکمه‌های آیکونی و میانبر (Icon Buttons)",
  render: () => (
    <div className="flex items-center gap-group">
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="glass" size="icon" aria-label="واگرد" />}
        >
          <ArrowCounterClockwiseIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>
          <span className="inline-flex items-center gap-1.5">
            <span>واگرد</span>
            <kbd
              dir="ltr"
              className="rounded bg-current/15 px-1.5 py-0.5 text-caption font-medium"
            >
              Ctrl+Z
            </kbd>
          </span>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={<Button variant="tinted" size="icon" aria-label="ذخیره" />}
        >
          <FloppyDiskIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>
          <span className="inline-flex items-center gap-1.5">
            <span>ذخیره پروژه</span>
            <kbd
              dir="ltr"
              className="rounded bg-current/15 px-1.5 py-0.5 text-caption font-medium"
            >
              Ctrl+S
            </kbd>
          </span>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button variant="destructive" size="icon" aria-label="حذف" />
          }
        >
          <TrashIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>حذف لایه انتخاب‌شده</TooltipContent>
      </Tooltip>
    </div>
  ),
};
