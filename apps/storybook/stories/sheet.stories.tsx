import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@perpix/ui/components/button";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@perpix/ui/components/sheet";

const meta = {
  title: "Components/Sheet",
  component: SheetContent,
  args: {
    side: "bottom",
    variant: "glass",
    closeLabel: "بستن",
  },
  argTypes: {
    side: {
      control: "select",
      options: ["bottom", "top", "inline-start", "inline-end"],
    },
    variant: {
      control: "inline-radio",
      options: ["glass", "flat"],
    },
    closeLabel: {
      control: "text",
    },
  },
  decorators: [
    (Story) => (
      <div className="flex min-h-[70vh] items-center justify-center gap-group p-inset-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SheetContent>;
export default meta;

type Story = StoryObj<typeof meta>;

const sides: SheetSide[] = ["bottom", "inline-end", "inline-start", "top"];

export const Playground: Story = {
  render: (args) => (
    <Sheet>
      <SheetTrigger render={<Button variant="tinted" />}>
        باز کردن پنل کشویی (Playground)
      </SheetTrigger>
      <SheetContent
        side={args.side}
        variant={args.variant}
        closeLabel={args.closeLabel}
      >
        <SheetHeader>
          <SheetTitle>تنظیمات قالب زیرنویس</SheetTitle>
          <SheetDescription>
            برای بستن در حالت پایین می‌توانید دستگیره بالا را به سمت پایین بکشید
            یا از دکمه بستن و کلید Escape استفاده کنید.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-group py-inset">
          <Button variant="glass" className="justify-start">
            استایل فونت وزیرمتن با وزن نیمه‌پر
          </Button>
          <Button variant="glass" className="justify-start">
            انیمیشن کلمات به سبک تیک‌تاک
          </Button>
          <Button variant="glass" className="justify-start">
            رنگ گرادیان برند پرپیکس
          </Button>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="brand" />}>
            اعمال روی تمام کلیپ‌ها
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

export const BottomSheet: Story = {
  name: "پنل پایین (Bottom Sheet)",
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="tinted" />}>
        تنظیمات پروژه
      </SheetTrigger>
      <SheetContent side="bottom" closeLabel="بستن">
        <SheetHeader>
          <SheetTitle>تنظیمات قالب زیرنویس</SheetTitle>
          <SheetDescription>
            دستگیره بالا را به پایین بکشید یا از دکمه بستن استفاده کنید.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-group py-inset">
          <Button variant="glass" className="justify-start">
            فونت وزیرمتن نیمه‌پر
          </Button>
          <Button variant="glass" className="justify-start">
            انیمیشن پاپ کلمات
          </Button>
          <Button variant="glass" className="justify-start">
            پالت برند پرپیکس
          </Button>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="brand" />}>
            اعمال روی تمام کلیپ‌ها
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

export const LongScrollableWithPinnedHeaderFooter: Story = {
  name: "لیست طولانی با هدر و فوتر ثابت (Scrollable Body)",
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant="glass" />}>
        لیست طولانی با بدنه اسکرولی
      </SheetTrigger>
      <SheetContent side="bottom" closeLabel="بستن">
        <SheetHeader>
          <SheetTitle>انتخاب پالت رنگ و انیمیشن</SheetTitle>
          <SheetDescription>
            دستگیره بالا و دکمه‌های پایین ثابت می‌مانند؛ لیست طولانی داخل بدنه
            اسکرول می‌خورد.
          </SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-group py-inset-sm">
          {Array.from({ length: 15 }, (_, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-control border border-border/50 bg-muted/60 p-inset-sm"
            >
              <div className="flex flex-col">
                <span className="text-body font-medium text-foreground">
                  قالب پریست شماره {i + 1}
                </span>
                <span className="text-caption text-muted-foreground">
                  سرعت انیمیشن: {100 + i * 20}ms • خوانایی بالا
                </span>
              </div>
              <Button size="sm" variant="tinted">
                انتخاب
              </Button>
            </div>
          ))}
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="brand" />}>
            ذخیره و اعمال نهایی
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

function DestructiveSheetDemo() {
  const [status, setStatus] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-group">
      <Sheet>
        <SheetTrigger render={<Button variant="destructive" />}>
          تایید حذف در موبایل
        </SheetTrigger>
        <SheetContent side="bottom" closeLabel="بستن">
          <SheetHeader>
            <SheetTitle>حذف لایه زیرنویس فعلی</SheetTitle>
            <SheetDescription>
              در طراحی‌های بومی موبایل، تاییدیه‌های حساس به صورت Bottom Sheet در
              دسترس انگشت شست قرار می‌گیرند.
            </SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose
              render={<Button variant="destructive" />}
              onClick={() => setStatus("لایه زیرنویس حذف شد.")}
            >
              تایید حذف قطعی لایه
            </SheetClose>
            <SheetClose render={<Button variant="glass" />}>انصراف</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      {status ? <p className="text-footnote text-destructive">{status}</p> : null}
    </div>
  );
}

export const DestructiveConfirmationSheet: Story = {
  name: "تایید حذف در موبایل (Destructive Sheet)",
  render: () => <DestructiveSheetDemo />,
};

export const AllSides: Story = {
  name: "همه جهات منطقی (All Sides)",
  render: () => (
    <div className="flex flex-wrap gap-group">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="glass" />}>
            جهت {side}
          </SheetTrigger>
          <SheetContent side={side} closeLabel="بستن">
            <SheetHeader>
              <SheetTitle>پنل کشویی {side}</SheetTitle>
              <SheetDescription>
                نمایش باز شدن Sheet از جهت {side}
              </SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  ),
};
