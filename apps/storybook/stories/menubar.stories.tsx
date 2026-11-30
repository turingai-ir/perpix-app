import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CopyIcon,
  ExportIcon,
  FilePlusIcon,
  FolderOpenIcon,
  ScissorsIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@perpix/ui/components/menubar";

const meta = {
  title: "Components/Menubar",
  component: Menubar,
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] w-full items-start justify-center p-inset-lg pt-16">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: "select",
      options: ["glass", "flat", "solid"],
    },
    size: {
      control: "select",
      options: ["sm", "default"],
    },
    disabled: {
      control: "boolean",
    },
  },
  args: {
    variant: "glass",
    size: "default",
    disabled: false,
  },
} satisfies Meta<typeof Menubar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function PlaygroundRender(args) {
    const [showGrid, setShowGrid] = useState(true);
    const [showRulers, setShowRulers] = useState(false);
    const [zoom, setZoom] = useState("100");

    return (
      <Menubar {...args}>
        <MenubarMenu>
          <MenubarTrigger>پرونده</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              <FilePlusIcon aria-hidden="true" />
              پروژه جدید
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <FolderOpenIcon aria-hidden="true" />
              باز کردن...
              <MenubarShortcut>⌘O</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>
                <ExportIcon aria-hidden="true" />
                خروجی گرفتن
              </MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>خروجی PNG</MenubarItem>
                <MenubarItem>خروجی WebP</MenubarItem>
                <MenubarItem>خروجی MP4</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem variant="destructive">
              <TrashIcon aria-hidden="true" />
              حذف پروژه
              <MenubarShortcut>⌘⌫</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>ویرایش</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              بازگشت
              <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>
              تکرار
              <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              <ScissorsIcon aria-hidden="true" />
              برش
              <MenubarShortcut>⌘X</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <CopyIcon aria-hidden="true" />
              رونوشت
              <MenubarShortcut>⌘C</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu>
          <MenubarTrigger>نمایش</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem
              checked={showGrid}
              onCheckedChange={setShowGrid}
            >
              نمایش شبکه راهنما
            </MenubarCheckboxItem>
            <MenubarCheckboxItem
              checked={showRulers}
              onCheckedChange={setShowRulers}
            >
              نمایش خط‌کش‌ها
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel>بزرگنمایی</MenubarLabel>
              <MenubarRadioGroup value={zoom} onValueChange={setZoom}>
                <MenubarRadioItem value="50">۵۰٪</MenubarRadioItem>
                <MenubarRadioItem value="100">۱۰۰٪</MenubarRadioItem>
                <MenubarRadioItem value="200">۲۰۰٪</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    );
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-block">
      {(["glass", "flat", "solid"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="text-footnote text-muted-foreground">{variant}</span>
          <Menubar variant={variant}>
            <MenubarMenu>
              <MenubarTrigger>فایل</MenubarTrigger>
              <MenubarContent variant={variant === "flat" ? "flat" : "glass"}>
                <MenubarItem>جدید</MenubarItem>
                <MenubarItem>ذخیره</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>ابزارها</MenubarTrigger>
              <MenubarContent variant={variant === "flat" ? "flat" : "glass"}>
                <MenubarItem>تنظیمات</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </div>
      ))}
    </div>
  ),
};

export const DisabledState: Story = {
  args: {
    disabled: true,
  },
  render: (args) => (
    <Menubar {...args}>
      <MenubarMenu>
        <MenubarTrigger>پرونده</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>جدید</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>ویرایش</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>بازگشت</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
};
