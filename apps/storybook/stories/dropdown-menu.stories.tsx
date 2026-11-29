import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyIcon,
  EyeIcon,
  PencilSimpleIcon,
  SparkleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  type DropdownMenuContentProps,
} from "@perpix/ui/components/dropdown-menu";

const meta = {
  title: "Components/DropdownMenu",
  component: DropdownMenuContent,
  args: {
    variant: "glass",
    side: "bottom",
    align: "start",
    sideOffset: 6,
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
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
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DropdownMenuContent>;
export default meta;

type Story = StoryObj<typeof meta>;

function MenuDemo(args: DropdownMenuContentProps) {
  const [showGuides, setShowGuides] = useState(true);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="glass" />}>
        منوی عملیات
      </DropdownMenuTrigger>
      <DropdownMenuContent
        variant={args.variant}
        side={args.side}
        align={args.align}
        sideOffset={args.sideOffset}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>عملیات استودیو</DropdownMenuLabel>
          <DropdownMenuItem>
            <PencilSimpleIcon size={16} aria-hidden="true" />
            ویرایش پروژه
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CopyIcon size={16} aria-hidden="true" />
            تکثیر لایه
            <DropdownMenuShortcut>Ctrl+D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <SparkleIcon size={16} aria-hidden="true" />
            خروجی ۴K (نیازمند اشتراک)
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem
            checked={showGuides}
            onCheckedChange={setShowGuides}
          >
            <EyeIcon size={16} aria-hidden="true" />
            نمایش خطوط راهنما
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <TrashIcon size={16} aria-hidden="true" />
          حذف دائمی
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const Playground: Story = {
  render: (args) => (
    <MenuDemo
      variant={args.variant}
      side={args.side}
      align={args.align}
      sideOffset={args.sideOffset}
    />
  ),
};

export const Default: Story = {
  render: () => <MenuDemo />,
};

export const OpenVariants: Story = {
  name: "حالت باز و متریال‌ها (Open & Variants)",
  render: () => (
    <div className="flex flex-wrap items-center justify-center gap-36 py-16">
      <DropdownMenu open>
        <DropdownMenuTrigger render={<Button variant="glass" />}>
          شیشه‌ای (Glass)
        </DropdownMenuTrigger>
        <DropdownMenuContent variant="glass" side="bottom">
          <DropdownMenuItem>
            <PencilSimpleIcon size={16} aria-hidden="true" />
            ویرایش عنوان
          </DropdownMenuItem>
          <DropdownMenuItem>
            <CopyIcon size={16} aria-hidden="true" />
            کپی لینک
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <TrashIcon size={16} aria-hidden="true" />
            حذف
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu open>
        <DropdownMenuTrigger render={<Button variant="glass" />}>
          مات (Flat)
        </DropdownMenuTrigger>
        <DropdownMenuContent variant="flat" side="bottom">
          <DropdownMenuItem>
            <PencilSimpleIcon size={16} aria-hidden="true" />
            ویرایش عنوان
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem defaultChecked>
            <EyeIcon size={16} aria-hidden="true" />
            پیش‌نمایش زنده
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};

export const PlacementsAndRTL: Story = {
  name: "جهت‌یابی منطقی و RTL (Logical Placements)",
  render: () => (
    <div className="grid grid-cols-2 gap-group sm:grid-cols-4">
      {(["top", "bottom", "inline-start", "inline-end"] as const).map(
        (side) => (
          <DropdownMenu key={side}>
            <DropdownMenuTrigger render={<Button variant="glass" size="sm" />}>
              جهت {side}
            </DropdownMenuTrigger>
            <DropdownMenuContent side={side}>
              <DropdownMenuGroup>
                <DropdownMenuLabel>جهت {side}</DropdownMenuLabel>
                <DropdownMenuItem>گزینه اول</DropdownMenuItem>
                <DropdownMenuItem>گزینه دوم</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      )}
    </div>
  ),
};
